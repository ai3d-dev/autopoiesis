// Run both input modes without a server. Avoid renderer or game state hooks.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3} from 'three'
import {makeKeepers} from './otter.js'
import {makeBoughs,dialY} from './boughs.js'
import {opening,lightGift,fromGift,parseArt,scoreArt,riff} from './projection.js'
import {readTurn,turnLink} from './app-turn.js'
import {answer,isOpening,offspring,parseDuetTurn,parseReply,scoreText,tree} from './duet.js'

const verse=[
 'MOON-01-122',
 '+== | Follow the moon | A calf surfaces.',
 '=+- | Chase the lights | The towers wake.',
 '-== | Dive deep | A jelly sleeps.'
].join('\n')
const sample={tide:0,pattern:0,notes:[0,1,1]}
const decode=text=>text==='MOON-01-122'?sample:null
const link=verse.replace('122','122?2')+'\ntrail=13'
const linked=parseDuetTurn(readTurn(new URL(turnLink('swap',link)).hash).text,decode)
assert.deepEqual(linked.gift,sample)
assert.equal(linked.trail,'13')
for(const bad of [verse,link+'4',link+'\ntrail=12','MOON-01-122?1'])assert.equal(parseDuetTurn(bad,decode),null)
for(const bad of ['!','_w','AA','a'.repeat(2200),'eA&turn=eg'])assert.equal(readTurn('#prompt=projection&turn='+bad).text,'')
const art=parseArt(opening)
assert.equal(scoreArt(art),opening)
const shared=opening+'\nplayer -15,36 2,34 13,43 16,35 4,29 2,34'
assert.equal(scoreArt(parseArt(shared)),shared)
assert.equal(parseArt(shared+'\nplayer 1,2 10,-1'),null)
assert.equal(parseArt(shared+'\ncue late'),null)
assert.equal(parseArt(opening.replace('partner','unknown')),null)
const poem=opening.replace(art.title,'海の光')
assert.equal(readTurn(new URL(turnLink('projection',poem)).hash).text,poem)
for(const bad of ['speed 0','speed 2.1','speed NaN','speed 1\nalert(1)','speed 1\nstars 2 35']){
 assert.equal(parseArt(opening.replace('speed 0.86',bad)),null)
}
assert.equal(parseArt(opening.replace('spiral 5 0','spiral 17 0')),null)
assert.equal(parseArt(opening.replace('spiral 5 0','spiral 2 361')),null)
const gold=fromGift('SUN-02-232')
assert.notDeepEqual(gold.layers,fromGift('SUN-02-233').layers)
const hot=riff(gold,'slow fire'),cold=riff(gold,'ocean stars')
assert.ok(hot.speed<gold.speed)
assert.notDeepEqual(lightGift(hot),lightGift(cold))
assert.deepEqual(lightGift(hot),lightGift(parseArt(scoreArt(hot))))
const parsed=parseReply(verse,decode)
assert.equal(scoreText('MOON-01-122',parsed.paths),verse)
assert.equal(parseReply('MOON-01-122',decode).paths,tree)
assert.equal(parseReply('MOON-01-122 ?3',decode).guess,2)
assert.equal(parseReply('MOON-01-122?1',decode).guess,0)
assert.equal(parsed.guess,null)
const dare='A paper ferry sails out of the clock. What would you put aboard?'
const fenced=music=>'Here is the music.\n\x60\x60\x60text\n'+music+'\n\x60\x60\x60\nEnjoy!'
assert.ok(isOpening(dare))
assert.ok(!isOpening(verse)&&!isOpening('FOG-44-888'))
assert.deepEqual(parseReply(fenced(verse),decode),parsed)
assert.deepEqual(parseReply('For the clock\n'+verse,decode),parsed)
assert.equal(parseReply(fenced(verse)+'\n'+fenced(verse),decode),null)
assert.equal(parseReply(fenced(verse.split('\n').slice(0,2).join('\n')),decode),null)
assert.equal(parseReply('https://example.test/#gift=MOON-01-122',decode).gift,sample)
for(const bad of [verse+'\nmore',verse.replace('+==','++x'),verse.replace('Dive','x'.repeat(30)),verse+'x'.repeat(1024),'MOON-01-122?4','x']){
 assert.equal(parseReply(bad,decode),null)
}
for(let song=0;song<27;song++){
 const input=[Math.floor(song/9),Math.floor(song/3)%3,song%3]
 for(let pattern=0;pattern<27;pattern++){
  const rule=pattern.toString(3).padStart(3,'0').split('').map(n=>'=+-'[n]).join('')
  const result=answer(input,rule)
  assert.deepEqual(answer(result,rule.replace(/[+-]/g,op=>op==='+'?'-':'+')),input)
  for(let end=0;end<3;end++){
   const next=offspring({...sample,notes:input},result,end)
   assert.deepEqual(next.notes,[result[0],result[1],end])
   assert.equal(next.tide,end)
   assert.ok(next.pattern>=0&&next.pattern<12)
  }
 }
}
console.log('Duet passed • every three-note song, shift pattern and ending')


