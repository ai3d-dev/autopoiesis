import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeKeepsake} from './keepsake.js'
const {PI,cos,sin}=Math
const V=(...p)=>new T.Vector3(...p)
const M=(color,bright=.16)=>new T.MeshStandardMaterial({
 color,emissive:color,emissiveIntensity:bright,metalness:.42,roughness:.36
})
const brass=M(0xc79345,.31),wood=M(0x3c1f1a,.13),ink=M(0x0c3134,.35)
const filament=new T.MeshBasicMaterial({color:new T.Color(2.4,1.12,.31),fog:false})
// Group fixed brasswork by finish. Every moving lantern is its own assembly.
function assembly(parent){
 const bins=new Map()
 function add(g,mat,x=0,y=0,z=0){
  if(!bins.has(mat))bins.set(mat,[])
  g.translate(x,y,z)
  bins.get(mat).push(g.index?g.toNonIndexed():g)
 }
 const ring=(mat,r,t,y)=>add(new T.TorusGeometry(r,t,7,52).rotateX(PI/2),mat,0,y)
 const band=(mat,r,b,h,y)=>add(new T.CylinderGeometry(r,b,h,40),mat,0,y)
 function wire(mat,pts,width){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,width,6),mat)
 }
 function finish(){
  for(const [mat,list] of bins){
   const mesh=new T.Mesh(mergeGeometries(list),mat)
   parent.add(mesh)
   for(const piece of list)piece.dispose()
  }
 }
 return {add,ring,band,wire,finish}
}
export const porch=V(5.316,34.8,15.56)

