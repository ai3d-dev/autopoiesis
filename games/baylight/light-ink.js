import * as T from 'three'

// The pointer and the spine of the brush live on the same plane in front
// of the clock. The sparks are free to travel around it in three dimensions.
export const inkZ=20
const steps=448,particles=112
const shared=`
 uniform float time,span,partner;
 uniform vec3 accent;
 uniform vec4 head;
 vec3 flame(){return mix(vec3(1.,.265,.014),vec3(.007,.86,.77),partner);}
 vec3 pearl(){return mix(vec3(2.1,1.47,.69),vec3(.66,1.91,1.78),partner);}
`

const silkVertex=shared+`
 attribute vec3 brush;
 varying vec3 ink;
 void main(){
  // The cut of the nib stays fixed as the hand changes direction.
  float pressure=.60+.50*abs(dot(brush.xy,vec2(.78,.626)));
  ink=vec3(position.z,brush.z,pressure);
  vec3 point=vec3(position.xy+brush.xy*brush.z,0.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
 }`
const silkFragment=shared+`
 varying vec3 ink;
 float line(float d,float w,float pixel){
  float filtered=max(w,.52*pixel);
  return (w/filtered)*exp2(-d*d/(filtered*filtered));
 }
 void main(){
  float s=ink.x,d=ink.y;
  float pixel=clamp(fwidth(d),.015,.8);
  float end=min(s,span-s);
  float taper=smoothstep(0.,min(6.,.28*span),end);
  float width=ink.z*(.30+.087*sin(s*.27)+.046*sin(s*.52))*(.12+.88*taper);
  float tail=head.z-s;
  float rush=head.w*exp2(-abs(tail)*mix(1.6,.13,step(0.,tail)));
  float r=abs(d);
  float halo=.32*exp2(-r*1.65)+.075*exp2(-r*r*.28);
  float body=line(d,width,pixel);
  float core=line(d+.16*width,width*.47,pixel);
  // A fine second strand crosses the illuminated spine, like a hair on a
  // wet brush. Its own winding follows distance along the line, not time.
  float braid=sin(.39*s-.76*time)+.28*sin(.81*s-.42*time);
  float hair=line(d-taper*braid*(.54+width),.065,pixel)*taper;
  float gleam=.5+.5*cos(.19*s-.63*time+partner*2.);
  vec3 dye=mix(flame(),accent,.26+.32*gleam);
  vec3 color=halo*dye*(.24+.76*taper)+.87*body*flame()+.81*core*pearl();
  color+=hair*mix(accent,pearl(),.42)*(.46+.45*gleam);
  color+=rush*(dye*(.42*halo+line(d,.65,pixel))+.78*core*pearl());
  gl_FragColor=vec4(color,1.);
 }`

