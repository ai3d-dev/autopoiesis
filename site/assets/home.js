const button=document.querySelector('#copy')
const prompt=document.querySelector('#prompt')
const status=document.querySelector('#message')
button.addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText(prompt.value)
    status.textContent='Copied. Paste the starter prompt into your AI chat.'
  } catch {
    prompt.focus()
    prompt.select()
    status.textContent='The starter prompt is selected. Copy it to your AI chat.'
  }
})
prompt.addEventListener('input',()=>{status.textContent=''})

// Keep the ordinary fragment link usable without scripts or in a new tab.
// Only a direct invitation to watch should start playback with sound.
const demo=document.querySelector('#demo video')
document.querySelector('.watch').addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  demo.play().catch(()=>{}) // Native controls remain available if playback needs another tap.
})
window.addEventListener('hashchange',()=>{
  if(location.hash!=='#demo')demo.pause()
})
