// Run both input modes without a server. Avoid renderer or game state hooks.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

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
 for(const [width,height] of [[1120,700],[390,844]]){
  const touch=width<500
  const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch,deviceScaleFactor:1})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+r.url())})
  const phase=name=>page.locator('body[data-phase="'+name+'"]').waitFor({timeout:24000})
  await page.goto(gameURL.href)
  await phase('seek')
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
  const x=width*.35,y=height*.33
  if(touch){
   const cdp=await page.context().newCDPSession(page)
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   await send('touchStart',[{x,y}])
   await send('touchMove',[{x:x+unit*1.22,y:y+unit*.81}])
   await send('touchEnd',[])
  }else{
   await page.mouse.move(x,y)
   await page.mouse.down()
   await page.mouse.move(x+unit*1.22,y+unit*.81,{steps:5})
   await page.mouse.up()
  }
  await phase('locked')
  if(touch)await page.locator('#shutter').tap()
  else await page.keyboard.press('Space')
  await phase('scan')
  const scale=Math.max(116,210*height/width),a=Math.atan2(7,140),z=140-1.24
  let n=0
  for(const [x,y] of [[-54,10.7],[0,36.19],[54,10.7]]){
   const d=z*Math.cos(a)+(y-26)*Math.sin(a)
   const sx=width*.5+height*x*140/(scale*d),sy=height*.5-height*((y-26)*Math.cos(a)-z*Math.sin(a))*140/(scale*d)
   if(touch)await page.touchscreen.tap(sx,sy)
   else await page.mouse.move(sx,sy)
   await page.locator('#sealMeter .lit').nth(n++).waitFor({state:'attached',timeout:8500})
  }
  await phase('won')
  await page.keyboard.down('Space')
  await page.locator('.comparing').waitFor()
  await page.keyboard.up('Space')
  await page.locator('.comparing').waitFor({state:'detached'})
  await page.locator('#create').click()
  await verifyLinks(page)
  assert.match(await page.locator('#prompt').inputValue(),/github.com\/ai3d-dev\/autopoiesis/)
  await page.locator('summary').click()
  assert.match(await page.locator('#artifactPrompt').inputValue(),/WorldNeverEnds MCP/)
  await page.locator('#close').click()
  await page.locator('#replay').click()
  await phase('seek')
  assert.equal(await page.locator('#sealMeter .lit').count(),0)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Baylight','passed offline •',width,height,touch?'touch':'mouse and keyboard')
 }

 // The collection also displays games in a frame without same-origin access.
 // Deny clipboard writes and check that the player can select the text manually.
 const embedded=await browser.newPage({offline:true,viewport:{width:960,height:640}})
 await embedded.route('https://gallery.test/',route=>route.fulfill({
  contentType:'text/html',
  headers:{'Permissions-Policy':'clipboard-write=()'},
  body:'<iframe src="/game" width="930" height="620" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>'
 }))
 const body=await readFile(gameURL,'utf8')
 await embedded.route('https://gallery.test/game',route=>route.fulfill({contentType:'text/html',body}))
 await embedded.goto('https://gallery.test/')
 const frame=embedded.frameLocator('iframe')
 await frame.locator('#help').click()
 await verifyLinks(frame)
 await frame.locator('#remixFromHelp').click()
 await frame.locator('#copy').click()
 await frame.getByText('Use Copy on the selection').waitFor()
 assert.ok(await frame.locator('#prompt').evaluate(e=>e.selectionStart===0&&e.selectionEnd===e.value.length))
 await embedded.close()
 console.log('Sandboxed remix dialog and manual copy passed')
}finally{await browser.close()}
