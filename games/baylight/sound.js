// All audio is synthesized on demand. The shutter uses two short noise bursts.
export function makeSound(button){
 let ctx,bus,on=true
 function start(){
  if(!on||!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   bus=ctx.createGain();bus.gain.value=.38;bus.connect(ctx.destination)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function tone(hz,duration=.8,delay=0,volume=.24,glide=1){
  if(!on||!ctx)return
  const t=ctx.currentTime+delay
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(hz*glide,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(bus);o.start(t);o.stop(t+duration+.02)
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
   const source=ctx.createBufferSource();source.buffer=b;source.connect(f).connect(bus);source.start(ctx.currentTime+d)
  }
  tone(145,.09,0,.34,.52)
 }
 function toggle(){
  on=!on
  button.setAttribute('aria-label',on?'Mute sound':'Unmute sound')
  start()
  if(bus)bus.gain.value=on?.38:0
  if(on)tone(740,.28)
 }
 button.onclick=toggle
 return {tone,chord,click,toggle,start}
}
