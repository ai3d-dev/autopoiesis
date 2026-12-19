// Run both input modes without a server. Avoid renderer or game state hooks.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera} from 'three'
import {makeBoughs,dialY} from './boughs.js'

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
  await page.locator('summary').click()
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
  assert.ok(await page.locator('dialog').isVisible())
  await page.locator('#code').fill('iris-05-222')
  await page.keyboard.press('Enter')
  assert.ok(await page.locator('#invitation').isVisible())
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Baylight',tide,'passed offline •',width,height,touch?'touch':'mouse and keyboard')
 }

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
