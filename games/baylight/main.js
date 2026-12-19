import * as T from 'three'
import {composeVisit} from './vendor/player.mjs'
import {makeOtter} from './otter.js'
import {makeSound} from './sound.js'
import {lighthouse} from './light.js'
import {makeTree} from './tree.js'
import {makeWhale} from './whale.js'
import {makeEstuary} from './estuary.js'

const $=id=>document.getElementById(id)
const bytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
async function loadWorld(){
 const stream=new Blob([bytes($('scene').textContent)]).stream().pipeThrough(new DecompressionStream('gzip'))
 const types={Float32Array,Uint8Array,Uint16Array,Uint32Array,Int32Array}
 const data=JSON.parse(await new Response(stream).text(),(k,v)=>v?.typed?new types[v.typed](bytes(v.base64).buffer):v)
 $('scene').remove()
 const world=await composeVisit(data.recipe,{canvas:$('view'),buildGeometry:async()=>({parts:data.parts,graph:null})})
 return {world,recipe:data.recipe,coord:data.coord,rev:data.rev}
}
loadWorld().then(play).catch(failed)
function failed(error){console.error(error);$('status').textContent=error.message.includes('WebGL')?'Enable graphics acceleration in a WebGL 2 browser.':'The waterfront could not load. Refresh to try again.'}

