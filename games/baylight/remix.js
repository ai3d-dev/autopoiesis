// Keep each handoff self-contained. Picking a later step never changes the gift.
const steps=[
 ['Discover','START','Choose a real landmark whose shape could hold a clue.'],
 ['Enter','steps/enter','Open the real 3D scene. Prove a gesture can hit the landmark and miss it.'],
 ['Play','steps/play','Build one playable encounter. Test a miss, a win and a restart.'],
 ['Surprise','steps/surprise','Make the solution depend on perspective, light or depth. Show a near miss.'],
 ['Transform','steps/transform','Let the gesture change a living ecosystem. Compare the same view before and after.'],
 ['Refine','steps/refine','Play through with touch, keyboard and mouse. Improve one weak spot and retest.'],
 ['Summit','steps/summit','Prepare a separate offline game with credits, source, cover, game.json and AGENTS.md. Verify it against https://github.com/ai3d-dev/autopoiesis.']
]

export function makeRemix(select,field,copy){
 let seed=''
 for(const [i,[name]] of steps.entries())select.add(new Option((i+1)+' of '+steps.length+' · '+name,name))
 function render(){
  const [name,path,task]=steps[select.selectedIndex]
  const start=select.selectedIndex===0?'Make a new 3D game in a different San Francisco neighborhood.':'Resume the San Francisco game at '+name+'.'
  field.value=start+' '+task+' Begin with '+seed+'.\n\n'+
   'Use World Never Ends for the visuals. Reuse any of Yosun Chang’s published worlds with credit. Read '+path+'.md in the starter or https://autopoiesis.worldneverends.com/create/'+path+'.md\n\n'+
   'Resume from NEXT.md if present. Continue one verified step at a time. Save the next step in NEXT.md. Leave a new gift and an offline game with AGENTS.md when ready. Show me the files and wait for my approval before any public push, PR or publication.'
  field.setSelectionRange(0,0)
  field.scrollTop=0
  copy.textContent='Copy game prompt'
 }
 select.onchange=render
 return idea=>{
  if(idea!==seed)select.selectedIndex=0
  seed=idea
  render()
 }
}
