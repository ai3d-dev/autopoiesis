// Two short, independent stereo loops keep the water and distant sounds
// drifting past each other. Bake once, with no timers or per-frame audio work.
function waterfront(ctx){
 const rate=8000,tau=Math.PI*2,sin=Math.sin
 const surf=ctx.createBuffer(2,rate*11,rate)
 const far=ctx.createBuffer(2,rate*37,rate)
 for(let side=0;side<2;side++){
  const water=surf.getChannelData(side)
  let ripple=0,swell=0,deep=0
  // Run the filters for a second before the seam. Crossfade the extra
  // second into the head so a wave never has to fall silent at the join.
  for(let i=0;i<water.length+rate;i++){
   const a=tau*i/water.length+.53*side
   const wave=.52+.29*sin(2*a)+.19*Math.cos(3*a+.71)
   const noise=2*Math.random()-1
   ripple+=(noise-ripple)*(.08+wave*.24)
   swell+=(noise-swell)*.042
   deep+=(swell-deep)*.012
   const sample=(swell-deep)*.22+(ripple-swell)*(.022+.18*wave*wave)
   const j=i%water.length
   water[j]=i<water.length?sample:sample*(1-j/rate)+water[j]*j/rate
  }
 }
 const left=far.getChannelData(0),right=far.getChannelData(1)
 // A low ferry horn, with a delayed reflection off the opposite bank.
 for(let i=0;i<rate*4;i++){
  const t=i/rate,a=tau*146.83*t+.36*sin(t*4)
  const air=Math.min(1,t/.38)**2*Math.exp(-2.6*Math.max(0,t-1.32))
  const h=(sin(a)+.6*sin(a*1.498)+.42*sin(a*2.003)+.22*sin(a*3.01))*air*.067
  left[rate*5+i]+=h;right[rate*5+i]+=h
  left[rate*6+i]+=h*.25;right[rate*6+i+610]+=h*.25
 }
 // The glass tones echo back across the water in a different ear.
 for(const [when,hz,pan] of [[2,880,0],[3,587,1],[14,740,0],[17,494,1],[25,660,1],[26,880,0],[31,587,0]]){
  const near=pan?right:left,echo=pan?left:right
  for(let i=0;i<rate*3;i++){
   const t=i/rate,p=tau*hz*t
   const hit=Math.min(1,t*26)*Math.exp(-2.6*t)
   const strike=(sin(p)+.32*sin(2.72*p))*hit
   near[when*rate+i]+=strike*.05;echo[when*rate+i+1289]+=strike*.018
  }
 }
 return [surf,far]
}

