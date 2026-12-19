// A duet is data, never code. The three possible endings are a little score
// an agent or a friend can conduct on any copy of Baylight.
const tones={'+':1,'=':0,'-':-1}
export const tree=[
 {rule:'+=-',action:'Call the calf',story:'A little whale swims up through the fog. The ferry follows its song.'},
 {rule:'-++',action:'Light the pier',story:'A golden scale slips under each door. Every house becomes a lantern.'},
 {rule:'=--',action:'Dive for stars',story:'A jellyfish lifts three lost stars out of the Bay. One still drips seawater.'}
]

export function isOpening(input){
 const text=input.trim()
 return text.length>=8&&/\p{L}/u.test(text)&&!/\b[A-Z]+\s*[-–]\s*\d|#gift=|\||^https?:/i.test(text)
}

export function parseReply(input,decode){
 if(input.length>1024)return null
 // Some chat clients include a lead-in or wrap the score in a code block.
 // Only accept a single, unambiguous block. Never discard malformed music.
 const blocks=[...input.matchAll(/^ *\x60{3}[^\r\n]*\r?\n([\s\S]*?)^ *\x60{3} *\r?$/gm)]
 if(blocks.length>1)return null
 const lines=(blocks[0]?.[1]??input).trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 const start=lines.findIndex(line=>/^(MOON|SUN|IRIS)-|#gift=/i.test(line))
 if(start<0||lines.slice(0,start).some(line=>line.includes('|')))return null
 lines.splice(0,start)
 const header=lines.shift().split('#gift=').at(-1)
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

// Links must supply the whole score. A bare code still works in the manual
// paste box, but a truncated link must never switch to the tree's music.
export function parseDuetTurn(text,decode){
 const lines=text.trim().split(/\r?\n/)
 let trail=''
 if(lines.length===5){
  const match=/^trail=([123]{1,5})$/.exec(lines.pop())
  if(!match)return null
  trail=match[1]
 }
 if(lines.length!==4||!/^(MOON|SUN|IRIS)-/i.test(lines[0]))return null
 const music=lines.join('\n')
 const parsed=parseReply(music,decode)
 if(parsed?.guess==null||parsed.paths===tree)return null
 return {gift:parsed.gift,music,trail}
}

export const keptTrail=history=>history.slice(-5).map(h=>h.tide+1).join('')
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
export function musicRequest(code){
 return 'Turn our moves into three tempting endings and predict which I’ll keep. Baylight renders the world and plays the music. Send only four plain lines for me to paste into Baylight.'+
  '\nLine 1 is '+code+' followed by ? and your prediction (1 whales, 2 goldfish, 3 jellyfish).'+
  '\nLines 2–4 in that order each need a different three-beat rule (+ higher, - lower, = same), action (24 characters max) and consequence (90 max). Use this format\n+=- | Wake the fog | A young whale unrolls the fog like a sail.'+
  '\nShort on context? Send line 1 alone. The tree will fill in the rest.'
}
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
  '\n'+moves[mode]+' Start with one short turn in San Francisco. End your first message with “Answer me here in chat. I’ll send the music for Baylight next.” Then wait for my answer.'+
  '\n\nIf World Never Ends is connected, use app_turn with app "baylight" and prompt "'+(mode===2?'swap':'duet')+'". Get the instructions without text first. After my answer, send the music through app_turn for '+code+
  (trail.length?' with a fifth line trail='+keptTrail(history):'')+'. Show me the playable duet without revealing your prediction.'+
  '\n\nIf app_turn is unavailable, send the music manually after my answer. '+musicRequest(code)
}
