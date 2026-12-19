import {createHash} from 'node:crypto'
import {readFile, writeFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {build} from 'esbuild'

// Keep the lighting calibration, camera coordinates and scene revision together.
const scenePath = 'vendor/sf.json.gz'
const pins = {
  'vendor/lagoon-player.mjs': '30abdfb68fc03d4b64430c258bd018285036fc3c9ae339971c83a9a79c58232b',
  'vendor/lagoon.json.gz': 'd9abd6ab82e23e4b40a1eeef97bee0834891a1efc8256118c8df349f5c17c402',
  [scenePath]: '6ee09f66c3422da3c4c73f82758613f1beed8d70ec6283b069e369ed684fc20a',
  'vendor/player.mjs': '17db2e2b9b61ca48f5a7b3ce0a672644577fe9f49f6219837332d25186f974a1'
}
const read = (path, enc) => readFile(new URL(path, import.meta.url), enc)
async function checked(path) {
  const bytes = await read(path)
  if (createHash('sha256').update(bytes).digest('hex') !== pins[path]) {
    throw Error('Unexpected content in ' + path + '. Restore the pinned dependency or review the new version.')
  }
  return bytes
}

const scene = await checked(scenePath)
const lagoon = await checked('vendor/lagoon.json.gz')
await checked('vendor/player.mjs')
await checked('vendor/lagoon-player.mjs')
const {recipe, coord, rev, parts} = JSON.parse(gunzipSync(scene))
if (coord !== '1,3' || rev !== 'edb277d6bf55faee8e2ca513f1fe712166a32ce5' ||
    recipe.rights !== 'CC-BY-4.0' || !recipe.citation?.authors?.length || !parts.length) {
  throw Error('Expected a credited San Francisco scene with compiled geometry.')
}

// No external script, model or font downloads during play.
const {outputFiles, metafile} = await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2022',
  minify: true,
  metafile: true,
})
if (outputFiles.length !== 1 || Object.values(metafile.outputs).some(o => o.imports.length)) {
  throw Error('The game must have a single self-contained browser script.')
}
const font = async path => (await read('node_modules/' + path)).toString('base64')
const html = (await read('shell.html', 'utf8'))
  .replace('__SANS__', await font('@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'))
  .replace('__MONO__', await font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2'))
const style = await read('style.css', 'utf8')
const notices = await read('NOTICES.txt', 'utf8')
const script = outputFiles[0].text.replace(/<[/]script/gi, '<\\/script')
const output = html
  .replace('/*style*/', () => style)
  .replace('__NOTICES__', () => notices.replaceAll('<', '&lt;'))
  .replace('__LAGOON__', () => lagoon.toString('base64'))
  .replace('__ASSET__', () => scene.toString('base64'))
  .replace('/*script*/', () => script)
await writeFile(new URL('index.html', import.meta.url), output)
console.log('Built index.html •', Buffer.byteLength(output), 'bytes •', recipe.title, rev.slice(0, 7))
