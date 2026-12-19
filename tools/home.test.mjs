import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {home,player,watchPage} from '../site/home.mjs'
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

test('the hero links to an inline, captioned demo and the projection canvas',()=>{
 const html=home([game])
 assert.match(html.match(/<section class="stage"[\s\S]*?<\/section>/)[0],/href="\/watch\/pass-the-brush\/" data-section="demo">.*Watch demo/)
 const demo=html.match(/<section [^>]*id="demo"[\s\S]*?<\/section>/)[0]
 assert.match(demo,/<h2 id="demo-title">Pass the Brush<\/h2>/)
 const video=demo.match(/<video [^>]+>/)[0]
 assert.match(video,/controls playsinline preload="none"/)
 assert.doesNotMatch(video,/autoplay/)
 assert.match(video,/aria-labelledby="demo-title"/)
 assert.match(video,/poster="\/assets\/pass-the-brush\.jpg"/)
 assert.match(video,/src="\/assets\/pass-the-brush\.mp4"/)
 assert.match(demo,/<track kind="captions"[^>]+srclang="en" src="\/assets\/pass-the-brush\.vtt"/)
 const link=demo.match(/href="(\/frames\/baylight\.html#[^"]+)">.*Draw the other eye/)[1]
 const {hash}=new URL(link.replaceAll('&amp;','&'),'https://example.test')
 const turn=new URLSearchParams(hash.slice(1))
 assert.equal(turn.get('prompt'),'projection')
 const art=Buffer.from(turn.get('turn'),'base64url').toString('utf8')
 assert.match(art,/^cue .*Draw the other one/m)
 assert.equal(art.match(/^partner /gm).length,1)
 assert.doesNotMatch(art,/^player /m)
 assert.ok(demo.includes('https://worldneverends.com/go/1,3?rev='+game.world.rev))
})

test('Pride Lights has its own player, transcript and playable gift from the film',()=>{
 const html=home([game])
 assert.match(html.match(/<section class="stage"[\s\S]*?<\/section>/)[0],/class="watch" href="\/watch\/pride-lights\/" data-section="pride-lights">.*Pride Lights/)
 const film=html.match(/<section [^>]*id="pride-lights"[\s\S]*?<\/section>/)[0]
 assert.match(film,/<h2 id="pride-title">Pride Lights<\/h2>/)
 assert.match(film,/<video controls playsinline preload="none"[^>]+aria-labelledby="pride-title"[^>]+poster="\/assets\/pride-lights\.jpg" src="\/assets\/pride-lights\.mp4">/)
 assert.doesNotMatch(film,/autoplay/)
 assert.match(film,/href="\/assets\/pride-lights\.txt">Read the transcript/)
 const transcript=readFileSync(new URL('../site/assets/pride-lights.txt',import.meta.url),'utf8')
 const duet='/frames/baylight.html#duet=IRIS-03-212'
 assert.ok(film.includes('href="'+duet+'"'))
 assert.ok(transcript.includes(duet))
 assert.match(transcript,/autopoiesis, or self-making/)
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

test('shared pages include complete, distinct social cards without running JavaScript',()=>{
 const site='https://autopoiesis.worldneverends.com'
 for(const [path,id,html] of [
  ['/','autopoiesis',home([game])],
  ['/baylight/','baylight',player(game)],
  ['/watch/pass-the-brush/','pass-the-brush',watchPage(game,'pass-the-brush')],
  ['/watch/pride-lights/','pride-lights',watchPage(game,'pride-lights')]
 ]){
  const head=html.split('</head>')[0]
  const entries=[...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)">/g)]
  const meta=Object.fromEntries(entries.map(([,key,value])=>[key,value]))
  assert.equal(Object.keys(meta).length,entries.length)
  assert.ok(head.includes('<link rel="canonical" href="'+site+path+'">'))
  assert.equal(meta['og:url'],site+path)
  assert.equal(meta['og:image'],site+'/assets/share/'+id+'.jpg')
  assert.equal(meta['og:image:type'],'image/jpeg')
  assert.equal(meta['og:image:width'],'1200')
  assert.equal(meta['og:image:height'],'630')
  assert.equal(meta['twitter:card'],'summary_large_image')
  for(const key of ['title','description','image','image:alt']){
   assert.ok(meta['og:'+key])
   assert.equal(meta['twitter:'+key],meta['og:'+key])
  }
  const jpeg=readFileSync(new URL('../site/assets/share/'+id+'.jpg',import.meta.url))
  assert.equal(jpeg.readUInt16BE(0),0xffd8)
  assert.ok(jpeg.length<500000)
  if(path.startsWith('/watch/')){
   assert.equal(html.match(/<video /g).length,1)
   assert.ok(html.includes('src="/assets/'+id+'.mp4"'))
   assert.ok(html.includes('class="film-link" href="'+path+'"'))
   assert.match(html,/href="\/frames\/baylight.html#(prompt=projection|duet=IRIS-03-212)/)
  }
 }
})

test('other games keep their own cover and escaped preview text',()=>{
 const html=player({...game,slug:'sample',title:'A "B" & C',description:'<an example>'})
 assert.match(html,/property="og:image" content="https:\/\/autopoiesis\.worldneverends\.com\/games\/sample\/cover\.jpg"/)
 assert.doesNotMatch(html,/og:image:width/)
 assert.match(html,/twitter:title" content="A &quot;B&quot; &amp; C/)
 assert.match(html,/og:description" content="&lt;an example&gt;"/)
})
