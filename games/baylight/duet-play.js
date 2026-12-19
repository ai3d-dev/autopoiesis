import {answer,offspring,invitation,isOpening,keptTrail,musicRequest,parseReply,scoreText,tree} from './duet.js'
import {embedded,sendTurn} from './app-turn.js'
const $=id=>document.getElementById(id)
const choices=[...$('branches').children]
const shift={'+':'one higher','-':'one lower','=':'the same note'}
const notes=[587.33,739.99,880]
const title=['Whales','Goldfish','Jellyfish']

export function makeDuet({current,encode,decode,animals,enamels,openInfo,start,finish,cancel,ring,sound,focus}){
 let paths=null,history=[],count=0,outcome='',run=null,beat=0,source=''
 const tag=$('roundTag')
 const review=$('returnTurn')
 function reset(){
  paths=null;history=[];count=0;outcome='';source='';run=null
  tag.hidden=true
  review.hidden=true
  $('duet').classList.remove('linked')
  $('reply').value=''
  $('duetMode').selectedIndex=0
  $('callback').value=''
 }
 function label(){
  const code=encode(current())
  tag.hidden=!count
  if(count)tag.textContent='Duet '+count+'  ·  '+code
  $('playOn').textContent=paths?'Play on':'Play a duet'
  $('conduct').hidden=!paths
  $('conduct').textContent=history.at(-1)?.guess!=null?'Tell my partner':'New verse'
  const kept=history.at(-1)?.code===code
  review.hidden=!embedded||!kept
  return kept?outcome:''
 }
 // Only return choices from play, never the partner's free text or a draft
 // gift still being edited. The host shows this for review before sending.
 review.onclick=()=>{
  const last=history.at(-1)
  if(!embedded||!last||last.code!==encode(current()))return
  const prediction=last.guess==null?'':last.guess===last.tide?' You guessed correctly.':' You guessed '+title[last.guess].toLowerCase()+' instead.'
  sendTurn('I kept '+title[last.tide].toLowerCase()+'.'+prediction+(last.chorus?' All three tides sang together!':'')+
   '\nGift '+last.code+'\ntrail='+keptTrail(history))
 }
 function updatePrompt(){
  const gift=current()
  $('duetPrompt').value=invitation(encode(gift),animals[gift.tide].toLowerCase(),enamels[gift.pattern].toLowerCase(),history,$('duetMode').selectedIndex,$('callback').value)
  $('duetPrompt').setSelectionRange(0,0)
  $('duetPrompt').scrollTop=0
  $('copyDuet').textContent='Copy invitation'
 }
 $('duetMode').onchange=$('callback').oninput=updatePrompt
 const reply=$('reply')
 function checkTurn(){
  const opening=isOpening(reply.value)
  $('opening').hidden=!opening
  $('playReply').textContent=opening?'Clear for music':'Play music'
  $('replyError').textContent=''
  if(!opening)$('musicHelp').open=false
 }
 reply.oninput=checkTurn
 function invite(){
  const gift=current(),code=encode(gift)
  if(source!==code||$('duet').classList.contains('linked'))reply.value=''
  $('duet').classList.remove('linked')
  source=code
  $('duetLead').textContent='With World Never Ends connected, ask “Play a Baylight duet with me. My gift is '+code+'.” Or copy the invitation below.'
  reply.placeholder='Look for '+code+' followed by three lines of music.'
  $('reminder').value=musicRequest(code)
  $('copyReminder').textContent='Copy reminder'
  $('musicHelp').open=false
  checkTurn()
  $('callback').hidden=!count
  $('duetMode').options[1].disabled=!count
  updatePrompt()
  $('duetName').textContent=animals[gift.tide]+'  ·  '+code
  $('passSong').hidden=!paths
  $('passSong').open=false
  $('copySong').textContent='Copy duet'
  $('songText').value=paths?scoreText(code,paths):''
  openInfo('duet')
  $('duetPrompt').scrollTop=0
 }
 function fromApp(link){
  if(link){
   history=Array.from(link.trail,n=>({tide:Number(n)-1,first:Number(n)-1}))
   count=history.length
  }
  invite()
  reply.value=link?.music??''
  checkTurn()
  if(!link){
   $('replyError').textContent='This duet link is incomplete. Paste all four music lines or ask your partner for a new link.'
   return
  }
  $('duet').classList.add('linked')
  $('duetLead').textContent='Your partner has predicted your ending. Listen to the gift, then answer the three lanterns. Which ending will you keep?'
 }
 function begin(gift,score,guess=null){
  $('info').close()
  const rule=score[gift.notes[2]].rule
  run={gift,score,guess,rule,solved:answer(gift.notes,rule)}
  beat=0
  tag.hidden=false
  tag.textContent='Duet '+(count+1)+'  ·  '+encode(gift)
  $('rule').textContent=''
  start('call','Listen to the gift','Watch the three lanterns. Each pearl is one note.')
  sound.start()
  focus()
 }
 $('playReply').onclick=()=>{
  if(!$('opening').hidden){
   reply.value=''
   checkTurn()
   reply.focus()
   return
  }
  const parsed=parseReply(reply.value,decode)
  if(!parsed){
   $('replyError').textContent=reply.value.trim()?
    'Check the gift code and all three music lines. If your partner missed one, use the reminder below.':
    'Answer your partner in chat first. Then paste the lines starting with '+source+'.'
   reply.focus()
   return
  }
  begin(parsed.gift,parsed.paths,parsed.guess)
 }
 $('treeReply').onclick=()=>begin(current(),tree)
 $('playOn').onclick=()=>paths?begin(current(),paths):invite()
 $('conduct').onclick=$('playHere').onclick=invite

 function showBeat(){
  const {gift,rule}=run
  const values=gift.notes.map(n=>String(n+1))
  for(const [field,items] of [[$('score'),values],[$('rule'),[...rule]]]){
   field.replaceChildren(...items.map((item,i)=>{
    const span=document.createElement('span')
    span.textContent=item
    span.className=i===beat?'now':i<beat?'done':''
    return span
   }))
  }
  const n=values[beat],op=rule[beat]
  $('goal').textContent='Play '+shift[op]
  $('guide').textContent='Beat '+(beat+1)+' of 3 · From '+n+(op==='+'?' go up. After 3 comes 1.':op==='-'?' go down. Before 1 comes 3.':', ring '+n+' again.')
 }
 function repeat(){
  beat=0
  $('rule').textContent=''
  start('call','Hear the gift again','Then answer each note with the rule below it.')
  focus()
 }
 function preview(i){
  const {gift,score,solved}=run
  const next=offspring(gift,solved,i)
  run.first??=i
  run.next=next
  run.voices=[...history.slice(-2).map(h=>h.tide),i]
  const distinct=new Set(run.voices).size
  choices.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)))
  tag.textContent=distinct===3?'All three tides sing together':[...new Set(run.voices)].map(n=>title[n]).join('  ·  ')+'  /  '+distinct+' of 3'
  const tune=next.notes.map(n=>n+1).join(' · ')
  start('reward',score[i].story,'Try another ending or keep '+tune+' for the next round.')
  // The older gifts echo below the new melody. Let all three tides resolve together.
  run.voices.forEach((n,k)=>sound.tone(notes[n]/2,1.25,.18*k,.12))
  sound.chord(next.notes.map(n=>notes[n]),.22,1.35)
  if(distinct===3)sound.chord([146.83,220,293.66,369.99,440,587.33],.14,2.5)
  $('view').focus({preventScroll:true})
 }
 function keep(){
  if(!run?.next)return
  const {score,next,voices,first,guess}=run
  paths=score
  outcome=guess==null?score[next.tide].story:
   guess===next.tide?'Your partner guessed it! You both chose “'+score[guess].action+'”.':
   'You surprised your partner. They picked “'+score[guess].action+'”. You kept “'+score[next.tide].action+'”.'
  count++
  $('callback').value=''
  history=[...history,{code:encode(next),tide:next.tide,first,guess,chorus:new Set(voices).size===3}].slice(-5)
  run=null
  finish(next)
 }
 $('keepSong').onclick=keep
 function play(i,time,lights,phase){
  if(!run||i<0||i>2||!['answer','compose','reward'].includes(phase))return
  sound.start()
  if(phase!=='answer'){preview(i);return}
  ring(i)
  const correct=run.solved[beat]
  if(i!==correct){
   $('goal').textContent='Listen to the ripple'
   $('guide').textContent='Try lantern '+(correct+1)+'. Your earlier notes are safe.'
   sound.tone(174,.24,.05,.09)
   return
  }
  lights.note(i,time,beat===2)
  if(++beat<3){showBeat();return}
  start('compose','Choose the last note','Ring a lantern to see its future. Bring all three tides together in three turns.')
  choices.forEach((button,n)=>{
   button.textContent=(n+1)+' · '+run.score[n].action
   button.removeAttribute('aria-pressed')
  })
  focus()
 }
 function tick(phase,age,lights){
  if(phase!=='call')return
  if(beat===0){lights.reset();$('score').textContent='·  ·  ·'}
  if(beat<3&&age>.25+.62*beat){
   ring(run.gift.notes[beat++])
   $('score').textContent=run.gift.notes.map((n,i)=>i<beat?String(n+1):'·').join('  ')
  }
  if(age>2.23){
   beat=0
   start('answer','','')
   showBeat()
  }
 }
 function stop(){run=null;cancel()}
 return {reset,label,repeat,play,tick,stop,invite,fromApp,keep,choices,get active(){return !!run},get voices(){return run?.voices}}
}
