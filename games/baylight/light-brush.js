import {Plane,Raycaster,Vector2,Vector3} from 'three'
import {inkZ,makeInk,trailPoints} from './light-ink.js'
import {simplify} from './light-score.js'

// The drawing plane hangs in front of the tower. A line stays in city
// coordinates when the player rotates the phone or hands it to a partner.
const clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
function distanceToStroke([x,y],points){
 let best=Infinity
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],dx=points[i][0]-a,dy=points[i][1]-b
  const f=clip(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1)
  best=Math.min(best,Math.hypot(x-a-dx*f,y-b-dy*f))
 }
 return best
}
function nextLines(lines,stroke){
 const next=lines.slice()
 if(next.length>=4){
  // Keep the other hand visible even after several attempts at an answer.
  const lastPartner=next[0].who==='partner'&&!next.slice(1).some(l=>l.who==='partner')
  next.splice(lastPartner?1:0,1)
 }
 return next.concat(stroke)
}
export function makeBrush(scene,camera,u,sound,reduce,done){
 const ink=makeInk(scene),ray=new Raycaster(),mouse=new Vector2(),hit=new Vector3()
 const plane=new Plane(new Vector3(0,0,1),-inkZ)
 const pulse=u.artPulse.value
 let art,trails=[],points=null,near=false,knots=0,clock=0,lastNote=0
 function paint(value){
  art=value
  trails=art.lines.filter(l=>l.who==='partner').map(l=>trailPoints(l.points))
  points=null
  ink.set(art.lines,art.colors)
 }
 function point(event){
  mouse.set(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2)
  ray.setFromCamera(mouse,camera)
  ray.ray.intersectPlane(plane,hit)
  return [clip(hit.x,-98,98),clip(hit.y,0,76)]
 }
 const note=y=>[293.66,369.99,440,493.88,587.33,739.99,880,987.77,1174.66][clip(Math.floor(y/8),0,8)]
 function sample(p){
  const [x,y]=p
  const d=Math.min(...trails.map(line=>distanceToStroke(p,line)))
  if(!near&&d<1.35){
   near=true
   knots++
   pulse.set(x,y,0)
   sound.chord([note(y),note(y)*1.5,note(y)*2],.065,.96)
   lastNote=clock
  }else if(d>3.1)near=false
 }
 function move(event){
  if(!points)return
  const p=point(event),[x,y]=p,prior=points.at(-1)
  const dist=prior?Math.hypot(x-prior[0],y-prior[1]):0
  if(prior&&dist<.38)return
  if(prior){
   for(let i=1;i<dist;i++)sample([prior[0]+(x-prior[0])*i/dist,prior[1]+(y-prior[1])*i/dist])
  }
  sample(p)
  if(clock-lastNote>.14&&(!prior||note(y)!==note(prior[1])||clock-lastNote>.32)){
   sound.tone(note(y),.35,0,.058,1.012)
   lastNote=clock
  }
  if(points.length>=160)points=simplify(points,24)
  points.push(p)
  u.artTouch.value.set(mouse.x,(1+mouse.y)*.5,0)
  ink.set(nextLines(art.lines,{who:'player',points,active:true}),art.colors)
 }
 function begin(e){
  near=false;knots=0;lastNote=-1
  points=[]
  move(e)
 }
 function end(cancel=false){
  if(!points)return
  const stroke=simplify(points)
  points=null
  if(cancel||stroke.length<2){
   ink.set(art.lines,art.colors)
   return
  }
  const lines=nextLines(art.lines,{who:'player',points:stroke})
  done({...art,lines},knots)
 }
 return {begin,move,end,paint,
  update(t,dt,paused){
   clock+=dt
   if(!paused)pulse.z+=dt
   else pulse.z=4
   ink.update(t,reduce.matches&&paused)
  },
  clear(){points=null;ink.clear();pulse.z=4}
 }
}
