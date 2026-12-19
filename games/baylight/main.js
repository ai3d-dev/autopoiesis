import * as T from 'three'
import {makeRemix} from './remix.js'
import {makeLagoon} from './lagoon.js'
import {composeVisit} from './vendor/player.mjs'
import {makeBoughs,dialY,tides} from './boughs.js'
import {makeShoal} from './shoal.js'
import {makeOtter} from './otter.js'
import {makeSound} from './sound.js'
import {lighthouse} from './light.js'
import {makeTree,contactTime} from './tree.js'
import {makeWhale} from './whale.js'
import {makeEstuary} from './estuary.js'

const $=id=>document.getElementById(id)
const bytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
async function unpack(id){
 const stream=new Blob([bytes($(id).textContent)]).stream().pipeThrough(new DecompressionStream('gzip'))
 const types={Float32Array,Uint8Array,Uint16Array,Uint32Array,Int32Array}
 const data=JSON.parse(await new Response(stream).text(),(k,v)=>v?.typed?new types[v.typed](bytes(v.base64).buffer):v)
 $(id).remove()
 return data
}
async function loadWorld(){
 const [data,lagoonData]=await Promise.all([unpack('scene'),unpack('lagoon-scene')])
 const world=await composeVisit(data.recipe,{canvas:$('view'),buildGeometry:async()=>({parts:data.parts,graph:null})})
 return {world,lagoonData,recipe:data.recipe,coord:data.coord,rev:data.rev}
}
loadWorld().then(play).catch(failed)
function failed(error){console.error(error);$('status').textContent=error.message.includes('WebGL')?'Enable graphics acceleration in a WebGL 2 browser.':'The waterfront could not load. Refresh to try again.'}

