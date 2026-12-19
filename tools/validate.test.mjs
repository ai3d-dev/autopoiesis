import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, truncateSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { validateGame, validateMerge } from './validate.mjs'

const base = 'a'.repeat(40), head = 'b'.repeat(40), merge = 'c'.repeat(40)
const game = {
  version: 1, slug: 'mist-2', title: 'Mist', description: 'Follow the fog.', controls: 'Drag.',
  credit: 'A. Author', rights: 'CC-BY-4.0', world: { coord: '-1,0', rev: base },
  citation: { authors: ['A. Author'], ai: [{name: 'Example', role: 'Geometry'}], year: 2026 },
  parent: null
}
const files = {
  'index.html': '<!doctype html><title>Mist</title><script>throw Error("Never execute")</script>',
  'game.json': JSON.stringify(game),
  'AGENTS.md': 'Make a new weather puzzle.',
  'cover.jpg': Buffer.from([0xff, 0xd8, 0xff, 0xd9])
}

function fixture(t) {
  const temp = mkdtempSync(join(tmpdir(), 'game-test-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const dir = join(temp, 'games', game.slug)
  mkdirSync(dir, { recursive: true })
  for (const [name, data] of Object.entries(files)) writeFileSync(join(dir, name), data)
  return dir
}

test('loads originals and pinned remixes from absolute or relative paths', t => {
  const dir = fixture(t)
  assert.deepEqual(validateGame(dir), game)
  const remix = structuredClone(game)
  remix.parent = { slug: 'mist', rev: head }
  Object.assign(remix.citation.ai[0], { model: 'Example Model', totalTokens: 42 })
  writeFileSync(join(dir, 'game.json'), JSON.stringify(remix))
  mkdirSync(join(dir, 'src'))
  writeFileSync(join(dir, 'src', 'extra.js'), 'throw Error("Do not run")')
  assert.deepEqual(validateGame(relative(process.cwd(), dir)), remix)
})

test('strict fields, canonical world and parent pins, and scoped citations', t => {
  const dir = fixture(t)
  for (const patch of [
    {version: 2}, {slug: 'mist'}, {rights: ' '}, {credit: undefined}, {extra: true},
    {world: {coord: '0,-0', rev: base}}, {world: {coord: '1,3', rev: 'main'}},
    {world: {coord: '9007199254740992,0', rev: base}}, {parent: {slug: game.slug, rev: head}},
    {parent: {slug: '../mist', rev: base}}, {parent: {slug: 'other', rev: null}},
    {citation: {...game.citation, authors: []}}, {citation: {...game.citation, year: '2026'}},
    ...[{totalTokens: -1}, {totalTokens: 1.5}, {model: ''}, {role: ''}, {unknown: true}].map(item =>
      ({citation: {...game.citation, ai: [{...game.citation.ai[0], ...item}]}}))
  ]) {
    writeFileSync(join(dir, 'game.json'), JSON.stringify({...game, ...patch}))
    assert.throws(() => validateGame(dir), JSON.stringify(patch))
  }
})

test('requires all four files, standalone HTML and a JPEG cover', t => {
  const dir = fixture(t)
  for (const [name, data] of Object.entries(files)) {
    const path = join(dir, name)
    rmSync(path)
    assert.throws(() => validateGame(dir), /Missing/)
    writeFileSync(path, data)
  }
  writeFileSync(join(dir, 'index.html'), '<html><script src="other.js"></script></html>')
  assert.throws(() => validateGame(dir), /Embed/)
  writeFileSync(join(dir, 'index.html'), '<html><img src="data:image/png;base64,AA=="></html>')
  writeFileSync(join(dir, 'cover.jpg'), 'invalid')
  assert.throws(() => validateGame(dir), /JPEG/)
})

test('rejects links, hidden files and nested dependencies, ignoring only a root development install', t => {
  const dir = fixture(t)
  mkdirSync(join(dir, 'node_modules'))
  writeFileSync(join(dir, 'node_modules', '.package-lock.json'), '{}')
  assert.deepEqual(validateGame(dir), game)
  const sub = join(dir, 'src')
  mkdirSync(sub)
  symlinkSync(dir, join(sub, 'again'))
  assert.throws(() => validateGame(dir), /regular/)
  unlinkSync(join(sub, 'again'))
  writeFileSync(join(sub, '.env'), 'ignored')
  assert.throws(() => validateGame(dir), /Hidden/)
  rmSync(join(sub, '.env'))
  mkdirSync(join(sub, 'node_modules'))
  assert.throws(() => validateGame(dir), /node_modules/)
})

test('counts arbitrary sources and enforces all three budgets', t => {
  const dir = fixture(t)
  for (let i = 0; i < 92; i++) writeFileSync(join(dir, String(i)), '')
  assert.deepEqual(validateGame(dir), game)
  writeFileSync(join(dir, '97th'), '')
  assert.throws(() => validateGame(dir), /96 files/)
  rmSync(join(dir, '97th'))
  truncateSync(join(dir, '0'), 24 * 1024 ** 2)
  assert.throws(() => validateGame(dir), /24 MiB/)
  truncateSync(join(dir, '0'), 0)
  truncateSync(join(dir, 'index.html'), 12 * 1024 ** 2 + 1)
  assert.throws(() => validateGame(dir), /12 MiB/)
})

// Model the four read-only Git commands. No repository or network access.
function candidate({paths = ['games/mist-2/game.json'], mode = '100644', parents = base+' '+head, empty = false, extra = ''} = {}) {
  const blobs = new Map()
  const tree = Object.entries(files).map(([name, data], i) => {
    const id = String(i).repeat(40)
    blobs.set(id, Buffer.from(data))
    return `${mode} blob ${id}    ${Buffer.byteLength(data)}\tgames/mist-2/${name}\0`
  }).join('')
  return validateMerge(base, head, merge, (command, ...args) => {
    if (command === 'show') return Buffer.from(parents + '\n')
    if (command === 'diff-tree') return Buffer.from(paths.join('\0') + '\0')
    if (command === 'ls-tree') return Buffer.from(empty ? '' : tree + extra)
    assert.equal(command, 'cat-file')
    assert.equal(args[0], 'blob')
    return blobs.get(args[1])
  })
}

test('Git checks read one game at the exact reviewed merge', () => {
  assert.deepEqual(candidate(), game)
  assert.equal(candidate({paths: ['README.md']}), null)
  assert.throws(() => candidate({parents: head + ' ' + base}), /Stale/)
  for (const extra of ['tools/validate.mjs', '.github/workflows/review.yml', 'games/not-mist/cover.jpg']) {
    assert.throws(() => candidate({paths: ['games/mist-2/game.json', extra]}), /only one/)
  }
  assert.throws(() => candidate({mode: '120000'}), /regular/)
  assert.throws(() => candidate({empty: true}), /Missing/)
  assert.throws(() => candidate({extra: `100644 blob ${base}  42\tgames/mist-2/node_modules/lib.js\0`}), /node_modules/)
  for (const slug of ['games', 'downloads', 'frames', 'about', 'assets']) {
    assert.throws(() => candidate({paths: [`games/${slug}/game.json`]}), /reserved/)
  }
})
