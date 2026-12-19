import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const MiB = 1024 * 1024
const required = ['game.json', 'index.html', 'AGENTS.md', 'cover.jpg']
const reserved = new Set(['games', 'downloads', 'frames', 'about', 'assets'])
const sha = /^[0-9a-f]{40}$/
const utf8 = new TextDecoder('utf-8', { fatal: true })

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function checkSlug(slug) {
  check(typeof slug === 'string' && slug.length <= 64 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),
    'Use a slug of 1–64 lowercase letters or digits with single hyphens between words.')
  check(!reserved.has(slug), 'This slug is reserved for site routes.')
}

function fields(obj, name, keys, optional = []) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    keys.every(k => Object.hasOwn(obj, k)) &&
    Object.keys(obj).every(k => keys.includes(k) || optional.includes(k)),
    `Check the required and allowed fields in ${name}.`)
}

function text(value, field) {
  check(typeof value === 'string' && value.trim() && value.isWellFormed() && !value.includes('\0'),
    `${field} must be nonempty text.`)
}

function checkManifest(game, slug) {
  fields(game, 'game.json', ['version', 'slug', 'title', 'description', 'controls', 'credit', 'rights', 'world', 'citation', 'parent'])
  check(game.version === 1 && game.slug === slug, 'Use version 1 and match the directory slug.')
  for (const key of ['title', 'description', 'controls', 'credit', 'rights']) text(game[key], key)
  const { world, parent, citation } = game
  fields(world, 'world', ['coord', 'rev'])
  check(typeof world.coord === 'string' && /^(?:0|-?[1-9]\d*),(?:0|-?[1-9]\d*)$/.test(world.coord) &&
    world.coord.split(',').every(n => Number.isSafeInteger(Number(n))), 'Use a canonical Atlas coordinate.')
  check(typeof world.rev === 'string' && sha.test(world.rev), 'Pin world.rev to a full lowercase Git commit.')
  if (parent !== null) {
    fields(parent, 'parent', ['slug', 'rev'])
    checkSlug(parent.slug)
    check(parent.slug !== slug && typeof parent.rev === 'string' && sha.test(parent.rev),
      'Pin parent to a different game slug and full lowercase Git commit.')
  }
  fields(citation, 'citation', ['authors', 'ai', 'year'])
  check(Array.isArray(citation.authors) && citation.authors.length && Array.isArray(citation.ai) &&
    Number.isInteger(citation.year) && citation.year >= 1000 && citation.year <= 9999,
    'Include authors, an AI contribution list and a four-digit citation year.')
  for (const author of citation.authors) text(author, 'Author')
  for (const ai of citation.ai) {
    fields(ai, 'citation.ai entry', ['name', 'role'], ['model', 'totalTokens'])
    text(ai.name, 'AI name')
    text(ai.role, 'AI role')
    if (Object.hasOwn(ai, 'model')) text(ai.model, 'AI model')
    if (Object.hasOwn(ai, 'totalTokens')) {
      check(Number.isSafeInteger(ai.totalTokens) && ai.totalTokens > 0, 'Use a positive whole totalTokens count or omit it.')
    }
  }
}

function checkPath(name) {
  check(name.split('/').every(part => part && !part.startsWith('.') &&
    part.toLowerCase() !== 'node_modules' && !/[\\\x00-\x1f\x7f]/.test(part)),
    'Hidden paths, node_modules, backslashes and control characters are prohibited.')
}

