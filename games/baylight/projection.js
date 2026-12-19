// A small score for a fixed light instrument. No user source enters GLSL.
export const effects=['rings','plasma','ribbons','stars','spiral']
export const opening='title The tide stole the sunset\npalette #2563ff #2af7db #ff487d\nspeed 0.86\nspiral 5 0\nribbons 9 60\nstars 14 180'
export function parseArt(text){
 if(typeof text!=='string'||text.length>512||/[\p{Cc}\p{Bidi_Control}]/u.test(text.replace(/\r?\n/g,'')))return null
 const lines=text.trim().split(/\r?\n/).map(line=>line.trim())
 if(lines.length<4||lines.length>6)return null
 const title=lines[0].match(/^title +(.{1,42})$/u)?.[1].trim()
 const colors=lines[1].match(/^palette( +#[\da-fA-F]{6}){3}$/)?.[0].split(/ +/).slice(1)
 const speed=Number(lines[2].match(/^speed +(\d*\.?\d+)$/)?.[1])
 if(!title||!colors||!(speed>=.1&&speed<=2))return null
 const layers=[]
 for(const line of lines.slice(3)){
  const match=/^([a-z]+) +(\d{1,2}) +(\d{1,3}(?:\.\d+)?)$/.exec(line)
  if(!match||!effects.includes(match[1]))return null
  const count=Number(match[2]),phase=Number(match[3])
  if(count<2||count>16||phase>360)return null
  layers.push([match[1],count,phase])
 }
 return {title,colors,speed,layers}
}
export function scoreArt({title,colors,speed,layers}){
 return ['title '+title,'palette '+colors.join(' '),'speed '+speed,...layers.map(l=>l.join(' '))].join('\n')
}
// The three notes choose the three patterns. The creature chooses the ink.
export function fromGift(code){
 const art=parseArt(opening)
 if(!code)return art
 const [name,enamel,tune]=code.split('-')
 const i=['MOON','SUN','IRIS'].indexOf(name)
 art.title=['Whale song in glass','A school of suns','Jellies at midnight'][i]
 art.colors=[['#063aff','#17fff1','#fff7db'],['#fe335a','#ff9532','#fff594'],['#632aff','#ff31bc','#7ffbff']][i]
 art.layers=Array.from(tune,(n,j)=>[effects[(+n-1+2*j+i)%5],+n*3+j+2,(+enamel*30+j*100)%360])
 return art
}
const colorCues=[
 [/\b(sun(set|rise)?|gold|amber|heat|warm|fire|red|hot)\b/,['#e11c55','#ff812e','#ffed83']],
 [/\b(ice|cold|blue|sea|ocean|rain|wave|water|fog)\b/,['#2739e9','#05bbfb','#afffff']],
 [/\b(green|forest|leaves|garden|kelp|grass)\b/,['#00806c','#52ff97','#edff74']],
 [/\b(pink|violet|purple|dream|bloom|flower)\b/,['#6724e7','#fe47b7','#ffcbeb']]
]
const shapes=[/\b(rings?|rain|echo|bells?)\b/,/\b(plasma|fog|fire|lava)\b/,/\b(ribbons?|wind|waves?|silk)\b/,/\b(stars?|snow|sparkles?)\b/,/\b(spiral|swirl|vortex|spin)\b/]
export function riff(base,input){
 const word=input.trim().toLowerCase()
 if(!word)return base
 let seed=7
 for(const c of word)seed=(Math.imul(seed,31)+c.codePointAt(0))>>>0
 const cue=colorCues.find(([re])=>re.test(word))
 const offset=1+seed%2
 const colors=cue?.[1]??base.colors.map((_,i)=>base.colors[(i+offset)%3])
 const shape=shapes.findIndex(re=>re.test(word))
 const tempo=/\b(slow(er)?|quiet|sleep|still|soft)\b/.test(word)?.54:
  /\b(fast(er)?|rush|race|wild|dance)\b/.test(word)?1.65:.8+(seed%60)/100
 const speed=Math.max(.1,Math.min(2,Math.round(base.speed*tempo*100)/100))
 const layers=base.layers.map(([fx,n,p],i)=>{
  const bits=seed>>>(i*6)
  return [i===0&&shape!==-1?effects[shape]:fx,2+(n-2+bits%5)%15,Math.round(p+35+bits%290)%360]
 })
 return {...base,colors,speed,layers}
}

// A score can start a duet on another copy of Baylight. Each layer
// contributes a beat. Repeat the pattern for a one- or two-layer work.
export function lightGift({layers,colors,speed}){
 const rgb=colors[0].slice(1).match(/../g).map(channel=>parseInt(channel,16))
 const tide=[1,0,2][rgb.indexOf(Math.max(...rgb))]
 const notes=Array.from({length:3},(_,i)=>{
  const [effect,count,phase]=layers[i%layers.length]
  return (effects.indexOf(effect)+count+Math.floor(phase/30))%3
 })
 const pattern=(Math.round(speed*10)+rgb[0]+rgb[1]+rgb[2])%12
 return {tide,pattern,notes}
}
