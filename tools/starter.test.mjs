import test from 'node:test'
import assert from 'node:assert/strict'
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {pack} from '../create/build.mjs'
import {starterFiles} from '../site/create.mjs'
import {validateGame} from './validate.mjs'

const source=fileURLToPath(new URL('../create/',import.meta.url))
function scratch(t){
 const dir=mkdtempSync(join(tmpdir(),'waterfront-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 return dir
}

test('the distributed starter packs a standalone game with its credits and both gifts',t=>{
 const root=scratch(t)
 // Rebuild from the same allowlist as the ZIP, without borrowing other files.
 for(const file of starterFiles){
  const path=join(root,file)
  mkdirSync(join(path,'..'),{recursive:true})
  symlinkSync(join(source,file),path)
 }
 const html=pack(root)
 assert.ok(!html.includes('dev.worldneverends.com/v1/sdk.js'))
 assert.ok(html.includes('const offline = true'))
 assert.ok(html.includes(readFileSync(join(root,'CREDITS.md'),'utf8')))
 assert.ok(html.includes(readFileSync(join(root,'vendor/sf.json.gz')).toString('base64')))
 assert.ok(html.includes('A compass') && html.includes('A bell') && html.includes('/create/START.md'))
 const game=join(root,'baylight')
 mkdirSync(game)
 for(const file of ['game.json','cover.jpg','AGENTS.md'])
  copyFileSync(new URL('../games/baylight/'+file,import.meta.url),join(game,file))
 writeFileSync(join(game,'index.html'),html)
 assert.equal(validateGame(game).slug,'baylight')
})

test('packing checks the scene and reads creator code without running it',t=>{
 const root=scratch(t)
 for(const file of ['vendor','index.html','offline.js','CREDITS.md'])
  symlinkSync(join(source,file),join(root,file))
 const original=readFileSync(join(source,'game.js'),'utf8')
 const game=join(root,'game.js')
 for(const replacement of ['"another-view"','"Embarcadero", "variant":"other"']){
  writeFileSync(game,original.replace('"Embarcadero"',replacement))
  assert.throws(()=>pack(root),/pinned San Francisco/)
 }
 writeFileSync(game,original.replace('"1,3"','"1,4"'))
 assert.throws(()=>pack(root),/pinned San Francisco/)
 writeFileSync(game,original+'\nthrow Error("Creator code </script>")')
 assert.ok(pack(root).includes('Creator code <\\/script>'))
})
