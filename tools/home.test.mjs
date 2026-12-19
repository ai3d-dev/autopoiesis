import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {home,player} from '../site/home.mjs'
import {starterArchive} from '../site/create.mjs'

const game={slug:'baylight',title:'Baylight',description:'A story',credit:'Author',world:{rev:'a'.repeat(40)}}

test('Autopoiesis introduces the experiment and connects play, gifts and creation',()=>{
 const html=home([game])
 const stage=html.match(/<section class="stage"[\s\S]*?<\/section>/)[0]
 assert.match(stage.replace(/<[^>]+>/g,''),/Can a game give birth to another\?/)
 assert.match(stage,/Generation 0/)
 assert.match(stage,/otters.*gift.*AI.*new 3D game/)
 assert.match(stage,/All you need to play is a browser/)
 assert.match(stage,/href="\/baylight\/">.*Play Baylight/)
 assert.match(stage,/href="#create">.*Make the next game/)
 for(const [,anchor] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+anchor+'"'))
 assert.match(html,/Open the lotus.*Make a game.*Copy game prompt/)
 assert.match(html,/Start without a gift[\s\S]*Copy starter prompt/)
 assert.match(html,/href="\/create\/steps\/offline.md"/)
 assert.match(html,/og:title.*Can a game give birth to another\?/)
 assert.match(html,/og:description.*AI agent.*gift/)
})

test('Create offers the same resumable prompt in the browser and repository, with a ZIP fallback',()=>{
 const html=home([game])
 const prompt=html.match(/<textarea id="prompt"[^>]*>([^<]+)<\/textarea>/)[1]
 assert.match(prompt,/https:\/\/autopoiesis\.worldneverends\.com\/create\/START\.md/)
 assert.match(prompt,/NEXT\.md/)
 assert.match(prompt,/approval/)
 assert.match(prompt,/new gift.*prompt.*fresh agent/)
 assert.match(prompt,/offline build/)
 assert.ok(html.includes(`href="${starterArchive}" download`))
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8')
 assert.ok(readme.includes(prompt.split('\n').map(line=>line?'> '+line:'>').join('\n')))
})

test('only the managed game can offer the starter download from inside the sandbox',()=>{
 assert.match(player(game),/sandbox="[^"]*allow-downloads/)
 assert.match(player({...game,slug:'other'}),/sandbox="allow-scripts"/)
})
