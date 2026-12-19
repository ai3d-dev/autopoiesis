// Maintainers only. Reproduce the two checked-in offline dependencies from
// the reviewed Baylight pin. Neither the site release nor the starter runs this.
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const game=fileURLToPath(new URL('../games/baylight/',import.meta.url))
const target=fileURLToPath(new URL('../create/vendor/',import.meta.url))
// Default to npm ci --ignore-scripts in games/baylight.
const deps=resolve(process.argv[2] || game)
const require=createRequire(resolve(deps,'package.json'))
const {build,version}=require('esbuild')
const three=JSON.parse(readFileSync(resolve(deps,'node_modules/three/package.json')))
if(version!=='0.28.2'||three.version!=='0.187.0')throw Error('Install the locked Baylight dependencies.')
function pinned(file,sha){
 const bytes=readFileSync(resolve(game,'vendor',file))
 if(createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Review changed dependency '+file)
 return bytes
}
const sf=pinned('sf.json.gz','6ee09f66c3422da3c4c73f82758613f1beed8d70ec6283b069e369ed684fc20a')
pinned('player.mjs','17db2e2b9b61ca48f5a7b3ce0a672644577fe9f49f6219837332d25186f974a1')
const {outputFiles}=await build({
 stdin:{resolveDir:game,contents:`
   export {composeVisit,createAnchor,resolveAnchor} from './vendor/player.mjs'
   export {Vector3,Matrix4} from 'three'
 `},
 nodePaths:[resolve(deps,'node_modules')],
 banner:{js:'// Compiled World Never Ends waterfront player and Three.js 0.187.0. See CREDITS.md.'},
 format:'iife',globalName:'waterfront',bundle:true,minify:true,write:false,target:'es2022'
})
mkdirSync(target,{recursive:true})
writeFileSync(resolve(target,'waterfront.js'),outputFiles[0].contents)
writeFileSync(resolve(target,'sf.json.gz'),sf)