// Check the actual cut rims, not just the origins used for the latch.
// Both halves must close along their entire length on the same sightline.
{
 const {guardians,pearlParts,eye,midpoint}=makeKeepers({value:1})
 guardians.updateMatrixWorld(true)
 const [a,b]=pearlParts.map(part=>part.getWorldPosition(new Vector3()))
 assert.ok(Math.abs(a.distanceTo(b)-6)<1e-6)
 const rims=pearlParts.map(gem=>gem.children.find(m=>m.geometry.type==='CircleGeometry'))
 for(const aspect of [390/844,1.6,3440/1440]){
  const camera=new PerspectiveCamera(48,aspect,.65,500)
  camera.position.copy(eye)
  camera.lookAt(midpoint)
  camera.rotateX(-.14)
  camera.updateMatrixWorld()
  for(let i=0;i<rims[0].geometry.attributes.position.count;i++){
   const [p,q]=rims.map(m=>new Vector3().fromBufferAttribute(m.geometry.attributes.position,i)
    .applyMatrix4(m.matrixWorld).project(camera))
   assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<1e-6)
  }
  camera.position.x+=.5
  camera.updateMatrixWorld()
  assert.ok(Math.abs(a.clone().project(camera).x-b.clone().project(camera).x)>.01)
 }
}
console.log('Pearl rims align at the solution and separate with camera movement')

// The two pairs of buds must close on the same ray at every aspect ratio.
// Moving the bases on a replay must not move that solution.
const garden=makeBoughs()
for(const aspect of [390/844,1.6,1920/1080,3440/1440]){
 const camera=new PerspectiveCamera(40,aspect,.1,500)
 for(const [x,y] of [[0,0],[2,0],[0,-2],[-12,6]]){
  camera.position.set(x,dialY+y,140)
  camera.lookAt(0,dialY,0)
  camera.rotateX(-.038)
  garden.bindRoots(-43,62)
  assert.equal(garden.error(camera)<.0085,x===0&&y===0)
 }
}

// Verify rigidity using the real incised trunk, crowns and suspended houses.
// Compare the complete upper 3×3 transform at 60 Hz, including after impact.
const {gunzipSync}=await import('node:zlib')
const {makeTree,contactTime}=await import('./tree.js')
const treeData=JSON.parse(gunzipSync(await readFile(new URL('./vendor/lagoon.json.gz',import.meta.url))),(key,v)=>
 v?.typed?new globalThis[v.typed](Uint8Array.from(Buffer.from(v.base64,'base64')).buffer):v)
