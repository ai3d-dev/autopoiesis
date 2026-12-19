// Synthesized in the browser. Every cue and its tail run on the audio clock.
export function makeSound(button){
 let ctx,bus,output,on=true,lowered=false,nextLens=0
 const active=new Set()
 function newBus(){
  bus=ctx.createGain()
  bus.gain.value=.38
  bus.connect(output)
 }
 function start(){
  if(!on||!window.AudioContext)return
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
 function reset(){
  lowered=false;nextLens=0
  if(!ctx||!active.size)return
  // Fade the old take, including the notes scheduled after a quick replay.
  const end=ctx.currentTime+.025
  bus.gain.setValueAtTime(bus.gain.value,ctx.currentTime)
  bus.gain.linearRampToValueAtTime(0,end)
  for(const source of active)source.stop(end)
  active.clear()
  newBus()
 }
 function tone(hz,duration=.8,delay=0,volume=.24,glide=1,attack=.012){
  if(!on||!ctx)return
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
  if(!on||!ctx)return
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
  if(!on||!ctx)return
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
  if(!on||!ctx||ctx.currentTime<nextLens)return
  nextLens=ctx.currentTime+.14
  tone(down?440:293.66,.42,0,.11,down?.667:1.5,.04)
  tone(down?220:440,.65,.065,.075,1,.06)
 }
 function toggle(){
  on=!on
  button.setAttribute('aria-label',on?'Mute sound':'Unmute sound')
  if(!on){reset();return}
  start()
  tone(740,.28)
 }
 button.onclick=toggle
 return {tone,chord,click,toggle,start,grow,align,ocean,veil,reset}
}
