import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {home,player} from '../site/home.mjs'
import {starterArchive} from '../site/create.mjs'

const game={slug:'baylight',title:'Baylight',description:'A story',credit:'Author',world:{rev:'a'.repeat(40)}}

test('Create offers the same resumable prompt in the browser and repository, with a ZIP fallback',()=>{
 const html=home([game])
 const prompt=html.match(/<textarea id="prompt"[^>]*>([^<]+)<\/textarea>/)[1]
 assert.match(prompt,/https:\/\/autopoiesis\.worldneverends\.com\/create\/START\.md/)
 assert.match(prompt,/NEXT\.md/)
 assert.match(prompt,/approval/)
 assert.ok(html.includes(`href="${starterArchive}" download`))
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8')
 assert.ok(readme.includes(prompt.split('\n').map(line=>line?'> '+line:'>').join('\n')))
})

test('only the managed game can offer the starter download from inside the sandbox',()=>{
 assert.match(player(game),/sandbox="[^"]*allow-downloads/)
 assert.match(player({...game,slug:'other'}),/sandbox="allow-scripts"/)
})