// Synthesized in the browser. Every cue and its tail run on the audio clock.
export function makeSound(button){
 let ctx,bus,output,on=true,lowered=false,nextLens=0
 let atLagoon=false,buffers,bed,elapsed=0
 const active=new Set()
 const audible=()=>on&&!document.hidden
 function newBus(){
  bus=ctx.createGain()
  bus.gain.value=.38
  bus.connect(output)
 }
 function start(){
  if(!audible()||!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   // Leave ordinary notes untouched and round off peaks from rapid inputs.
   output=ctx.createWaveShaper()
   output.curve=Float32Array.from({length:1025},(_,i)=>{
    const x=i/512-1
    return Math.abs(x)<.5?x:Math.sign(x)*(.5+.28*Math.tanh((Math.abs(x)-.5)/.28))
   })
   output.connect(ctx.destination)
   newBus()
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 }
 function schedule(source,t,duration){
  source.onended=()=>active.delete(source)
  active.add(source)
  source.start(t);source.stop(t+duration+.01)
 }
 function stopBed(fade){
  if(!bed)return
  const now=ctx.currentTime,end=now+fade
  elapsed+=now-bed.start
  bed.gain.cancelScheduledValues(now)
  bed.gain.setValueAtTime(Math.min(1,(now-bed.start)/1.2),now)
  bed.gain.linearRampToValueAtTime(0,end)
  for(const source of bed.sources)source.stop(end)
  bed=null
 }
 function lagoon(enabled){
  atLagoon=enabled
  if(!enabled){stopBed(.6);return}
  if(bed||!audible())return
  start()
  if(!ctx)return
  buffers??=waterfront(ctx)
  const mix=ctx.createGain(),now=ctx.currentTime
  mix.gain.setValueAtTime(0,now)
  mix.gain.linearRampToValueAtTime(1,now+1.2)
  mix.connect(bus)
  const sources=buffers.map(buffer=>{
   const source=ctx.createBufferSource()
   source.buffer=buffer;source.loop=true
   source.connect(mix)
   source.onended=()=>active.delete(source)
   active.add(source)
   source.start(now,elapsed%buffer.duration)
   return source
  })
  bed={sources,start:now,gain:mix.gain}
 }
 function silence(){
  lowered=false;nextLens=0
  stopBed(.025)
  if(!ctx||!active.size)return
  // Fade the old take, including the notes scheduled after a quick replay.
  const end=ctx.currentTime+.025
  bus.gain.setValueAtTime(bus.gain.value,ctx.currentTime)
  bus.gain.linearRampToValueAtTime(0,end)
  for(const source of active)source.stop(end)
  active.clear()
  newBus()
 }
 function reset(){
  atLagoon=false
  silence();elapsed=0
 }
 function tone(hz,duration=.8,delay=0,volume=.24,glide=1,attack=.012){
  if(!audible()||!ctx)return
  const t=ctx.currentTime+delay
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(hz*glide,t+duration)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(bus);schedule(o,t,duration)
 }
 function chord(notes,rate=.085,duration=1.4){
  notes.forEach((n,i)=>{tone(n,duration,i*rate);tone(n*2.003,duration*.66,i*rate,.048)})
 }
 function click(){
  if(!audible()||!ctx)return
  for(const d of [0,.068]){
   const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.062),ctx.sampleRate)
   const data=b.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(2*Math.random()-1)*.65*Math.exp(-i/data.length*5)
   const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=d?1050:2410
   const source=ctx.createBufferSource();source.buffer=b;source.connect(f).connect(bus)
   schedule(source,ctx.currentTime+d,b.duration)
  }
  tone(145,.09,0,.34,.52)
 }
 function grow(){
  // A hollow tap and a longer glass harmonic travel up each branch.
  ;[220,293.66,369.99,440,587.33,739.99].forEach((hz,i)=>{
   const delay=.1+i*.19+(i%2)*.06
   tone(hz,.26,delay,.14,.81,.005)
   tone(hz*2.002,1.45,delay,.075,1.004,.065)
  })
 }
 function align(){
  // The two notes converge on the same pitch as the catches meet.
  tone(206,.13,0,.34,.48,.004)
  tone(480,.09,.038,.18,.68,.003)
  tone(575,1.6,.042,.12,1.021,.035)
  tone(599,1.6,.042,.12,.98,.035)
  tone(880,1.8,.14,.08)
 }
 function ocean(){
  if(!audible()||!ctx)return
  // Offset the partials of a slow rising call, then let it recede.
  // The second harmonic carries the pitch on small speakers.
  for(const [ratio,level,delay] of [[1,.16,0],[2,.105,.03],[3.003,.036,.15]]){
   const t=ctx.currentTime+.65+delay
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.setValueAtTime(110*ratio,t)
   for(const [dt,hz] of [[.65,146.83],[1.3,151],[1.85,146.83],[2.8,110],[3.6,98]]){
    o.frequency.exponentialRampToValueAtTime(hz*ratio,t+dt)
   }
   g.gain.setValueAtTime(0,t)
   g.gain.linearRampToValueAtTime(level,t+.64)
   g.gain.linearRampToValueAtTime(level*.75,t+1.7)
   g.gain.exponentialRampToValueAtTime(.0001,t+3.6)
   o.connect(g).connect(bus);schedule(o,t,3.6)
  }
 }
 function veil(down){
  if(down===lowered)return
  lowered=down
  if(!audible()||!ctx||ctx.currentTime<nextLens)return
  nextLens=ctx.currentTime+.14
  tone(down?440:293.66,.42,0,.11,down?.667:1.5,.04)
  tone(down?220:440,.65,.065,.075,1,.06)
 }
 function bell(hz,delay=0){
  tone(hz,2.6,delay,.21,1,.006)
  tone(hz*1.004,1.96,delay+.007,.082,1,.013)
  tone(hz*2.72,.74,delay,.059,.998,.003)
  tone(hz*4.09,.34,delay,.031,.994,.003)
  tone(hz,2.1,delay+.23,.048,.999,.062)
 }
 function bud(index){
  bell([587.33,739.99,880][index]??587.33)
 }
 function blossom(){
  // A tiny catch releases, then the last three bells resolve up an octave.
  tone(312,.1,0,.18,.37,.003)
  tone(524,.08,.057,.17,.48,.003)
  tone(146.83,3.6,.16,.21,1,.42)
  ;[440,587.33,739.99,880,1174.66].forEach((hz,i)=>bell(hz,.13+i*.15))
 }
 function toggle(){
  on=!on
  button.setAttribute('aria-label',on?'Mute sound':'Unmute sound')
  if(!on){silence();return}
  start()
  if(atLagoon)lagoon(true)
  tone(740,.28)
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)silence()
  else if(atLagoon)lagoon(true)
 })
 button.onclick=toggle
 return {tone,chord,click,toggle,start,grow,align,ocean,veil,lagoon,bud,blossom,reset}
}
