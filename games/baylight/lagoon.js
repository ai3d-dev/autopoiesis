import {MathUtils,Vector2} from 'three'
import {composeVisit} from './vendor/lagoon-player.mjs'
import {moonlight} from './moonlight.js'
import {turn} from './app-turn.js'
import {parseDuetTurn} from './duet.js'
import {makeDuet} from './duet-play.js'
import {duetLights} from './duet-lights.js'
import {chimes,house} from './lanterns.js'

const $=id=>document.getElementById(id)
const {clamp,lerp,smootherstep}=MathUtils
const tideNames=['MOON','SUN','IRIS']
const animals=['Whale calf','Goldfish','Jellyfish']
const enamels=['Peacock','Amber','Violet','Jade','Rose','Cobalt','Lime','Orchid','Indigo','Ochre','Copper','Spruce']
const stories=['The smallest whale in the Bay','A goldfish with a ferry light','A jellyfish full of stars']
const ideas=[
 'What if the calf’s song could lead a lost ferry home through the fog?',
 'What if each note made the goldfish light another window on Telegraph Hill?',
 'What if the jellyfish could put the stars back over the Mission, one note at a time?'
]
const digits=notes=>notes.map(n=>n+1).join('')
const encode=({tide,pattern,notes})=>tideNames[tide]+'-'+String(pattern+1).padStart(2,'0')+'-'+digits(notes)
function decode(code){
 const m=/^(MOON|SUN|IRIS)-(0[1-9]|1[012])-([123]{3})$/.exec(code.trim().toUpperCase())
 if(m)return {tide:tideNames.indexOf(m[1]),pattern:Number(m[2])-1,notes:Array.from(m[3],x=>Number(x)-1)}
}