const sparkVertex=shared+`
 attribute vec3 brush;
 varying vec2 uvLight;
 varying vec3 radiance;
 void main(){
  float id=brush.z;
  vec3 p=vec3(position.xy,.12);
  vec2 size;
  if(id<0.){
   p.xy=head.xy;
   size=vec2(3.45,2.8);
   radiance=head.w*pearl()*1.65;
  }else{
   float seed=fract(id*.618034+.17);
   float phase=6.283185*seed+time*(.63+seed);
   float orbit=.52+1.69*fract(.73*id);
   p.xy+=vec2(-brush.y,brush.x)*orbit*cos(phase);
   p.z+=orbit*sin(phase);
   float glow=.63+.37*sin(1.34*phase);
   size=vec2(.48+.52*seed);
   if(mod(id,9.)<.5){
    // A little bead pulls away under gravity, then dissolves.
    float age=fract(.18*time+seed);
    p.y-=age*age*5.6;
    size*=vec2(.56,1.06+age);
    glow*=sin(3.141593*age);
   }else if(mod(id,6.)<.5){
    size*=vec2(2.9,2.3);
    p.xy=mix(p.xy,position.xy,.92);
   }
   float passing=head.w*exp2(-abs(head.z-position.z)*.24);
   radiance=mix(accent,pearl(),.5+.46*seed)*(glow+.81*passing);
  }
  uvLight=uv;
  p.xy+=size*uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const sparkFragment=`
 varying vec2 uvLight;
 varying vec3 radiance;
 void main(){
  vec2 d=abs(uvLight);
  float r=dot(d,d);
  float halo=.14*exp2(-6.*r);
  float star=exp2(-44.*d.x*d.y-5.*r);
  float center=exp2(-81.*r);
  gl_FragColor=vec4(radiance*(halo+.56*star+center),1.);
 }`

// Four vertices per section. The two inner rails keep the bright core
// continuous even where the broad outer halo folds around a sharp turn.
function sheet(root,uniforms,sparks){
 const rows=sparks?particles+1:steps+1
 const geometry=new T.BufferGeometry(),indices=[]
 const position=new T.BufferAttribute(new Float32Array(rows*12),3).setUsage(T.DynamicDrawUsage)
 const brush=new T.BufferAttribute(new Float32Array(rows*12),3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',position)
 geometry.setAttribute('brush',brush)
 const uv=new T.BufferAttribute(new Float32Array(rows*8),2)
 for(let i=0;i<rows;i++){
  const a=i*4
  if(sparks){
   for(let j=0;j<4;j++)uv.setXY(a+j,j%2?1:-1,j<2?-1:1)
   indices.push(a,a+1,a+2,a+2,a+1,a+3)
  }else if(i){
   for(let j=a;j<a+3;j++)indices.push(j-4,j-3,j,j,j-3,j+1)
  }
 }
 if(sparks)geometry.setAttribute('uv',uv)
 geometry.setIndex(indices)
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:sparks?sparkVertex:silkVertex,fragmentShader:sparks?sparkFragment:silkFragment
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false
 mesh.renderOrder=sparks?32:31
 root.add(mesh)
 return {position,brush,draw(rows){
  geometry.setDrawRange(0,sparks?6*rows:18*(rows-1))
  position.needsUpdate=brush.needsUpdate=true
 }}
}

function makeTrail(){
 const curve=new T.CatmullRomCurve3()
 const points=curve.points,track=Array.from({length:steps+1},()=>new T.Vector3())
 const distances=new Float32Array(steps+1)

 function sample(input){
  // Ignore stationary pointer events. Keep a bounded set of knots even
  // during a long drag, and always include the current pen position.
  const count=Math.min(input.length,steps/2+1)
  let length=0,used=0
  for(let i=0;i<count;i++){
   const [x,y]=input[Math.round(i*(input.length-1)/Math.max(1,count-1))]
   const last=points[used-1]
   if(last){
    const d=Math.hypot(x-last.x,y-last.y)
    if(d<.015)continue
    length+=d
   }
   const knot=points[used++]??=new T.Vector3()
   knot.set(x,y,0)
  }
  points.length=used
  let total=0
  track[0].copy(points[0])
  const density=Math.min(1.65,(steps-used+1)/Math.max(length,.01))
  for(let i=1;i<used;i++){
   const n=Math.ceil(points[i].distanceTo(points[i-1])*density)
   for(let j=1;j<=n;j++){
    const p=curve.getPoint((i-1+j/n)/(used-1),track[++total])
    distances[total]=distances[total-1]+p.distanceTo(track[total-1])
   }
  }
  return total
 }
 return {sample,track,distances}
}

// The other player's line sounds exactly where its luminous spine lies.
let contact
export function trailPoints(points){
 if(!points.length)return []
 contact??=makeTrail()
 const total=contact.sample(points)
 return contact.track.slice(0,total+1).map(p=>[p.x,p.y])
}

const rails=[-3.7,-.82,.82,3.7]
function stroke(scene,index){
 const root=new T.Group()
 root.name='Light painting · stroke '+(index+1)
 root.position.z=inkZ
 root.visible=false
 scene.add(root)
 const head=new T.Vector4(),accent=new T.Color()
 const u={time:{value:0},span:{value:0},partner:{value:0},head:{value:head},accent:{value:accent}}
 const ribbon=sheet(root,u,false),sparks=sheet(root,u,true)
 const {sample,track,distances}=makeTrail()
 let total=0,active=false
 function trace(input){
  total=sample(input)
  u.span.value=distances[total]
  let dust=0
  const spacing=Math.max(1.55,u.span.value/particles)
  for(let i=0;i<=total;i++){
   const a=track[Math.max(0,i-1)],b=track[Math.min(i+1,total)]
   const dx=b.x-a.x,dy=b.y-a.y,mag=Math.hypot(dx,dy)||1
   const p=track[i],s=distances[i]
   const bead=s>=(dust+.41)*spacing&&dust<particles
   for(let k=0;k<4;k++){
    ribbon.position.setXYZ(4*i+k,p.x,p.y,s)
    ribbon.brush.setXYZ(4*i+k,-dy/mag,dx/mag,rails[k])
    if(bead){
     const slot=4*(dust+1)+k
     sparks.position.setXYZ(slot,p.x,p.y,s)
     sparks.brush.setXYZ(slot,dx/mag,dy/mag,dust)
    }
   }
   if(bead)dust++
  }
  for(let k=0;k<4;k++)sparks.brush.setXYZ(k,0,0,-1)
  ribbon.draw(total+1)
  sparks.draw(dust+1)
 }
 function update(t,reduce){
  if(!root.visible)return
  u.time.value=reduce?0:t
  const length=u.span.value
  if(active||reduce||total===0){
   const p=track[total]
   head.set(p.x,p.y,length,active||total===0?1:.42)
   return
  }
  // Arc length keeps the comet's speed independent of pointer sampling.
  const phase=(t/(2.7+length*.019)+index*.277)%1
  const s=phase*length
  let i=1
  while(i<total&&distances[i]<s)i++
  const k=(s-distances[i-1])/Math.max(.0001,distances[i]-distances[i-1])
  const a=track[i-1],b=track[i]
  head.set(a.x+k*(b.x-a.x),a.y+k*(b.y-a.y),s,Math.min(1,phase*14,(1-phase)*9))
 }
 function set(line,colors){
  root.visible=!!line?.points.length
  if(!root.visible)return
  active=!!line.active
  const partner=line.who==='partner'
  u.partner.value=partner?1:0
  accent.set(colors[(index+Number(partner))%3])
  accent.lerp(partner?ice:gold,.38)
  trace(line.points)
 }
 return {set,update}
}

const ice=new T.Color(.014,.92,1),gold=new T.Color(1,.38,.03)
export function makeInk(scene){
 const strokes=[]
 let time=0,reduced=false
 function set(lines,colors){
  while(strokes.length<Math.min(4,lines.length))strokes.push(stroke(scene,strokes.length))
  for(let i=0;i<strokes.length;i++){
   strokes[i].set(lines[i],colors)
   strokes[i].update(time,reduced)
  }
 }
 function update(t,reduce){
  time=t;reduced=reduce
  for(const path of strokes)path.update(t,reduce)
 }
 return {set,update,clear:()=>set([])}
}