function play({world,lagoonData,recipe,coord,rev}){
 const {s,c,r}=world
 const view=$('view'),info=$('info'),sound=makeSound($('sound'))
 const {clamp,lerp,smootherstep}=T.MathUtils
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const tide={value:0}
 const projection=lighthouse(world,{recipe,coord,rev})
 const grove=makeTree(lagoonData),sea=makeEstuary(),whale=makeWhale()
 const garden=makeBoughs(),calf=makeWhale(),school=makeShoal(),bloom=makeEstuary(true)
 const living=[grove,whale,sea,calf,school,bloom]
 s.add(garden.root,...living.map(item=>item.root))
 const memories=new Set()
 let chosen=-1
 const showPrompt=makeRemix($('progress'),$('prompt'),$('copy'))
 const framing=()=>phase==='frame'||phase==='aligned'
 const guardians=new T.Group()
 const pearlParts=[]
 const eyeY=23, pitch=Math.atan2(dialY-eyeY,120)
 const line=new T.Vector3(0,Math.sin(pitch),-Math.cos(pitch))
 const eye=new T.Vector3(0,eyeY,120)
 const midpoint=eye.clone().addScaledVector(line,2/(1/5+1/11))
 for(const side of [1,-1]){
  const {root,gem}=makeOtter()
  const d=side===1?5:11
  root.position.copy(eye).addScaledVector(line,d)
  root.rotation.x=pitch
  root.scale.set(side*d/5,d/5,d/5)
  // The bronzes are mounted on separate brass telescoping camera arms.
  for(const [radius,height,y,color] of [[.42,.14,-1.46,0x14353b],[.31,.07,-1.54,0xac8453],[.23,4,-3.55,0x142938],[.25,.036,-1.62,0x9eae87]]){
   const stand=new T.Mesh(new T.CylinderGeometry(radius,radius*1.03,height,32),new T.MeshStandardMaterial({color,metalness:.5,roughness:.42}))
   stand.position.set(-.97,y,0)
   root.add(stand)
  }
  root.traverse(o=>{
   const m=o.material
   if(!m?.isMeshStandardMaterial||o===gem)return
   m.onBeforeCompile=shader=>{
    shader.uniforms.tide=tide
    shader.vertexShader='varying vec3 bronze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bronze=position;')
    shader.fragmentShader='uniform float tide; varying vec3 bronze;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=bronze;
      float k=.5+.5*sin(p.x*5.5+p.y*9.5+sin(p.x*11.+tide)+cos(p.y*11.-tide*.6)+tide*1.5);
      float patina=sin(p.x*22.+sin(p.y*35.)+p.z*13.)*cos(p.z*41.+sin(p.y*42.)*2.);
      diffuseColor.rgb*=.94+.06*patina;
      totalEmissiveRadiance+=vec3(.008,.11,.125)*pow(k,7.)*max(0.,.65-p.y);
    `)
   }
  })
  guardians.add(root)
  pearlParts.push(gem)
 }
 s.add(guardians)
 const key=new T.PointLight(0xc2deff,21,14)
 key.position.set(-2,26,118)
 const edge=new T.PointLight(0x4bdad9,45,18)
 edge.position.set(2,26,106)
 const pearl=new T.PointLight(0x5affea,1,6)
 pearl.position.copy(eye).addScaledVector(line,4.8)
 guardians.add(key,edge,pearl)
 const lastView=new T.Vector2()
 let compare=false
 const shift=new T.Vector2(),target=new T.Vector2()
 const held=new Set()
 let phase='',round=0,pointer,px,py,last=0,wait=0,time=0,opened=0,miss=0,still=0
 const fade=(k=1)=>{
  if(!reduce.matches)$('flash').animate([{opacity:.88*k},{opacity:0}],{duration:530,easing:'ease-out'})
 }
 function phaseTo(value,goal,guide){
  // Swapping live endings keeps the animals already on screen in motion.
  if(phase!=='reward'||value!=='reward')opened=time
  phase=document.body.dataset.phase=value
  $('goal').textContent=goal;$('guide').textContent=guide
  const n=['seek','locked'].includes(phase)?0:phase==='scan'?1:phase==='won'?3:2
  $('stage').textContent='0'+(n+1)+'  /  04'
  $('stepName').textContent=['The keepers','The roots','The clock','The living bay'][n]
  view.setAttribute('aria-label',goal+'. '+guide)
 }
 const order=[]
 const lagoon=makeLagoon({unpack:()=>lagoonData,phaseTo,sound,reduce,fade,openInfo,returnToBay:()=>chosen<0?reset():won()})
 function enter(){
  if(phase!=='won'||$('enter').disabled)return
  clearInput()
  lagoon.enter(order)
 }
 $('enter').onclick=enter
 function quickDuet(){
  info.close()
  clearInput()
  guardians.visible=false
  if(phase!=='won'){
   chosen=-1
   world.lighting.apply({preset:'night',key:29,fill:61,horizon:'#344a6b',zenith:'#040e24',clouds:37,stars:56,bloom:109})
  }
  lagoon.enter(order,true)
 }
 $('quickDuet').onclick=quickDuet
 const seekText='Drag the camera or use the arrow keys'
 function reset(){
  if(info.open)info.close()
  lagoon.reset(round>0);order.length=0
  pointer=null;held.clear();miss=0;still=0
  compare=false;chosen=-1;sound.reset()
  $('sealMeter').removeAttribute('data-tide')
  projection.reset(round)
  garden.bindRoots(...projection.sideRoots())
  for(const el of $('sealMeter').children)el.classList.remove('lit')
  target.set(round?.72+Math.random()*.68:1.22,round?(round%2?1:-1)*(.49+Math.random()*.52):-.81)
  shift.copy(target);lastView.set(0,0)
  round++
  guardians.visible=true
  for(const item of living)item.root.visible=false
  garden.root.visible=false
  world.lighting.apply({preset:'world',key:24,ev:.05,stars:62,bloom:87,horizon:'#596e8a',zenith:'#081e3b'})
  phaseTo('seek','Join the two halves of the pearl',seekText)
  // A sandboxed frame may take focus only after the player interacts.
  if(round>1||window===window.top)view.focus({preventScroll:true})
 }
 const scanText='Let the light rest on a sprout. Your first one chooses the tide.'
 const frameText='Drag or use the arrows to bring the gold buds together.'
 function clearInput(){
  pointer=null;held.clear();miss=0
  lower(false);view.focus({preventScroll:true})
 }
 function lower(on){
  compare=on&&(framing()||phase==='won')
  sound.veil(compare)
 }
 function capture(){
  sound.start()
  if(phase==='seek'){
   sound.tone(172,.19,0,.17,.56)
   miss=2.4
   $('guide').textContent='The pearl is split. Move until both halves touch.'
   return
  }
  if(framing()){
   if(compare)return
   if(phase==='frame'){
    sound.tone(196,.28,0,.16,.73)
    miss=2
    $('guide').textContent='The ring is still open. Match the buds above and below the clock.'
    return
   }
   clearInput()
   sound.click();sound.ocean();sound.chord([146.83,220,329.63,440,554.37,659.26,880],.31,3.4)
   fade(.68)
   phaseTo('rising','','')
   return
  }
  if(phase!=='locked')return
  sound.click();sound.chord([392,493.88,739.99],.11,1.5)
  fade()
  guardians.visible=false
  pointer=null;held.clear()
  world.lighting.apply({preset:'night',key:29,fill:61,horizon:'#344a6b',zenith:'#040e24',clouds:37,stars:56,bloom:109})
  const missing=['the left wing','the clock','the right wing'].filter((_,i)=>!memories.has(i))
  const hint=memories.size&&missing.length?'Try '+missing[0]+' first to find a new tide.':scanText
  phaseTo('scan','Wake three sleeping roots',hint)
  view.focus({preventScroll:true})
 }
 function discovered(count,i){
  order.push(i)
  if(count===1){
   chosen=i
   $('sealMeter').dataset.tide=tides[i].name
  }
  $('guide').textContent='Follow the light to the remaining sprouts.'
  $('sealMeter').children[i].classList.add('lit')
  const note=[293.66,369.99,440][i]
  sound.chord([note,note*1.5,note*2],.09,1.85)
  $('goal').textContent=count===1?'Two roots are still asleep':'One last root'
  still=0
  if(count===3){
   clearInput()
   target.set([-13,-10,-15][chosen], [6,-5,4][chosen])
   shift.copy(target)
   sound.grow()
   phaseTo('budding','','')
  }
 }
 function size(){
  const w=innerWidth,h=innerHeight
  const pixel=Math.min(devicePixelRatio,1.6,Math.sqrt(1550000/(w*h)))
  r.setDrawingBufferSize(w,h,pixel)
  c.aspect=w/h
 }
 size()
 addEventListener('resize',size)
 function fov(h,w,d){return Math.atan(Math.max(h,w/c.aspect)/(2*d))*360/Math.PI}
 function move(dx,dy){
  if(phase==='seek'){
   target.x=clamp(target.x+dx,-.88,1.76)
   target.y=clamp(target.y+dy,-1.24,1.24)
   miss=0
  }
  if(phase==='frame'){
   target.x=clamp(target.x+dx*10,-21,15)
   target.y=clamp(target.y+dy*10,-12,14)
   miss=0
  }
  if(phase==='won'){
   lastView.x=clamp(lastView.x+dx*9,-25,25)
   lastView.y=clamp(lastView.y+dy*4,-9,13)
  }
 }
 function aim(e){
  projection.aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 }
 view.onpointerdown=e=>{
  sound.start()
  if(pointer!=null)return
  view.setPointerCapture(e.pointerId)
  pointer=e.pointerId;px=e.clientX;py=e.clientY
  if(phase==='scan')aim(e)
  view.focus({preventScroll:true})
 }
 view.onpointermove=e=>{
  if(phase==='scan'&&(e.pointerType==='mouse'||e.pointerId===pointer))aim(e)
  if(pointer!==e.pointerId)return
  const unit=5.1/Math.min(innerWidth,innerHeight)
  move((px-e.clientX)*unit,(e.clientY-py)*unit)
  px=e.clientX;py=e.clientY
 }
 view.onlostpointercapture=()=>{pointer=null}
 view.onpointerup=view.onpointercancel=()=>{pointer=null}
 addEventListener('blur',()=>{lagoon.clear();pointer=null;held.clear();lower(false)})
 addEventListener('keydown',e=>{
  if(info.open||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){lower(true);return}
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code))return
  if(lagoon.active&&!['KeyR','KeyM'].includes(e.code)){lagoon.key(e);return}
  if(!['Space','Enter','KeyR','KeyM','KeyW','KeyS','KeyA','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))return
  e.preventDefault();sound.start()
  if(e.repeat)return
  if(e.code==='KeyR')reset()
  else if(e.code==='KeyM')sound.toggle()
  else if(e.code==='Space'&&phase==='won')lower(true)
  else if(e.code==='Enter'&&phase==='won')enter()
  else if(e.code==='Space'||e.code==='Enter')capture()
  else held.add(e.code)
 })
 addEventListener('keyup',e=>{lagoon.keyup(e);held.delete(e.code);if(['Space','ShiftLeft','ShiftRight'].includes(e.code))lower(false)})
 const input=(a,b)=>+(held.has(a)||held.has(b))
 function openInfo(remix){
  held.clear();pointer=null;lower(false)
  lagoon.clear()
  $('how').hidden=!!remix;$('remix').hidden=remix!==true;$('parcel').hidden=remix!=='parcel'
  $('duet').hidden=remix!=='duet'
  $('playHere').hidden=!lagoon.gameSeed||lagoon.playing
  $('quickDuet').hidden=phase!=='seek'&&phase!=='won'
  $('copyArtifact').textContent='Copy 3D prompt'
  $('curiosity').open=false
  if(!info.open)info.showModal()
  // Scroll a visible textarea so a previous manual copy can't hide the new clue.
  if(remix===true)showPrompt(lagoon.gameSeed??{idea:(tides[chosen]??tides[1]).seed})
  info.scrollTop=0
 }
 $('help').onclick=()=>openInfo(false)
 $('create').onclick=$('remixFromHelp').onclick=()=>openInfo(true)
 const restoreFocus=()=>($('lagoon').hidden?view:$('lagoon')).focus({preventScroll:true})
 $('close').onclick=()=>{info.close();restoreFocus()}
 info.onclose=()=>{if(!info.open)restoreFocus()}
 info.onclick=e=>{if(e.target===info){const b=info.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)info.close()}}
 for(const button of info.querySelectorAll('button[data-field]'))button.onclick=async()=>{
  const field=$(button.dataset.field)
  try{
   await navigator.clipboard.writeText(field.value)
   button.textContent='Copied'
  }catch{
   // Sandboxed embeds may deny clipboard access. Preserve a manual selection.
   field.focus()
   field.select()
   button.textContent='Use Copy on the selection'
  }
 }
 for(const button of [$('compare'),$('lens')]){
  button.onpointerdown=e=>{
   button.setPointerCapture(e.pointerId)
   e.preventDefault();lower(true)
  }
  button.onlostpointercapture=button.onpointerup=button.onpointercancel=button.onblur=()=>lower(false)
  button.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')lower(true)}
  button.onkeyup=()=>lower(false)
 }
 $('shutter').onclick=capture
 $('restart').onclick=$('replay').onclick=reset
 function composeCamera(dt){
  shift.lerp(target,1-Math.exp(-dt*19))
  c.fov=fov(5.1,5.32,5)
  c.position.copy(eye)
  c.position.x+=shift.x;c.position.y+=shift.y
  c.lookAt(midpoint)
  c.rotateX(-.078)
  c.updateProjectionMatrix();c.updateMatrixWorld()
  const [a,b]=pearlParts.map(p=>p.getWorldPosition(new T.Vector3()).project(c))
  const gap=Math.hypot((a.x-b.x)*c.aspect,a.y-b.y)*Math.tan(c.fov*Math.PI/360)
  const near=1-smootherstep(gap,.01,.17)
  pearl.intensity=.32+near*1.14+.17*Math.sin(time*4.3)
  pearlParts.forEach(m=>m.material.emissiveIntensity=.82+1.3*near+.28*Math.sin(time*4.3))
  if(phase==='locked')return
  if(gap<.023&&target.length()<.37){
   target.set(0,0)
   held.clear();sound.click();sound.chord([493.88,739.99],.08,1.65)
   phaseTo('locked','The pearl is whole','Press the shutter or hit Space')
  }else if((miss-=dt)<=0){
   const hint=time-opened>8?
    'Slide '+(Math.abs(shift.x)>.16?(shift.x>0?'right':'left'):(shift.y<0?'down':'up'))+' to draw the halves together':near>.75?'A little closer…':seekText
   if($('guide').textContent!==hint)$('guide').textContent=hint
  }
 }
 function scanCamera(dt){
  still+=dt
  if(still>9){
   const clue=projection.hint()
   if($('guide').textContent!==clue)$('guide').textContent=clue
  }
  c.position.set(0,26,140)
  c.lookAt(0,33,0)
  c.fov=fov(116,210,140)
  c.updateProjectionMatrix()
  projection.update(reduce.matches?0:time,dt,0,discovered,true)
 }
 // Photograph two. The eye travels in the same plane as the first
 // camera, with a much longer reach. A miss always leaves the shot open.
 function frameCamera(dt){
  const growing=phase==='budding'
  const t=growing&&!reduce.matches?(time-opened)/1.65:1
  const grow=smootherstep(t,0,1)
  shift.lerp(target,1-Math.exp(-dt*19))
  c.position.set(shift.x*grow,lerp(26,dialY+shift.y,grow),140)
  c.lookAt(0,lerp(33,dialY,grow),0)
  c.fov=lerp(fov(116,210,140),fov(62,88,140),grow)
  c.rotateX(-.038*grow)
  c.updateProjectionMatrix()
  const gap=garden.error(c)
  const near=1-smootherstep(gap,.006,.087)
  projection.update(reduce.matches?0:time,dt,grow,discovered,false,1-.79*grow)
  garden.update(reduce.matches?0:time,grow,near,0,chosen)
  if(compare)garden.root.visible=projection.group.visible=false
  if(growing){
   if(t>=1){
    clearInput()
    phaseTo('frame','Frame the clock with the branches',frameText)
   }
   return
  }
  if(phase==='aligned'||compare)return
  if(gap<.0085&&target.length()<2.8){
   target.set(0,0)
   held.clear();sound.align()
   phaseTo('aligned','Something is looking back','Take the photograph · Shutter or Space')
  }else if((miss-=dt)<=0){
   const hint=time-opened>7?'Slide '+(Math.abs(shift.x)>.78?(shift.x>0?'right':'left'):(shift.y>0?'up':'down'))+' until the branches meet.'
    :near>.78?'A little closer…':frameText
   if($('guide').textContent!==hint)$('guide').textContent=hint
  }
 }
 // The whale surfaces head first, then banks into an orbit of the tower.
 function swim(animal,t,young){
  const start=smootherstep(t,.22,2.85)
  const swing=smootherstep(t,1.14,3.48)
  const arc=(t-2.48)*.148
  const span=young?71:83
  const height=young?49:65
  const y=height+5*Math.sin(.45*t)
  const turn=Math.atan2(.31*Math.sin(arc),Math.cos(arc))
  animal.root.position.set(swing*span*Math.sin(arc),lerp(dialY,y,smootherstep(t,1,4.2)),
   lerp(-9,(young?24:9)+26*Math.cos(arc),start))
  animal.root.rotation.set(-.08,lerp(-Math.PI/2,turn,swing),
   .42*Math.sin(Math.PI*smootherstep(t,.7,4))+.06*Math.cos(.47*t),'YXZ')
  animal.root.scale.setScalar((young?25:53)*lerp(.27,1,smootherstep(t,.65,4.7)))
  animal.root.visible=t>.2
  animal.update(t)
 }
 // Keep the landing above the controls on a tall screen without changing
 // the projection or the two photographic puzzles.
 const finalAim=()=>lerp(41,59,smootherstep(c.aspect,.45,1.1))
 const finalWidth=()=>Math.min(215,lerp(143,152,smootherstep(c.aspect,.45,1.1))+c.aspect*48)
 function reveal(dt,voices){
  const elapsed=time-(phase==='won'?wait:opened)
  const t=reduce.matches?6:elapsed+(voices?5.8:0)
  const lead=voices?voices.at(-1):chosen
  const rise=smootherstep(t,.68,4.6)
  const extra=Math.max(0,(1.4-c.aspect)*5)*rise
  c.position.set((voices?0:lastView.x)+rise*(reduce.matches?0:Math.sin(time*.17)*5.7),lerp(dialY,36,rise)+(voices?0:lastView.y),140+extra)
  c.lookAt(voices?0:lastView.x*.23,lerp(dialY,finalAim(),rise)+(voices?0:lastView.y*.54),0)
  c.rotateX(-.038*(1-rise))
  c.fov=lerp(fov(62,88,140),fov(156,finalWidth(),140+extra),rise)
  c.updateProjectionMatrix()
  projection.update(reduce.matches?0:time,dt,1,discovered,false,.21+.79*rise)
  garden.update(t,1-smootherstep(t,2.42,4.02),1,smootherstep(t,0,.88),lead)
  if(!reduce.matches&&t>=contactTime&&t-dt<contactTime){
   sound.tone(98,1.12,0,.24,.49,.045)
   sound.tone(146.83,1.45,.09,.14,1.003,.18)
  }
  grove.update(t,lead)
  // In a duet the last three choices conduct the city's actual wildlife.
  // Clear the previous cast before previewing or returning to the original tide.
  for(const item of [sea,whale,calf,school,bloom])item.root.visible=false
  if(!voices)sea.update(Math.max(0,t-.58))
  if(!voices||voices.includes(0))swim(whale,t,false)
  if(voices?voices.includes(0):chosen===0)swim(calf,t-1.04,true)
  if(voices?voices.includes(1):chosen===1)school.update(t)
  if(voices?voices.includes(2):chosen===2)bloom.update(Math.max(0,t-1.9))
  if(compare){
   for(const item of living)item.root.visible=false
   projection.group.visible=false
  }
  if(phase==='rising'&&(reduce.matches||elapsed>5.5)){
   wait=opened
   memories.add(chosen)
   won()
  }
 }
 function won(){
  const tide=tides[chosen]
  $('souvenir').textContent=tide.name+'  ·  '+memories.size+' of 3 tides seen'
  phaseTo('won','The Bay is breathing',tide.story+(memories.size===3?' You’ve found all three tides.':' A song is coming from inside the tree.'))
  view.focus({preventScroll:true})
 }
 function tick(now){
  const dt=Math.min(.14,(now-last)*.001||.016)
  last=now
  if(!info.open&&!document.hidden){
   if(lagoon.active){
    if(phase==='reward'){
     time+=dt
     reveal(dt,lagoon.voices)
     world.draw(reduce.matches?0:time)
     requestAnimationFrame(tick);return
    }
    if(phase==='crossing'&&!reduce.matches&&!lagoon.quick){
     const f=smootherstep(time-opened,0,.89)
     c.fov=lerp(fov(156,finalWidth(),c.position.z),14,f)
     c.lookAt(0,lerp(finalAim(),dialY,f),0)
     c.updateProjectionMatrix();world.draw(time)
     time+=dt
    }
    lagoon.tick(dt);requestAnimationFrame(tick);return
   }
   tide.value=reduce.matches?0:time
   time+=dt
   const dx=input('ArrowRight','KeyD')-input('ArrowLeft','KeyA')
   const dy=input('ArrowDown','KeyS')-input('ArrowUp','KeyW')
   if(phase==='scan'){
    const pos=projection.aim
    pos.x=clamp(pos.x+dx*dt*.91,-1,1);pos.y=clamp(pos.y-dy*dt*.91*c.aspect,-1,1)
   }else if(dx||dy)move(-dx*dt*1.43,dy*dt*1.43)
   if(guardians.visible)composeCamera(dt)
   else if(phase==='scan')scanCamera(dt)
   else if(phase==='budding'||framing())frameCamera(dt)
   else reveal(dt)
   document.body.classList.toggle('comparing',compare)
   world.draw(reduce.matches?0:time)
  }
  requestAnimationFrame(tick)
 }
 reset()
 if(lagoon.direct)quickDuet()
 requestAnimationFrame(tick)
}