export function house(){
 const root=new T.Group(),lotus=makeKeepsake()
 root.position.copy(porch)
 const {add,ring,band,wire,finish}=assembly(root)
 // Shield the miniature from the intense lantern behind it. The etched
 // brass and green lacquer catch a moving camera reflection in the alcove.
 const dial={value:0}
 const polished=(color,metal)=>new T.ShaderMaterial({
  uniforms:{dial,pigment:{value:new T.Color(color)},metal:{value:metal}},
  vertexShader:`varying vec3 P,N,V;
   void main(){
    P=position;
    vec4 q=modelViewMatrix*vec4(position,1.);
    N=normalMatrix*normal;V=-q.xyz;
    gl_Position=projectionMatrix*q;
   }`,
  fragmentShader:`varying vec3 P,N,V;uniform vec3 pigment;uniform float metal,dial;
   void main(){
    vec3 n=normalize(N),e=normalize(V),r=reflect(-e,n);
    float rim=pow(1.-max(0.,dot(e,n)),3.);
    float pane=pow(max(0.,dot(r,normalize(vec3(-.55,.57,.6)))),21.);
    float stripe=.5+.47*cos(r.y*9.+sin(r.x*10.));
    float rad=length(P.xz);
    float a=atan(P.x,P.z);
    float veins=sin(rad*81.+sin(a*12.)*3.+sin(rad*10.)*3.);
    float hatch=.5+.5*sin(a*90.+rad*22.);
    vec3 colour=pigment*(.44+.27*n.y+.33*stripe+.08*veins);
    colour+=vec3(1.,.81,.54)*(pane*.28+rim*.11*metal+pow(stripe,6.)*.15*metal);
    float patina=smoothstep(.95,.995,hatch)*smoothstep(.48,.49,rad)*(1.-smoothstep(.68,.69,rad));
    colour+=vec3(.11,.045,.015)*patina;
    // A ratchet of twenty-four brass petals follows the player's winding.
    float mark=fract(.5+atan(P.x,-P.z)/6.283185+.5);
    if(rad>.735&&rad<.918&&P.y>-.31&&P.y<-.28&&mark<dial){
     colour+=vec3(.09,.44,.38)*(.18+.72*metal+.16*stripe);
    }
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const brass=polished(0xa26122,1)
 const ink=polished(0x0c4248,0)
 const filament=new T.MeshBasicMaterial({color:new T.Color(.58,.23,.045)})
 const lining=new T.MeshBasicMaterial({color:0x051727})
 const scale=.54,floor=-.56*scale
 // Moor this projecting bay window to the house at the end of the spiral.
 add(new T.BoxGeometry(1.44,.16,2.18),wood,0,floor-.19,-1.12)
 band(wood,1.04,.75,.24,floor-.20)
 band(ink,1.02,1.02,.09,floor-.055)
 band(ink,.34,.39,.04,floor-.02)
 for(const r of [.31,.39,.40,.47,.71,.73,.92,1.008])ring(r===.71?filament:brass,r,.006,floor-.002)
 // Twenty-four raised inlays alternate with the minute marks of a ship clock.
 for(let i=0;i<24;i++){
  const a=i*PI/12
  const p=(r,d=0)=>V(r*cos(a+d),floor+.002,r*sin(a+d))
  for(const side of [-1,1]){
   wire(brass,[p(.743),p(.8,.052*side),p(.86,.041*side),p(.905)],.003)
  }
  const stone=p(.829)
  add(new T.SphereGeometry(.011,10,6),i%3?filament:brass,...stone.toArray())
 }
 ring(brass,1.03,.035,floor-.09)

 // Ribbed alcove and a textured rim behind the enamel.
 add(new T.SphereGeometry(1.02,48,24,Math.PI,Math.PI,0,PI*.63).scale(-1,1,1),lining)
 for(let j=0;j<19;j++){
  const a=PI*j/18,x=cos(a),z=-sin(a)
  wire(j%6?wood:brass,Array.from({length:13},(_,i)=>{
   const a=1.89-i*.153
   return V(x*.999*sin(a),.995*cos(a),z*.999*sin(a))
  }),j%3?.002:.006)
 }
 for(const r of [.54,.58,.72,.746,.9]){
  add(new T.TorusGeometry(r,r===.54?.004:.011,7,70),r===.54?filament:brass,0,0,-Math.sqrt(1-r*r)+.026)
 }
 for(const side of [-1,1]){
  wire(wood,[V(.91*side,floor-.04,0),V(.93*side,.26,0),V(.8*side,.73,0),V(.24*side,1.07,0)],.072)
  wire(brass,[V(.91*side,floor-.04,.07),V(.93*side,.26,.07),V(.8*side,.73,.07),V(.24*side,1.07,.07)],.014)
  wire(wood,[V(.7*side,floor-.26,0),V(.65*side,-.97,-.65),V(.45*side,-1.5,-2.9)],.11)
 }
 // Set the three constellations into the back of the shell.
 for(let j=1;j<84;j++){
  const x=.89*sin(j*2.4)*Math.sqrt(j/84),y=.89*cos(j*2.4)*Math.sqrt(j/84)
  if(y<floor||Math.abs(x)<.22)continue
  const z=-Math.sqrt(1-x*x-y*y)+.012
  add(new T.SphereGeometry(.006+.005*cos(j*9.),7,5),filament,x,y,z)
 }
 finish()
 // A soft occlusion footprint under the winding ring.
 const contact=new T.Mesh(new T.CircleGeometry(.52,48),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.006,.004,.003,.94*(1.-smoothstep(.13,.5,length(p))));}'
 }))
 contact.rotation.x=-PI/2;contact.position.y=floor+.001
 lotus.root.scale.setScalar(scale)
 root.add(contact,lotus.root)
 return {root,lotus,dial}
}

function chime(n){
 const root=new T.Group(),swing=new T.Group()
 const {add,wire,ring,band,finish}=assembly(swing)
 const hue=[0x44f6e3,0xffba4b,0xf38cff][n],glass=M(hue,.48)
 const enamel=M([0x087470,0xba5722,0x7c328f][n],.42)
 const rim=new T.MeshBasicMaterial({color:hue,fog:false})
 // Pendulum suspension. Both cord and pendant swing about the same pivot.
 const stem=new T.CylinderGeometry(.025,.039,38,6)
 root.add(new T.Mesh(stem,brass));root.children[0].position.y=19
 band(brass,.043,.06,3.56,-1.78)
 const y=-4.62
 for(const [r,h,t] of [[.135,1.22,.04],[.34,.93,.07],[.94,.43,.055],[1.08,-.77,.069],[1.12,-.88,.045]]){
  ring(brass,r,t,y+h)
 }
 band(enamel,.24,.97,.57,y+.705)
 band(brass,.84,1.11,.32,y-.66)
 band(ink,.92,.84,.94,y-.03)
 ring(filament,.925,.023,y+.31)
 ring(filament,1.105,.022,y-.819)
 add(new T.SphereGeometry(.235,24,12),glass,0,y-1.24)
 band(brass,.035,.046,.57,y-1)
 for(let j=0;j<10;j++){
  const a=PI*j/5,x=cos(a),z=sin(a)
  wire(brass,[V(.06*x,y+1.25,.06*z),V(.32*x,y+.87,.32*z),V(.93*x,y+.44,.93*z),
    V(.85*x,y-.17,.85*z),V(1.08*x,y-.84,1.08*z)],.037)
  add(new T.SphereGeometry(.058,10,8),rim,1.084*x,y-.85,1.084*z)
 }
 // Count the luminous pearls in the front of each bell without relying on hue.
 for(let k=0;k<=n;k++){
  const x=(k-n/2)*.395
  add(new T.TorusGeometry(.177,.029,7,18),brass,x,y-.07,.942)
  add(new T.SphereGeometry(.146,16,10),glass,x,y-.07,.96)
 }
 finish()
 const halo=new T.Mesh(new T.RingGeometry(1.51,1.55,72),new T.MeshBasicMaterial({
  color:hue,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide
 }))
 halo.position.y=y;halo.position.z=.56
 const hit=V(0,y,0)
 root.add(halo,swing)
 let struck=-10
 function update(time,reduce,hover){
  const dt=time-struck,k=Math.max(0,1-dt/.62)
  swing.rotation.z=reduce?0:.018*sin(time*1.16+n*1.78)+.27*sin(dt*13)*Math.exp(-3.1*dt)
  swing.rotation.x=reduce?0:.027*cos(time*.83+n)
  glass.emissiveIntensity=.93+4*k+.4*hover
  enamel.emissiveIntensity=.36+1.5*k+.34*hover
  halo.material.opacity=k*.92+.22*hover
  halo.scale.setScalar(1+(reduce?0:k>0?(1-k)*.91:0))
 }
 return {root,hit,update,ring:t=>{struck=t}}
}

export function chimes(){
 // Fixed world coordinates from the default waterline sightline.
 const root=new T.Group(),bells=[0,1,2].map(chime),reference=new T.PerspectiveCamera(56,1,.1,1000)
 reference.position.set(5.2,2.9,81)
 reference.rotation.set(.25966,.10343,0,'YXZ')
 reference.updateMatrixWorld()
 for(const [i,bell] of bells.entries()){
  const depth=[22,18,24][i],u=depth*Math.tan(28*PI/180)
  bell.root.position.copy(V((i-1)*.76*u,[-.06,-.25,-.03][i]*u,-depth).applyMatrix4(reference.matrixWorld))
  bell.root.scale.setScalar(u*.119)
  bell.root.position.y+=4.62*u*.119
  bell.root.rotation.y=.10343+(1-i)*.28
  root.add(bell.root)
 }
 const p=V(),q=V()
 function pick(camera,x,y){
  let nearest=-1,best=Infinity
  for(const [i,bell] of bells.entries()){
   const group=bell.root.children[2]
   group.localToWorld(p.copy(bell.hit))
   q.copy(p);q.y+=1.76*bell.root.scale.y
   p.project(camera);q.project(camera)
   const distance=Math.hypot((x-p.x)*innerWidth,(y-p.y)*innerHeight)
   if(distance<Math.max(54,Math.abs(q.y-p.y)*innerHeight)&&distance<best){nearest=i;best=distance}
  }
  return nearest
 }
 return {root,pick,ring:(i,t)=>bells[i].ring(t),update:(t,reduce,hover)=>bells.forEach((b,i)=>b.update(t,reduce,hover===i))}
}