// The code is the whole gift. It contains no player, account or storage IDs.
export function makeLagoon({unpack,phaseTo,sound,reduce,fade,returnToBay,openInfo}){
 const canvas=$('lagoon'),view=$('view'),score=$('score'),held=new Set()
 const city=$('district').textContent
 const originalArtifact=$('artifactPrompt').defaultValue
 let gameSeed=null,quick=false
 const originalIdea=$('giftIdea').textContent
 function clearGift(){
  $('giftIdentity').hidden=true
  $('giftIdea').textContent=originalIdea
  $('artifactPrompt').value=originalArtifact
  gameSeed=null
 }
 const look=new Vector2(),offset=new Vector2()
 let world,lens,bells,lights,haven,loading,views,ready=false,active=false
 let at='',age=0,time=0,firstFrame=true,slow=0,density=1
 // An invalid turn still opens the duet screen, with the manual options.
 let pending=['duet','swap'].includes(turn?.prompt)?parseDuetTurn(turn.text,decode):undefined
 const shortcutGift=location.hash.startsWith('#duet=')&&decode(location.hash.slice(6))
 const direct=pending!==undefined||!!shortcutGift
 let incoming=pending?.gift||shortcutGift||decode(location.hash.startsWith('#gift=')?location.hash.slice(6):'')
 let gift,arrangement,step=0,misses=0,hover=-1,wind=0,spin=0,pointer,x,y,winding=false
 let destination=0,distance=0,previous=-1,edit=0
 const stages=['lagoon','inlet','roots','blossom','gallery','veil']
 const names=['Lantern Lagoon','The inlet','The roots','Night bloom','The lantern houses','The veil']
 const announce=()=>{
  $('invitation').hidden=!incoming
  $('code').value=incoming?encode(incoming):''
  $('receipt').textContent=incoming?'A gift waits for you inside the tree.':''
 }
 announce()
 function set(next,goal='',guide=''){
  at=next;age=0
  audition=-1
  for(const b of $('tune').children)b.classList.remove('playing')
  $('back').textContent=at==='give'?'Done':'Back to Bay'
  phaseTo(next,goal,guide)
  canvas.setAttribute('aria-label',goal+'. '+guide)
 }
 const focus=()=>{
  if(!$('info').open&&(window===window.top||navigator.userActivation?.hasBeenActive))canvas.focus({preventScroll:true})
 }
 function clear(){
  pointer=null;hover=-1;winding=false;held.clear()
  canvas.style.cursor=''
 }
 function reset(replay=false){
  if(replay){incoming=null;pending=undefined}
  duet.reset();lights?.reset()
  if(active)sound.lagoon(false)
  active=false;at=''
  clear()
  $('district').textContent=city
  document.body.classList.remove('inside')
  view.hidden=false;canvas.hidden=true
  clearGift()
  announce()
 }
 function size(){
  if(!world||!active)return
  const {r,c}=world,w=innerWidth,h=innerHeight
  c.aspect=w/h
  r.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,1.6,Math.sqrt(1320000/(w*h)))*density)
 }
 addEventListener('resize',size)
 async function prepare(){
  const {recipe,parts}=await unpack('lagoon-scene')
  views=recipe.views
  world=await composeVisit(recipe,{canvas,buildGeometry:async()=>({parts,graph:null})})
  lens=moonlight(world)
  bells=chimes()
  lights=duetLights(bells)
  haven=house()
  world.s.add(bells.root,haven.root)
  ready=true
 }
 function exit(){
  reset();returnToBay()
  view.focus({preventScroll:true})
 }
 function enter(order,shortcut=false){
  quick=shortcut
  duet.reset();lights?.reset()
  clearGift()
  active=true;firstFrame=true
  canvas.hidden=true;view.hidden=false
  document.body.classList.add('inside')
  document.body.classList.remove('comparing')
  set('crossing','Through the clock','Following the roots into Lantern Lagoon…')
  if(!quick){
   sound.start()
   sound.chord([146.83,293.66,369.99,440,587.33],.24,2.4)
  }
  if(order.length!==3)order=[0,1,2]
  arrangement=incoming?.notes||order.slice()
  gift=incoming?{...incoming,notes:arrangement.slice()}:
   {tide:order[0],pattern:order[0]+(order[1]===0?6:order[1]===2?3:0),notes:arrangement.slice()}
  misses=step=wind=spin=0
  clear()
  if(!loading)loading=prepare().catch(e=>{
   console.error(e)
   if(active)exit()
   $('guide').textContent='The lagoon could not open. Reload to try again.'
   $('enter').disabled=true
  })
 }
 function fromLight(next){
  if(!active){
   incoming=next
   enter([],true)
   return
  }
  gift=next
  haven.lotus.set(gift.tide,gift.pattern)
  present()
  duet.invite()
 }
 function arrive(){
  size();fade(.57)
  view.hidden=true;canvas.hidden=false
  $('district').textContent='Lantern Lagoon'
  if(!quick)sound.lagoon(true)
  haven.lotus.set(gift.tide,gift.pattern)
  bells.root.position.y=0
  if(quick){
   wind=1
   present()
   if(pending!==undefined){
    duet.fromApp(pending)
    pending=undefined
   }else duet.invite()
   return
  }
  set('arriving')
  focus()
 }
 function listen(retry=false){
  step=0
  score.textContent='·   ·   ·'
  set('song',retry?'Listen once more':incoming?'Someone left you a song':'The roots sing back',
   'Watch the lanterns. Remember the order.')
  focus()
 }
 function echo(){
  step=0
  set('echo','Answer the tree','Repeat the tune. Tap the lanterns or use keys 1–3.')
  clue()
 }
 function clue(){
  score.textContent=arrangement.map((n,i)=>i<step?'◆':misses>=2||reduce.matches?String(n+1):'◇').join('  ')
 }
 function ring(i){
  sound.bud(i)
  bells.ring(i,time)
 }
 function strike(i){
  if(i<0||at!=='echo')return
  sound.start();ring(i)
  if(arrangement[step]!==i){
   misses++
   set('retry','A different note','The tree will sing it again.')
   sound.tone(196,.56,.19,.135,.67)
   return
  }
  step++;clue()
  if(step===3){
   clear()
   set('ascend','The lanterns are rising')
   sound.grow()
  }else $('guide').textContent=step===2?'One last note.':'Two notes to go.'
 }
 function perch(){
  clear()
  set('wind','A lotus with a clockwork heart','Hold the flower or Space to wind it.')
  $('wind').style.setProperty('--turn','0%')
  focus()
 }
 function prompts(){
  const code=encode(gift),notes=digits(gift.notes).split('').join(' · ')
  const creature=animals[gift.tide],finish=enamels[gift.pattern],idea=ideas[gift.tide]
  $('giftIdentity').hidden=false
  $('giftName').textContent=creature+' in '+finish.toLowerCase()+' enamel'
  $('giftNotes').textContent=code+'  /  '+notes
  $('giftIdea').textContent=$('parcelIdea').textContent=idea
  const spec='my Baylight gift ('+code+'), a clockwork lotus in '+finish.toLowerCase()+' enamel that opens to reveal a tiny '+creature.toLowerCase()+
   ' when the bells ring '+notes
  gameSeed={idea:spec+'. '+idea+' Let the next player discover the three notes',code}
  $('artifactPrompt').value=originalArtifact.split('Sculpt')[0]+'Sculpt '+spec+'. Show it open in a bay window above the water. Give it real hinges, a winding ring and three bells. Engrave the note sequence on the pedestal. Set close and distant viewpoints. Verify the sightlines. Use save_draft to create a new private draft and show me the preview. Keep it unpublished.'
 }
 const duet=makeDuet({
  current:()=>gift,encode,decode,animals,enamels,openInfo,ring,sound,focus,
  start(next,goal,guide){
   clear()
   view.hidden=next!=='reward'
   canvas.hidden=!view.hidden
   if(next==='reward'){
    $('district').textContent=city
    if(at!=='reward')fade(.35)
   }
   if(next==='call'){
    if(quick)sound.lagoon(true)
    fade(.36)
    bells.root.position.y=0
    hover=-1
   }
   set(next,goal,guide)
   $('back').textContent=next==='reward'?'Cancel':'Keepsake'
  },
  finish(next){
   gift=next
   lights.reset()
   haven.lotus.set(gift.tide,gift.pattern)
   sound.blossom()
   fade(.35)
   spin=0
   wind=reduce.matches?1:0
   present()
  },
  cancel(){lights.reset();present()}
 })
 for(const [i,b] of duet.choices.entries())b.onclick=()=>duet.play(i,time,lights,at)
 function present(){
  view.hidden=true;canvas.hidden=false
  $('district').textContent='Lantern Lagoon'
  clear();prompts()
  set('gift',stories[gift.tide],duet.label()||(incoming?'Someone left this for you. ':'Drag to turn it. ')+'Play a duet with your agent or the tree. Let the last note change the city.')
  focus()
 }
 function describe(){
  $('animal').textContent=animals[gift.tide]+' ↻'
  $('enamel').textContent=enamels[gift.pattern]+' ↻'
  $('guide').textContent='Tap a note to change it or play three keys from 1–3.'
  for(const [i,b] of [...$('tune').children].entries()){
   b.textContent=String(gift.notes[i]+1)
   b.setAttribute('aria-label','Change note '+(i+1)+', now '+(gift.notes[i]+1))
  }
  haven.lotus.set(gift.tide,gift.pattern)
  prompts()
 }
 let audition=-1,beat=0
 $('audition').onclick=()=>{
  sound.start()
  beat=0;audition=time
 }
 function tune(i,n){
  audition=-1
  for(const b of $('tune').children)b.classList.remove('playing')
  gift.notes[i]=n;edit=(i+1)%3;sound.bud(n)
  describe()
 }
 function give(){
  clear();edit=0
  set('give','Leave a song in the tree')
  describe();focus()
 }
 $('animal').onclick=()=>{gift.tide=(gift.tide+1)%3;sound.bud(gift.tide);describe()}
 $('enamel').onclick=()=>{gift.pattern=(gift.pattern+1)%12;sound.click();describe()}
 for(const [i,b] of [...$('tune').children].entries())b.onclick=()=>tune(i,(gift.notes[i]+1)%3)
 $('give').onclick=give
 $('share').onclick=()=>{
  const code=encode(gift)
  $('stamp').textContent=code
  // Only the hosted edition can promise the recipient a matching public game.
  // Never put a local filename, preview address or private URL into the gift.
  const hosted=location.hostname==='autopoiesis.worldneverends.com'
  $('link').value=hosted?'https://autopoiesis.worldneverends.com/frames/baylight.html#gift='+code:code
  $('link').rows=hosted?3:1
  $('link').setAttribute('aria-label',hosted?'Gift link':'Gift to copy')
  if(!hosted){
   $('delivery').textContent='Send this code to a friend with Baylight. They can enter it under ? to hear your tune and find your gift.'
   $('stamp').textContent=enamels[gift.pattern]+' · '+animals[gift.tide]
  }
  $('copyLink').textContent=hosted?'Copy link':'Copy code'
  sound.align()
  openInfo('parcel')
 }
 $('receive').onclick=()=>{
  const parsed=decode($('code').value)
  if(!parsed){$('receipt').textContent='Check the code. It should look like MOON-01-231.';return}
  incoming=parsed;announce()
  if(active){
   $('info').close()
   enter(parsed.notes)
  }else $('info').close()
 }
 $('code').onkeydown=e=>{if(e.key==='Enter')$('receive').click()}
 $('newGame').onclick=$('growDesign').onclick=$('seed').onclick=()=>openInfo(true)
 $('listen').onclick=()=>duet.active?duet.repeat():listen()
 $('back').onclick=()=>duet.active?duet.stop():at==='give'?present():exit()
 $('skip').onclick=()=>{if(at==='arriving')listen();else if(at==='ascend')perch()}

 function navigate(delta){
  if(at!=='explore')return
  destination=(destination+delta+stages.length)%stages.length
  if(Math.abs(destination-distance)>1.01)distance=destination
  look.set(0,0)
  if(reduce.matches)distance=destination
  $('goal').textContent=names[destination]
 }
 function explore(){
  clear();offset.set(0,0);destination=distance=0;previous=-1
  set('explore',names[0],'Drag to look around. Use the arrows or scroll to fly.')
  navigate(0)
  fade(.48);focus()
 }
 $('explore').onclick=explore
 $('home').onclick=()=>{fade(.4);present()}
 $('closer').onclick=()=>navigate(1)
 $('farther').onclick=()=>navigate(-1)
 canvas.onwheel=e=>{
  if(at!=='explore')return
  e.preventDefault()
  if(age-previous<.48||Math.abs(e.deltaY)<1)return
  previous=age
  navigate(Math.sign(e.deltaY))
 }
 function key(e){
  const k=e.code
  if(!/^(Digit[123]|Numpad[123]|Space|Enter|Escape|Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(k))return
  e.preventDefault()
  if(e.repeat)return
  sound.start()
  if(k==='Escape'){$('back').click();return}
  if(k==='Enter'&&at==='reward'){duet.keep();return}
  if(k==='Enter'&&(at==='arriving'||at==='ascend')){$('skip').click();return}
  if(k==='Space'&&at==='answer'){duet.repeat();return}
  if(k==='Space'&&at==='echo'){listen();return}
  if(/^(Digit|Numpad)/.test(k)){
   const n=Number(k.at(-1))-1
   if(duet.active)duet.play(n,time,lights,at)
   else if(at==='give')tune(edit,n)
   else strike(n)
   return
  }
  if(at==='explore'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS'].includes(k)){
   navigate(['ArrowLeft','ArrowDown','KeyS'].includes(k)?-1:1)
  }else held.add(k)
 }
 function keyup(e){held.delete(e.code)}
 function pick(e){return bells.pick(world.c,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
 canvas.onpointerdown=e=>{
  if(pointer!=null)return
  sound.start();focus()
  if(duet.active){duet.play(pick(e),time,lights,at);return}
  if(at==='echo'){strike(pick(e));return}
  if(at==='wind'&&Math.hypot(e.clientX-innerWidth*.5,e.clientY-innerHeight*.43)>Math.min(innerHeight*.35,innerWidth*.47))return
  canvas.setPointerCapture(e.pointerId)
  pointer=e.pointerId;x=e.clientX;y=e.clientY
  winding=at==='wind'
 }
 canvas.onpointermove=e=>{
  if(at==='echo'||at==='answer'||at==='compose'){
   hover=pick(e)
   canvas.style.cursor=hover>=0?'pointer':'default'
  }
  if(pointer!==e.pointerId)return
  const unit=2.25/Math.min(innerWidth,innerHeight)
  if(at==='explore'){
   look.x=clamp(look.x+(e.clientX-x)*unit,-1.15,1.15)
   look.y=clamp(look.y+(e.clientY-y)*unit,-.74,.83)
   if(reduce.matches)offset.copy(look)
  }
  if(at==='wind'&&winding)wind=Math.min(1,wind+Math.abs(e.clientX-x)*unit*.73)
  if(at==='gift'||at==='give')spin+=(e.clientX-x)*unit*2
  x=e.clientX;y=e.clientY
 }
 const release=e=>{if(e.pointerId===pointer){pointer=null;winding=false}}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 canvas.onpointerleave=()=>{hover=-1}
 const handle=$('wind')
 handle.onpointerdown=e=>{
  handle.setPointerCapture(e.pointerId)
  e.preventDefault();winding=true;sound.start()
 }
 handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=()=>{winding=false}
 handle.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')winding=true}
 handle.onkeyup=handle.onblur=()=>{winding=false}
 // The last camera is in front of a real balcony on the gallery house.
 const balcony=[5.316,35.065,17.28,0,-.249]
 const mix=(a,b,f)=>a.map((n,i)=>lerp(n,b[i],f))
 const expand=(degrees,width)=>Math.atan(Math.tan(degrees*Math.PI/360)*Math.max(1,width/world.c.aspect))*360/Math.PI
 function frame(dt){
  const {c}=world
  const {lagoon,inlet,gallery}=views
  const normal=expand(56,1.1),close=expand(50,.82)
  let pose=inlet,fov=normal
  if(duet.active)duet.tick(at,age,lights)
  bells.root.visible=duet.active||['song','echo','retry','arriving','ascend'].includes(at)
  if(at==='arriving'){
   const t=reduce.matches?1:smootherstep(age,.34,3.9)
   pose=mix(lagoon,inlet,t)
   fov=lerp(expand(56,.7),normal,t)
   if(t===1)listen()
  }else if(at==='song'){
   if(step<3&&age>.29+.78*step){
    ring(arrangement[step])
    step++
    score.textContent=arrangement.map((n,i)=>i<step?String(n+1):'·').join('  ')
   }
   if(age>2.95)echo()
  }else if(at==='retry'&&age>1.1)listen(true)
  else if(at==='ascend'){
   const u=reduce.matches?1:smootherstep(age,.27,1.56)
   bells.root.position.y=27*u
   if(age>1.36)bells.root.visible=false
   // Pull up outside the roots, then glide to a stop in the bay window.
   const t=reduce.matches?1:smootherstep(age,.8,4.32)
   const v=reduce.matches?1:smootherstep(age,4.19,6.6)
   pose=mix(mix(inlet,gallery,t),balcony,v)
   fov=lerp(lerp(normal,expand(56,.83),t),close,v)
   if(age>1.4)$('goal').textContent=''
   if(v===1)perch()
  }else if(at==='explore'){
   distance+=clamp(destination-distance,-dt*.58,dt*.58)
   const j=Math.floor(distance),u=smootherstep(distance-j,0,1)
   pose=mix(views[stages[j]],views[stages[Math.min(j+1,stages.length-1)]],u)
   look.x=clamp(look.x+dt*(held.has('KeyA')-held.has('KeyD')),-1.15,1.15)
   offset.lerp(look,reduce.matches?1:1-Math.exp(-dt*12))
   pose[3]+=offset.x;pose[4]=clamp(pose[4]+offset.y,-1.25,1.38)
   fov=expand(56,.7)
  }else if(['wind','gift','give'].includes(at)){
   pose=balcony;fov=close
   if(at!=='wind'&&wind<1)wind=reduce.matches?1:Math.min(1,wind+dt*1.35)
   if(at==='give'&&audition>=0&&time>=audition){
    for(const b of $('tune').children)b.classList.remove('playing')
    if(beat<3){
     $('tune').children[beat].classList.add('playing')
     sound.bud(gift.notes[beat++]);audition=time+.62
    }else audition=-1
   }
   if(at==='wind'){
    const turning=winding||held.has('Space')||held.has('Enter')
    const progress=Math.min(1,wind+(turning?dt*.57:0))
    if(Math.floor(12*progress)>Math.floor(12*wind))sound.click()
    wind=progress
    handle.style.setProperty('--turn',(wind*100)+'%')
    if(wind>=1){sound.blossom();present()}
   }else spin+=dt*1.72*(held.has('ArrowRight')-held.has('ArrowLeft'))
  }
  haven.dial.value=wind
  haven.lotus.root.rotation.y=spin+(reduce.matches?0:(wind-1)*Math.PI*2)
  haven.lotus.update(time,wind,reduce.matches)
  if(bells.root.visible)bells.update(time,reduce.matches,hover)
  if(duet.active)lights.update(time,reduce.matches)
  c.position.fromArray(pose)
  c.rotation.set(pose[4],pose[3],0,'YXZ')
  c.fov=fov;c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function tick(dt){
  time+=dt;age+=dt
  if(at==='crossing'){
   if(!ready||age<(reduce.matches||quick?0:.87))return
   arrive()
  }
  if(!firstFrame&&dt>.046)slow++
  else slow=Math.max(0,slow-1)
  if(slow>20&&density>.69){slow=0;density*=.8;size()}
  frame(dt)
  const t=reduce.matches?3.71:time
  lens.prepare(true,t);world.draw(t)
  firstFrame=false
 }
 return {enter,reset,clear,tick,key,keyup,direct,fromLight,get playing(){return duet.active},get voices(){return duet.voices},get quick(){return quick},get active(){return active},get gameSeed(){return gameSeed}}
}