function play({world,recipe,coord,rev}){
 const {s,c,r}=world
 const view=$('view'),info=$('info'),sound=makeSound($('sound'))
 const {clamp,lerp,smootherstep}=T.MathUtils
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const tide={value:0}
 const projection=lighthouse(world,{recipe,coord,rev})
 const grove=makeTree(),sea=makeEstuary(),whale=makeWhale()
 s.add(grove.root,whale.root,sea.root)
 const guardians=new T.Group()
 const pearlParts=[]
 const eyeY=23, pitch=Math.atan2(36.19-eyeY,120)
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
  phase=document.body.dataset.phase=value
  opened=time
  $('goal').textContent=goal;$('guide').textContent=guide
  const n=['seek','locked'].includes(phase)?0:phase==='scan'?1:2
  $('stage').textContent='0'+(n+1)+'  /  03'
  $('stepName').textContent=['The keepers','The roots','The living bay'][n]
  view.setAttribute('aria-label',goal+'. '+guide)
 }
 const seekText='Drag the camera or use the arrow keys'
 function reset(){
  if(info.open)info.close()
  pointer=null;held.clear();miss=0;still=0
  compare=false; projection.reset(round)
  for(const el of $('sealMeter').children)el.classList.remove('lit')
  target.set(round?.72+Math.random()*.68:1.22,round?(round%2?1:-1)*(.49+Math.random()*.52):-.81)
  shift.copy(target);lastView.set(0,0)
  round++
  guardians.visible=true
  grove.root.visible=sea.root.visible=whale.root.visible=false
  world.lighting.apply({preset:'world',key:24,ev:.05,stars:62,bloom:87,horizon:'#596e8a',zenith:'#081e3b'})
  phaseTo('seek','Join the two halves of the pearl',seekText)
  view.focus({preventScroll:true})
 }
 const scanText='Sweep the light across the building. Hold it where life stirs.'
 function capture(){
  sound.start()
  if(phase==='seek'){
   sound.tone(172,.19,0,.17,.56)
   miss=2.4
   $('guide').textContent='The pearl is split. Move until both halves touch.'
   return
  }
  if(phase!=='locked')return
  sound.click();sound.chord([392,493.88,739.99],.11,1.5)
  fade()
  guardians.visible=false
  pointer=null;held.clear()
  world.lighting.apply({preset:'night',key:29,fill:61,horizon:'#344a6b',zenith:'#040e24',clouds:37,stars:56,bloom:109})
  phaseTo('scan','Wake three sleeping roots',scanText)
  view.focus({preventScroll:true})
 }
 function discovered(count,i){
  $('guide').textContent=scanText
  $('sealMeter').children[i].classList.add('lit')
  const note=[293.66,369.99,440][count-1]
  sound.chord([note,note*1.5,note*2],.09,1.85)
  $('goal').textContent=count===1?'Two roots are still asleep':'One last root'
  still=0
  if(count===3){
   sound.tone(73.42,4,.13,.38,1.5)
   sound.chord([146.83,220,329.63,440,554.37,659.26,880],.31,3.4)
   phaseTo('rising','','')
   fade(.4)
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
 addEventListener('blur',()=>{pointer=null;held.clear();compare=false})
 addEventListener('keydown',e=>{
  if(info.open||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code))return
  if(!['Space','Enter','KeyR','KeyM','KeyW','KeyS','KeyA','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))return
  e.preventDefault();sound.start()
  if(e.repeat)return
  if(e.code==='KeyR')reset()
  else if(e.code==='KeyM')sound.toggle()
  else if(e.code==='Space'&&phase==='won')compare=true
  else if(e.code==='Space'||e.code==='Enter')capture()
  else held.add(e.code)
 })
 addEventListener('keyup',e=>{held.delete(e.code);if(e.code==='Space')compare=false})
 const input=(a,b)=>+(held.has(a)||held.has(b))
 function openInfo(remix){
  held.clear();pointer=null
  $('how').hidden=remix;$('remix').hidden=!remix
  $('copy').textContent='Copy game prompt'
  $('copyArtifact').textContent='Copy 3D prompt'
  $('curiosity').open=false
  if(!info.open)info.showModal()
  info.scrollTop=0
 }
 $('help').onclick=()=>openInfo(false)
 $('create').onclick=$('remixFromHelp').onclick=()=>openInfo(true)
 $('close').onclick=()=>info.close()
 info.onclose=()=>view.focus({preventScroll:true})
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
 $('compare').onpointerdown=e=>{
  e.currentTarget.setPointerCapture(e.pointerId)
  e.preventDefault();compare=true
 }
 $('compare').onlostpointercapture=$('compare').onpointerup=$('compare').onpointercancel=()=>{compare=false}
 $('compare').onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')compare=true}
 $('compare').onkeyup=()=>{compare=false}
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
    'Slide '+(Math.abs(shift.x)>.21?(shift.x>0?'right':'left'):(shift.y<0?'down':'up'))+' to draw the halves together':near>.75?'A little closer…':seekText
   if($('guide').textContent!==hint)$('guide').textContent=hint
  }
 }
 function tick(now){
  const dt=Math.min(.14,(now-last)*.001||.016)
  last=now
  if(!info.open&&!document.hidden){
   tide.value=reduce.matches?0:time
   time+=dt
   const dx=input('ArrowRight','KeyD')-input('ArrowLeft','KeyA')
   const dy=input('ArrowDown','KeyS')-input('ArrowUp','KeyW')
   if(phase==='scan'){
    const pos=projection.aim
    pos.x=clamp(pos.x+dx*dt*.91,-1,1);pos.y=clamp(pos.y-dy*dt*.91*c.aspect,-1,1)
   }else if(dx||dy)move(-dx*dt*1.43,dy*dt*1.43)
   if(guardians.visible)composeCamera(dt)
   else{
    const scan=phase==='scan'
    if(scan){
     still+=dt
     if(still>9&&$('guide').textContent!==projection.hint())$('guide').textContent=projection.hint()
    }
    const elapsed=phase==='won'?time-wait:time-opened
    const rise=scan?0:reduce.matches?1:smootherstep(elapsed,0,3.9)
    const extra=Math.max(0,(1.4-c.aspect)*5)*rise
    c.position.set(lastView.x+rise*(reduce.matches?0:Math.sin(time*.17)*5.7),26+lastView.y,140+extra)
    c.lookAt(lastView.x*.23,lerp(33,54,rise)+lastView.y*.54,0)
    c.fov=lerp(fov(116,210,140),fov(156,Math.min(215,152+c.aspect*48),140+extra),rise)
    c.updateProjectionMatrix()
    projection.update(time,dt,rise,discovered)
    if(!scan){
     const t=reduce.matches?5:elapsed
     grove.update(t)
     sea.update(t)
     whale.root.visible=t>.85
     const arc=.72+(t-4)*.118
     whale.root.position.set(-87*Math.cos(arc),65+5*Math.sin(.45*t),8+18*Math.sin(arc))
     whale.root.rotation.set(-.07,Math.atan2(-.24*Math.cos(arc),Math.sin(arc)),.07*Math.cos(.47*t),'YXZ')
     whale.root.scale.setScalar(53*smootherstep(t,.85,4.6))
     whale.update(t)
     if(compare&&phase==='won'){grove.root.visible=sea.root.visible=whale.root.visible=projection.group.visible=false}
     if(phase==='rising'&&elapsed>(reduce.matches?.5:4.9)){
      wait=opened
      phaseTo('won','The Bay is breathing','Drag to explore. Hold Space to see the city above.')
     }
    }
   }
   document.body.classList.toggle('comparing',compare&&phase==='won')
   world.draw(reduce.matches?0:time)
  }
  requestAnimationFrame(tick)
 }
 reset()
 requestAnimationFrame(tick)
}