// A static preflight can catch direct asset references. Offline play and
// JavaScript behavior still need independent review in an isolated browser.
function checkHTML(html) {
  check(/<!doctype\s+html\b|<html\b/i.test(html), 'Provide a complete HTML document.')
  for (const [tag] of html.matchAll(/<(?:script|img|audio|video|source|link|iframe|embed|track|object)\b[^<>]*>/gi)) {
    for (const attr of tag.matchAll(/\s(?:src|href|poster|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      check(/^(?:data:|blob:|#)/i.test((attr[1] ?? attr[2] ?? attr[3]).trim()), 'Embed all assets in the standalone index.html.')
    }
  }
}

// Both disk and Git use the same checks. Account for every byte before
// opening any entry. Never import, build, extract or execute submitted files.
function inspect(slug, entries) {
  checkSlug(slug)
  const files = new Map()
  let bytes = 0
  for (const { name, size, read } of entries) {
    checkPath(name)
    check(!files.has(name), 'Duplicate file.')
    bytes += size
    check(files.size < 96 && bytes <= 24 * MiB, 'Limit a game to 96 files and 24 MiB in total.')
    if (name === 'index.html') check(size <= 12 * MiB, 'Limit index.html to 12 MiB.')
    files.set(name, read)
  }
  for (const name of required) check(files.has(name), `Missing ${name}.`)
  const game = JSON.parse(utf8.decode(files.get('game.json')()))
  checkManifest(game, slug)
  text(utf8.decode(files.get('AGENTS.md')()), 'AGENTS.md')
  checkHTML(utf8.decode(files.get('index.html')()))
  const cover = files.get('cover.jpg')()
  check(cover[0] === 0xff && cover[1] === 0xd8 && cover[2] === 0xff, 'Expected a JPEG header in cover.jpg.')
  return game
}

function* diskEntries(dir, prefix = '') {
  for (const part of readdirSync(dir)) {
    const name = prefix + part
    const path = join(dir, part)
    const info = lstatSync(path)
    // npm ci in a local checkout creates this directory. Git checks never skip it.
    if (name === 'node_modules' && (info.isDirectory() || info.isSymbolicLink())) continue
    checkPath(name)
    if (info.isDirectory()) yield* diskEntries(path, name + '/')
    else {
      check(info.isFile(), 'Games may contain only regular files and directories.')
      yield { name, size: info.size, read: () => readFileSync(path) }
    }
  }
}

export function validateGame(dir) {
  const path = resolve(dir)
  check(lstatSync(path).isDirectory(), 'Expected a regular game directory.')
  return inspect(basename(path), diskEntries(path))
}

function git(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    timeout: 10000, maxBuffer: 24 * MiB, stdio: ['ignore', 'pipe', 'pipe']
  })
}

function records(bytes) {
  if (!bytes.length) return []
  check(bytes.at(-1) === 0, 'Incomplete Git data.')
  return utf8.decode(bytes.subarray(0, -1)).split('\0')
}

export function validateMerge(base, head, merge, read = git) {
  check([base, head, merge].every(id => typeof id === 'string' && sha.test(id)), 'Expected three full commit IDs.')
  const parents = read('show', '-s', '--format=%P', merge).toString().trim()
  check(parents === base + ' ' + head, 'Stale merge. Refresh the PR against main.')
  const paths = records(read('diff-tree', '-r', '--no-renames', '--name-only', '-z', base, merge, '--'))
  const first = paths.find(path => path === 'games' || path.startsWith('games/'))
  if (!first) return null // A maintenance-only PR has no game to review.
  const slug = first.split('/')[1]
  checkSlug(slug)
  const prefix = 'games/' + slug + '/'
  check(paths.every(path => path.startsWith(prefix)), 'A game PR may change only one game directory.')
  const tree = records(read('ls-tree', '-r', '-l', '-z', merge, '--', prefix))
  const entries = tree.map(row => {
    const match = /^100(?:644|755) blob ([0-9a-f]{40}) +([0-9]+)\t(.+)$/u.exec(row)
    check(match && match[3].startsWith(prefix), 'Expected only regular files inside the game.')
    const [, id, size, path] = match
    return { name: path.slice(prefix.length), size: Number(size), read: () => read('cat-file', 'blob', id) }
  })
  return inspect(slug, entries)
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2)
    if (args.length) {
      check(args.length === 4 && args[0] === '--merge', 'Usage: node tools/validate.mjs [--merge BASE HEAD MERGE]')
      const game = validateMerge(...args.slice(1))
      console.log(game ? `Validated games/${game.slug}.` : 'No game changes.')
    } else {
      const root = fileURLToPath(new URL('../games', import.meta.url))
      check(lstatSync(root).isDirectory(), 'Expected a regular games directory.')
      const slugs = readdirSync(root)
      check(slugs.length, 'At least one game is required.')
      for (const slug of slugs) console.log(`Validated games/${validateGame(join(root, slug)).slug}.`)
    }
  } catch (error) {
    // Avoid printing contributor-supplied text or raw Git errors as workflow commands.
    const message = error instanceof SyntaxError ? 'Invalid game.json.' :
      error.code ? 'Could not read the package or Git tree.' : error.message
    console.error('Validation failed. ' + message)
    process.exitCode = 1
  }
}
