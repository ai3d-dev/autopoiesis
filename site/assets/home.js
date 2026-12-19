const button=document.querySelector('#copy')
const prompt=document.querySelector('#prompt')
const status=document.querySelector('#message')
button?.addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText(prompt.value)
    status.textContent='Copied. Paste the starter prompt into your AI chat.'
  } catch {
    prompt.focus()
    prompt.select()
    status.textContent='The starter prompt is selected. Copy it to your AI chat.'
  }
})
prompt?.addEventListener('input',()=>{status.textContent=''})

// Copying the link or opening it in another tab should always reach the
// film's public page. Keep the original inline player on a normal click.
const plainClick=event=>!event.defaultPrevented&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey
const films=document.querySelectorAll('.demo video')
for(const film of films){
  film.addEventListener('play',()=>{
    for(const other of films)if(other!==film)other.pause()
  })
}
for(const link of document.querySelectorAll('.watch')){
  const section=document.getElementById(link.dataset.section)
  const film=section.querySelector('video')
  link.addEventListener('click',event=>{
    if(!plainClick(event))return
    event.preventDefault()
    location.hash=section.id
    film.play().catch(()=>{}) // Native controls remain available if playback needs another tap.
  })
}
for(const link of document.querySelectorAll('.film-link')){
  if(!navigator.clipboard?.writeText)continue
  const label=link.querySelector('span')
  const reset=()=>{label.textContent='Copy film link'}
  let timer
  reset()
  async function copyLink(event){
    if(!plainClick(event))return
    event.preventDefault()
    clearTimeout(timer)
    try{
      await navigator.clipboard.writeText(link.href)
      label.textContent='Link copied'
      timer=setTimeout(reset,2200)
    }catch{
      link.removeEventListener('click',copyLink)
      label.textContent='Open film link'
    }
  }
  link.addEventListener('click',copyLink)
}
window.addEventListener('hashchange',()=>{
  for(const film of films)if(!film.closest(':target'))film.pause()
})