const grove=makeTree(treeData)
const shape=o=>o.matrixWorld.elements.slice(0,12)
grove.root.updateMatrixWorld(true)
const reference=grove.root.children.map(shape)
assert.equal(grove.root.getObjectByName('crown').count,84)
assert.equal(grove.root.getObjectByName('shelter').count,18)
let y=Infinity,travel=0
for(let i=0;i<=360;i++){
 const t=i/60
 grove.update(t,0)
 grove.root.updateMatrixWorld(true)
 assert.deepEqual(grove.root.children.map(shape),reference)
 assert.ok(grove.root.position.y>=0&&grove.root.position.y<=y)
 if(t>=contactTime)assert.equal(grove.root.position.y,0)
 if(i&&grove.root.position.y<y)travel++
 y=grove.root.position.y
}
assert.ok(travel>100)
console.log('Landing passed • 361 samples, fixed proportions and a stationary base after contact')

const collection='https://autopoiesis.worldneverends.com/'
const gameURL=new URL('./index.html',import.meta.url)
async function verifyLinks(context){
 for(const href of [collection,collection+'games/baylight/AGENTS.md']){
  const link=context.locator('a[href="'+href+'"]')
  assert.ok(await link.isVisible())
  assert.equal(await link.getAttribute('target'),'_blank')
  assert.match(await link.getAttribute('rel'),/noopener/)
 }
}
const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'chrome'})
try{
 for(const [width,height,first,dx,dy,tide,seed] of [
  [1120,700,0,-1.3,-.6,'Moon tide','whistle'],
  [390,844,2,-1.5,-.4,'Orchid tide','music box'],
  [1366,768,1,-1,.5,'Sun tide','pocket mirror']
 ]){
  const touch=width<500
  const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch,deviceScaleFactor:1,reducedMotion:first===1?'reduce':'no-preference'})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+r.url())})
  const phase=async name=>{
   try{await page.locator('body[data-phase="'+name+'"]').waitFor({timeout:24000})}
   catch(e){
    console.error({expected:name,actual:await page.locator('body').getAttribute('data-phase'),focus:await page.evaluate(()=>document.activeElement.id),errors})
    throw e
   }
  }
  await page.goto(gameURL.href+(first===1?'#gift=MOON-12-221':''))
  await phase('seek')
  assert.equal(await page.locator('#invitation').isVisible(),first===1)
  await page.keyboard.press('m')
  assert.equal(await page.locator('#sound').getAttribute('aria-label'),'Unmute sound')
  await page.keyboard.press('m')
  assert.equal(await page.locator('#sound').getAttribute('aria-label'),'Mute sound')
  await page.setViewportSize({width:height,height:width})
  assert.equal(await page.locator('#view').evaluate(e=>e.clientWidth),height)
  await page.setViewportSize({width,height})
  await page.keyboard.press('Space')
  await page.getByText('The pearl is split.',{exact:false}).waitFor()
  await page.locator('#help').click()
  await page.locator('dialog[open]').waitFor()
  await verifyLinks(page)
  await page.keyboard.press('Escape')
  const unit=Math.min(width,height)/5.1
  const drag=async(dx,dy)=>{
   const x=width*.49,y=height*.42
   if(touch){
    const cdp=await page.context().newCDPSession(page)
    const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',[{x,y}])
    await send('touchMove',[{x:x+unit*dx,y:y+unit*dy}])
    await send('touchEnd',[])
    await cdp.detach()
   }else{
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+unit*dx,y+unit*dy,{steps:5})
    await page.mouse.up()
   }
  }
  await drag(1.22,.81)
  await phase('locked')
  if(touch)await page.locator('#shutter').tap()
  else await page.keyboard.press('Space')
  await phase('scan')
  const scale=Math.max(116,210*height/width),a=Math.atan2(7,140),z=140-1.24
  let n=0
  for(const k of [first,(first+1)%3,(first+2)%3]){
   const [x,y]=[[-54,10.7],[0,36.19],[54,10.7]][k]
   const d=z*Math.cos(a)+(y-26)*Math.sin(a)
   const sx=width*.5+height*x*140/(scale*d),sy=height*.5-height*((y-26)*Math.cos(a)-z*Math.sin(a))*140/(scale*d)
   if(touch)await page.touchscreen.tap(sx,sy)
   else await page.mouse.move(sx,sy)
   await page.locator('#sealMeter .lit').nth(n++).waitFor({state:'attached',timeout:8500})
  }
  await phase('frame')
  assert.equal(await page.locator('#sealMeter').getAttribute('data-tide'),tide)
  await page.keyboard.press('Space')
  await page.getByText('The ring is still open.',{exact:false}).waitFor()
  await page.keyboard.down('Shift')
  await page.locator('.comparing').waitFor()
  await page.keyboard.up('Shift')
  await page.locator('.comparing').waitFor({state:'detached'})
  await page.setViewportSize({width:height,height:width})
  await page.setViewportSize({width,height})
  await phase('frame')
  await drag(dx,dy)
  await phase('aligned')
  if(touch)await page.locator('#shutter').tap()
  else await page.keyboard.press('Enter')
  await phase('won')
  assert.equal(await page.locator('#souvenir').textContent(),tide+'  ·  1 of 3 tides seen')
  await page.keyboard.down('Space')
  await page.locator('.comparing').waitFor()
  await page.keyboard.up('Space')
  await page.locator('.comparing').waitFor({state:'detached'})
  await page.locator('#create').click()
  await verifyLinks(page)
  const starter=page.locator('#starter')
  assert.equal(await starter.getAttribute('href'),collection+'create/baylight-create.zip')
  assert.equal(await starter.getAttribute('target'),'_blank')
  assert.match(await starter.getAttribute('rel'),/noopener/)
  assert.match(await page.locator('#prompt').inputValue(),/World Never Ends.*Yosun Chang.*create\/START[.]md/)
  assert.equal(await page.locator('#progress').inputValue(),'Discover')
  assert.ok((await page.locator('#prompt').inputValue()).includes(seed))
  await page.locator('#prompt').evaluate(e=>{e.select();e.scrollTop=e.scrollHeight})
  await page.locator('#curiosity summary').click()
  assert.match(await page.locator('#artifactPrompt').inputValue(),/WorldNeverEnds MCP/)
  await page.locator('#close').click()
  const click=id=>touch?page.locator('#'+id).tap():page.locator('#'+id).click()
  if(first===0)await page.keyboard.press('Enter')
  else await click('enter')
  await phase('song')
  await page.keyboard.press('m')
  await phase('echo')
  const song=['123','221','312'][first]
  if(first===0){
   await page.keyboard.press('3')
   await phase('retry')
   await phase('echo')
   await click('listen')
   await phase('song')
   await phase('echo')
  }
  assert.ok(await page.locator('#lagoon').isVisible())
  await page.setViewportSize({width:height,height:width})
  await page.setViewportSize({width,height})
  // Pick from the resized frame after the camera has rendered it.
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  for(const digit of song){
   if(first===1)await page.keyboard.press(digit)
   else{
    const n=Number(digit)-1
    const scale=Math.min(height,width/1.1)
    const x=width*.5+scale*.38*(n-1),y=height*.5+scale*[.03,.125,.015][n]
    if(touch)await page.touchscreen.tap(x,y)
    else await page.mouse.click(x,y)
   }
  }
  if(first===2){await phase('ascend');await click('skip')}
  await phase('wind')
  if(touch){
   const cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width*.5,y:height*.44}]})
   await phase('gift')
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await cdp.detach()
  }else{
   await page.keyboard.down('Space')
   await phase('gift')
   await page.keyboard.up('Space')
  }
  assert.match(await page.locator('#goal').textContent(),first===2?/jellyfish/:/whale/)
  await page.keyboard.press('m')
  await click('newGame')
  await page.locator('#giftIdentity').waitFor()
  assert.deepEqual(await page.locator('#prompt').evaluate(e=>[e.scrollTop,e.selectionStart,e.selectionEnd]),[0,0,0])
  assert.equal(await page.locator('#growDesign').textContent(),'Invite your agent')
  const original=['MOON-01-123','MOON-12-221','IRIS-09-312'][first]
  assert.ok((await page.locator('#giftNotes').textContent()).includes(original))
  assert.match(await page.locator('#giftIdea').textContent(),first===2?/jellyfish/:/calf/)
  await click('close')
  await click('give')
  await phase('give')
  await click('animal');await click('enamel')
  for(const key of '323')await page.keyboard.press(key)
  await click('audition')
  await page.locator('#tune .playing').waitFor()
  const code=['SUN-02','SUN-01','MOON-10'][first]+'-323'
  await click('growDesign')
  assert.ok((await page.locator('#giftNotes').textContent()).includes(code))
  await click('close')
  await click('share')
  assert.equal(await page.locator('#link').inputValue(),code)
  await click('seed')
  for(const id of ['#prompt','#artifactPrompt']){
   const value=await page.locator(id).inputValue()
   assert.ok(value.includes(code))
   assert.ok(value.includes(['amber','peacock','ochre'][first]+' enamel'))
   assert.ok(value.includes(first===2?'whale calf':'goldfish'))
  }
  assert.match(await page.locator('#prompt').inputValue(),/new gift.*offline.*AGENTS[.]md/)
  assert.match(await page.locator('#artifactPrompt').inputValue(),/creator_guide.*save_draft/)
  assert.match(await page.locator('#artifactPrompt').inputValue(),/WorldNeverEnds MCP.*3 · 2 · 3/)
  for(const name of ['Enter','Play','Surprise','Transform','Refine','Summit']){
   await page.locator('#progress').selectOption(name)
   const prompt=await page.locator('#prompt').inputValue()
   assert.ok(prompt.includes(collection+'create/steps/'+name.toLowerCase()+'.md'))
   assert.ok(prompt.includes(code))
   assert.match(prompt,/3 · 2 · 3/)
   assert.match(prompt,/offer me two playable rules.*I want to try/)
   assert.match(prompt,/final move produce a reply I can play in Baylight/)
   assert.match(prompt,/first two notes in the reply.*last note.*two moves.*play both returned gifts/)
   assert.match(prompt,/Load the real world.*game[.]js.*landmark.*supplied frame/)
   assert.match(prompt,/NEXT[.]md if it matches this project and gift.*Save the incoming and reply codes/)
   assert.match(prompt,/NEXT[.]md.*approval/)
   assert.doesNotMatch(prompt,/save_draft/)
  }
  assert.match(await page.locator('#prompt').inputValue(),/github.com\/ai3d-dev\/autopoiesis/)
  assert.match(await page.locator('#artifactPrompt').inputValue(),/WorldNeverEnds MCP.*save_draft/)
  await click('close')
  await click('back')
  await phase('gift')
  await click('explore')
  await phase('explore')
  await click('closer')
  assert.match(await page.locator('#goal').textContent(),/inlet/)
  await drag(.24,-.2)
  await click('home')
  await click('playOn')
  const prompt=page.locator('#duetPrompt')
  assert.ok((await prompt.inputValue()).includes(code))
  assert.match(await prompt.inputValue(),/Answer me here in chat.*wait for my answer/i)
  await page.locator('#reply').fill(dare)
  await page.locator('#opening').waitFor()
  assert.match(await page.locator('#opening').innerText(),/same chat/)
  assert.equal(await page.locator('#replyError').textContent(),'')
  await click('musicHelp summary')
  assert.ok((await page.locator('#reminder').inputValue()).includes(code))
  assert.ok(!(await page.locator('#reminder').inputValue()).includes(dare))
  await click('playReply')
  assert.equal(await page.locator('#reply').inputValue(),'')
  assert.ok(!await page.locator('#opening').isVisible())
  await page.locator('#reply').fill('MOON-99-111')
  await click('playReply')
  assert.ok(await page.locator('#replyError').innerText())
  await page.locator('#duetMode').selectOption({index:2})
  assert.match(await prompt.inputValue(),/Swap roles/)
  await page.locator('#reply').fill(fenced(verse.replace('122','122?'+(touch?'3':'1'))))
  await click('playReply')
  await phase('answer')
  const hit=async digit=>{
   if(!touch)return page.keyboard.press(digit)
   const n=Number(digit)-1,k=Math.min(height,width/1.1)
   await page.touchscreen.tap(width*.5+k*.38*(n-1),height*.5+k*[.03,.125,.015][n])
  }
  await hit('2')
  assert.match(await page.locator('#guide').innerText(),/Try lantern 1/)
  for(const digit of '131')await hit(digit)
  await phase('compose')
  await hit('1')
  await phase('reward')
  assert.ok(await page.locator('#view').isVisible())
  assert.equal(await page.locator('#goal').innerText(),'A calf surfaces.')
  await click('branches button:nth-child(3)')
  assert.equal(await page.locator('#goal').innerText(),'A jelly sleeps.')
  await click('keepSong')
  await phase('gift')
  assert.match(await page.locator('#roundTag').innerText(),/IRIS-04-133/)
  assert.match(await page.locator('#guide').innerText(),touch?/guessed it/:/surprised/)
  await click('conduct')
  await page.locator('#duetMode').selectOption({index:1})
  await page.locator('#callback').fill('the tiny tugboat')
  assert.match(await prompt.inputValue(),/I tried whales first.*Last prediction.*the tiny tugboat.*\nKeep what made/)
  await click('close')
  await click('playOn')
  await phase('answer')
  assert.equal(await page.locator('#rule').textContent(),'-==')
  for(const digit of '333')await hit(digit)
  await phase('compose')
  await hit('1')
  await phase('reward')
  await page.keyboard.press('Enter')
  await phase('gift')
  await click('conduct')
  assert.match(await prompt.inputValue(),/MOON-11-331.*jellyfish → whales/)
  assert.doesNotMatch(await prompt.inputValue(),/tiny tugboat/)
  assert.equal(await page.locator('#songText').inputValue(),verse.replace('MOON-01-122','MOON-11-331'))
  await page.locator('#reply').fill('SUN-02-232')
  await click('playReply')
  await phase('answer')
  assert.equal(await page.locator('#rule').textContent(),tree[1].rule)
  await click('back')
  await phase('gift')
  await click('newGame')
  assert.match(await page.locator('#prompt').inputValue(),/MOON-11-331/)
  await click('close')
  await click('back')
  await phase('won')
  await click('create')
  assert.equal(await page.locator('#giftIdentity').isVisible(),false)
  assert.equal(await page.locator('#progress').inputValue(),'Discover')
  assert.ok(!(await page.locator('#prompt').inputValue()).includes(code))
  assert.ok((await page.locator('#prompt').inputValue()).includes(seed))
  await click('close')
  await page.locator('#replay').click()
  await phase('seek')
  assert.equal(await page.locator('#sealMeter .lit').count(),0)
  assert.equal(await page.locator('#invitation').isVisible(),false)
  await click('help')
  await page.locator('#code').fill('IRIS-13-012')
  await click('receive')
  assert.ok(await page.locator('#info').isVisible())
  await page.locator('#code').fill('iris-05-222')
  await page.keyboard.press('Enter')
  assert.ok(await page.locator('#invitation').isVisible())
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Baylight',tide,'passed offline •',width,height,touch?'touch':'mouse and keyboard')
 }

 // Returning players can skip the two photographs with a direct duet link.
 const quick=await browser.newPage({offline:true,reducedMotion:'reduce'})
 await quick.goto(gameURL.href+'#duet=SUN-02-232')
 await quick.locator('#duet').waitFor()
 assert.match(await quick.locator('#duetPrompt').inputValue(),/SUN-02-232, an amber goldfish/)
 await quick.locator('#giftArt').click()
 await quick.locator('body[data-phase=projection]').waitFor()
 assert.equal(await quick.locator('#artTitle').textContent(),gold.title)
 await quick.locator('#artWord').fill('slow fire')
 assert.equal(await quick.locator('#artScore').inputValue(),scoreArt(hot))
 await quick.locator('#artKeep').click()
 await quick.locator('#artBack').click()
 assert.match(await quick.locator('#duetPrompt').inputValue(),/SUN-02-232/)
 await quick.locator('#giftArt').click()
 await quick.locator('#artWord').fill('ocean stars')
 await quick.locator('#artDuet').click()
 await quick.locator('#duet').waitFor()
 const nextNotes=lightGift(cold).notes.map(n=>n+1).join('')
 assert.ok((await quick.locator('#duetName').textContent()).endsWith('-'+nextNotes))
 await quick.locator('#treeReply').click()
 await quick.locator('body[data-phase=answer]').waitFor()
 await quick.locator('#back').click()
 await quick.locator('#back').click()
 await quick.locator('body[data-phase=seek]').waitFor()
 await quick.close()

 // The collection also displays games in a frame without same-origin access.
 // Deny clipboard writes and check that the player can select the text manually.
 const embedded=await browser.newPage({offline:true,viewport:{width:960,height:640}})
 const focusErrors=[]
 embedded.on('console',m=>{if(m.text().includes('focus-without-user-activation'))focusErrors.push(m.text())})
 await embedded.route('https://gallery.test/',route=>route.fulfill({
  contentType:'text/html',
  headers:{'Permissions-Policy':'clipboard-write=()'},
  body:'<iframe src="/game" width="930" height="620" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads"></iframe>'
 }))
 const body=await readFile(gameURL,'utf8')
 await embedded.route('https://gallery.test/game',route=>route.fulfill({contentType:'text/html',body}))
 await embedded.goto('https://gallery.test/')
 const frame=embedded.frameLocator('iframe')
 await frame.locator('body[data-phase=seek]').waitFor()
 await embedded.keyboard.press('Tab')
 await frame.locator('#view:focus').waitFor({timeout:5000})
 await embedded.keyboard.press('Space')
 await frame.getByText('The pearl is split.',{exact:false}).waitFor({timeout:5000})
 assert.deepEqual(focusErrors,[])
 await frame.locator('#help').click()
 await frame.locator('#quickArt').click()
 await frame.locator('#artWord').fill('slow fire')
 await frame.locator('#artWord').press('Enter')
 assert.equal(await frame.locator('#artWord').inputValue(),'')
 assert.equal(await frame.locator('#artScore').inputValue(),scoreArt(riff(art,'slow fire')))
 const brushBox=await frame.locator('#view').boundingBox()
 const sweep=(x,y)=>embedded.mouse.move(brushBox.x+x*brushBox.width,brushBox.y+y*brushBox.height,{steps:10})
 await sweep(.25,.28)
 await embedded.mouse.down()
 await sweep(.53,.43)
 await embedded.mouse.up()
 const drawn=await frame.locator('#artScore').inputValue()
 assert.equal(parseArt(drawn).lines.at(-1).who,'player')
 assert.deepEqual(parseArt(drawn).lines[0],art.lines[0])
 assert.match(await frame.locator('#artCue').textContent(),/chord|crossings/)
 await frame.locator('#artPass').click()
 assert.ok((await frame.locator('#artInvite').inputValue()).includes(drawn))
 await frame.locator('#artStay').click()
 await frame.locator('#artUndo').click()
 assert.equal(await frame.locator('#artScore').inputValue(),scoreArt(riff(art,'slow fire')))
 await frame.locator('#artBack').click()
 await frame.locator('#help').click()
 await verifyLinks(frame)
 await frame.locator('#remixFromHelp').click()
 await frame.locator('#copy').click()
 await frame.getByText('Use Copy on the selection').waitFor()
 assert.ok(await frame.locator('#prompt').evaluate(e=>e.selectionStart===0&&e.selectionEnd===e.value.length))
 await frame.locator('#close').click()
 await frame.locator('#help').click()
 await frame.locator('#remixFromHelp').click()
 assert.deepEqual(await frame.locator('#prompt').evaluate(e=>[e.scrollTop,e.selectionEnd]),[0,0])
 await frame.locator('#progress').selectOption('Enter')
 await frame.getByText('Copy game prompt').waitFor()
 assert.match(await frame.locator('#prompt').inputValue(),/steps\/enter[.]md/)
 await embedded.close()
 console.log('Sandboxed remix dialog and manual copy passed')
}finally{await browser.close()}
