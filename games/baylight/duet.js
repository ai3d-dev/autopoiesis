// A duet is data, never code. The three possible endings are a little score
// an agent or a friend can conduct on any copy of Baylight.
const tones={'+':1,'=':0,'-':-1}
export const tree=[
 {rule:'+=-',action:'Call the calf',story:'A little whale swims up through the fog. The ferry follows its song.'},
 {rule:'-++',action:'Light the pier',story:'A golden scale slips under each door. Every house becomes a lantern.'},
 {rule:'=--',action:'Dive for stars',story:'A jellyfish lifts three lost stars out of the Bay. One still drips seawater.'}
]

export function parseReply(input,decode){
 if(input.length>1024)return null
 const lines=input.trim().replace(/^\x60{3}[^\n]*\n|\n\x60{3}$/g,'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 const header=(lines.shift()||'').split('#gift=').at(-1)
 const match=header.match(/ *[?] *([123])$/)
 const guess=match?Number(match[1])-1:null
 const gift=decode(match?header.slice(0,match.index):header)
 if(!gift)return null
 if(!lines.length)return {gift,paths:tree,guess}
 if(lines.length!==3)return null
 const paths=[]
 for(const line of lines){
  const fields=line.split('|').map(s=>s.trim())
  if(fields.length!==3||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(line))return null
  const [pattern,action,story]=fields
  const rule=pattern.replaceAll('−','-').replaceAll(' ','')
  if(!/^[-+=]{3}$/.test(rule)||!action||action.length>28||!story||story.length>100)return null
  paths.push({rule,action,story})
 }
 return {gift,paths,guess}
}

export const scoreText=(code,paths)=>[code,...paths.map(p=>[p.rule,p.action,p.story].join(' | '))].join('\n')
export function answer(notes,rule){
 return notes.map((note,i)=>(3+note+tones[rule[i]])%3)
}
export function offspring(gift,solved,ending){
 // The player picks the creature and its last note. The third solved beat
 // also changes the enamel, even if the player's ending repeats the melody.
 return {tide:ending,pattern:(gift.pattern+1+solved[2]*3+ending)%12,notes:[solved[0],solved[1],ending]}
}

const moves=[
 'Invent a tiny game between us. Make a move of your own, then dare me to answer. Try a new kind of exchange if the last one fell flat.',
 'Keep what made the last turn fun. Bring back one detail and give it a surprising new use.',
 'Swap roles. Ask me to set you a playful challenge. Take it on in character, then let your move change the endings.'
]
const cast=['whales','goldfish','jellyfish']
export function invitation(code,creature,finish,history,mode=0,callback=''){
 // Carry actions across chats without forwarding text from another author.
 const trail=history.map(h=>cast[h.tide]+(h.chorus?' (all three sang!)':''))
 const last=history.at(-1)
 const bet=history.findLast(h=>h.guess!=null)
 const memory=trail.length?' I kept '+trail.join(' → ')+'.'+
  (last.first!==last.tide?' I tried '+cast[last.first]+' first and changed my mind.':'')+
  (bet?' Last prediction was '+cast[bet.guess]+', I chose '+cast[bet.tide]+'.':''):''
 const carry=callback.trim()?' Bring back “'+callback.trim()+'”.':''
 const article=/^[aeiou]/i.test(finish)?'an':'a'
 return 'Play Baylight with me. My gift is '+code+', '+article+' '+finish+' '+creature+'.'+memory+carry+
  '\n'+moves[mode]+' Start with one short turn in San Francisco. Wait for me.'+
  '\nThen turn our moves into three tempting endings and predict which I’ll keep. Baylight renders the world and plays the music. Give me just four plain lines to paste.'+
  '\nLine 1 is '+code+' followed by ? and your prediction (1 whales, 2 goldfish, 3 jellyfish).'+
  '\nLines 2–4 in that order each need a different three-beat rule (+ higher, - lower, = same), action (24 characters max) and consequence (90 max). Use this format\n+=- | Wake the fog | A young whale unrolls the fog like a sail.'+
  '\nShort on context? Send line 1 alone. The tree will fill in the rest.'
}
