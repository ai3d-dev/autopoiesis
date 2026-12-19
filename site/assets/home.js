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
const films=document.querySelectorAll('.demo video')
for(const film of films){
  film.addEventListener('play',()=>{
    for(const other of films)if(other!==film)other.pause()
  })
}
for(const link of document.querySelectorAll('.watch')){
  const film=document.querySelector(link.hash+' video')
  link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    film.play().catch(()=>{}) // Native controls remain available if playback needs another tap.
  })
}
window.addEventListener('hashchange',()=>{
  for(const film of films)if(!film.closest(':target'))film.pause()
})
