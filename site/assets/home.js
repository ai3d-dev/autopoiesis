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
