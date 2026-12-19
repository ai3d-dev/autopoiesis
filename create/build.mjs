// Node 24, no network or install. Read creator code as text, never execute it.
import {createHash} from 'node:crypto'
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export function pack(root = import.meta.dirname) {
  const read = file => readFileSync(resolve(root, file), 'utf8')
  function verified(file, digest) {
    const bytes = readFileSync(resolve(root, file))
    if (createHash('sha256').update(bytes).digest('hex') !== digest)
      throw Error('Unexpected ' + file + '. Restore the pinned starter dependency.')
    return bytes
  }
  const scene = verified('vendor/sf.json.gz', '6ee09f66c3422da3c4c73f82758613f1beed8d70ec6283b069e369ed684fc20a')
  const runtime = verified('vendor/waterfront.js', '296366d303ac752ab2c7f0db01de156db8de7423b998a8663fb5efebd5744413')
  const {coord, rev, recipe} = JSON.parse(gunzipSync(scene))
  const game = read('game.js')
  const config = game.match(/^const place\s*=\s*(\{[^}]+\})/m)
  if (!config) throw Error('Keep const place at the start of game.js in JSON syntax.')
  const place = JSON.parse(config[1])
  if (place.coord !== coord || place.rev !== rev || place.variant || !Object.hasOwn(recipe.views, place.view))
    throw Error('This pack is for the pinned San Francisco base scene and its named views. See steps/offline.md.')

  let html = read('index.html')
  function insert(marker, text) {
    if (html.split(marker).length !== 2) throw Error('Expected one template marker: ' + marker)
    html = html.replace(marker, () => text)
  }
  const escape = text => String(text).replace(/<\/script/gi, '<\\/script')
  insert("await import('https://dev.worldneverends.com/v1/sdk.js')", 'offlineSDK')
  insert('const offline = false', ['const offline = true',escape(runtime),escape(read('offline.js'))].join('\n'))
  insert('<script src="game.js"></script>', [
    '<script type="text/plain" id="notices">' + escape(read('CREDITS.md')) + '</script>',
    '<script type="application/octet-stream" id="waterfront-data">' + scene.toString('base64') + '</script>',
    '<script>' + escape(game) + '</script>'
  ].join('\n'))
  if (Buffer.byteLength(html) > 12 * 1024 * 1024) throw Error('The standalone game exceeds 12 MiB.')
  return html
}

if (import.meta.main) {
  const html = pack()
  const dir = fileURLToPath(new URL('./dist/', import.meta.url))
  mkdirSync(dir, {recursive:true})
  writeFileSync(resolve(dir, 'index.html'), html)
  console.log('Built dist/index.html • ' + Buffer.byteLength(html) + ' bytes. Test with networking disabled.')
}
