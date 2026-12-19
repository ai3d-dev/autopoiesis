// The server only carries UTF-8. Each game owns the meaning of its turns.
export function readTurn(hash){
 const match=/^#prompt=(duet|swap|projection)(?:&|$)/.exec(hash)
 if(!match)return null
 const prompt=match[1],invalid={prompt,text:''}
 const data=hash.slice(('#prompt='+prompt+'&turn=').length)
 if(hash!=='#prompt='+prompt+'&turn='+data||!/^[\w-]{1,2134}$/.test(data))return invalid
 try{
  const bytes=atob(data.replaceAll('-','+').replaceAll('_','/'))
  if(bytes.length>1600||encode(bytes)!==data)return invalid
  const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bytes,c=>c.charCodeAt(0)))
  if(/[\p{Cc}\p{Bidi_Control}]/u.test(text.replace(/\r?\n/g,'')))return invalid
  return {prompt,text}
 }catch{return invalid}
}
function encode(bytes){
 return btoa(bytes).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function turnLink(prompt,text){
 return 'https://autopoiesis.worldneverends.com/frames/baylight.html#prompt='+prompt+
  '&turn='+encode(String.fromCharCode(...new TextEncoder().encode(text)))
}
export const turn=readTurn(globalThis.location?.hash??'')
export const embedded=globalThis.location?.pathname==='/embed/baylight.html'&&window.parent!==window
export function sendTurn(text){
 // Both the game and widget may have opaque origins. Only share the
 // selected result on a click. The widget checks the sending frame.
 if(embedded)window.parent.postMessage({type:'wne:app-output',text},'*')
}
