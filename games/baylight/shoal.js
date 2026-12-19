import * as T from 'three'

// Two currents curl around the cypress. Their centres stay clear of the clock.
export function makeShoal(){
 const {sin,cos,PI}=Math
 const count=104, positions=[], scales=[], indices=[]
 const vertex=(x,y,z,r,g,b)=>{
  positions.push(x,y,z)
  scales.push(r,g,b)
  return positions.length/3-1
 }
 // One tapered silver body, length one along +X. The lateral stripe catches
 // light as the fish banks. A forked tail and swept fins break its silhouette.
 const sections=[[-.28,.022],[-.18,.046],[.02,.085],[.19,.09],[.34,.068],[.445,.04],[.5,.007]]
 for(const [x,r] of sections){
  for(let j=0;j<12;j++){
   const a=j*PI/6,h=sin(a)
   const color=j%6===0?[1.6,1.1,.52]:h>.7?[.58,.19,.065]:h>0?[1,.47,.10]:[1,.85,.62]
   const i=vertex(x,h*r,cos(a)*r*.69,...color),k=j===11?i-11:i+1
   if(i>=12)indices.push(i-12,i,k,k,k-12,i-12)
  }
 }
 function fin(a,b,c){
  indices.push(vertex(...a,.96,.5,.14),vertex(...b,1.6,.91,.29),vertex(...c,.8,.31,.06))
 }
 for(const side of [-1,1]){
  fin([-.22,.03*side,0],[-.5,.146*side,0],[-.364,-.018*side,0])
  fin([.27,-.018,.05*side],[.07,-.106,.134*side],[.17,-.012,.06*side])
 }
 fin([.17,.08,0],[-.068,.14,0],[-.056,.06,0])
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(scales,3))
 geometry.setIndex(indices)
 const time={value:0}
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{time},
  vertexShader:`uniform float time; varying vec3 tint;
   void main(){
    float id=float(gl_InstanceID);
    vec3 p=position;
    float beat=time*(8.5+1.8*sin(id*4.1))+id*2.4;
    float flex=max(0.,.27-p.x);
    p.z+=.27*flex*flex*sin(beat+5.*p.x);
    float flash=pow(.5+.5*cos(time*2.2-id*.17+sin(beat)*.54+2.*p.x),7.);
    tint=color*(.78+.2*sin(id*15.)) + flash*vec3(1.7,1.55,1.38);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec3 tint;
   void main(){gl_FragColor=vec4(tint,1.);}`
 })
 const root=new T.InstancedMesh(geometry,material,count)
 root.name='The golden run'
 root.frustumCulled=false
 root.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const fish=new T.Object3D()
 let seed=8741
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const school=Array.from({length:count},(_,i)=>{
  const side=i<64?1:-1
  const u=side>0?i/64:(i-64)/40
  const spread=2+5*sin(PI*u)
  return {side,u,offset:(rand()-.5)*spread*2,depth:(rand()-.5)*16,size:2.35+rand()*2.74}
 })
 function update(t){
  root.visible=t>2.3
  if(!root.visible)return
  time.value=t
  school.forEach(({side,u,offset,depth,size},i)=>{
   const a=(side>0?.92:3.27)+(t-6)*.29+(1-2*u)*(side>0?1.04:.84)
   const r=25+offset+1.6*cos(4*a+u),dr=-6.4*sin(4*a+u)
   const x=sin(a),y=-cos(a)
   fish.position.set(side*(52+r*x),63+r*y+6*x,13+14*sin(a+.85)+depth)
   const dx=side*(dr*x-r*y),dy=dr*y+r*x-6*y,dz=14*cos(a+.85)
   fish.rotation.set(.28*sin(t*2-i*.16),Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YZX')
   fish.scale.setScalar(size*T.MathUtils.smootherstep(t,2.3+u*1.8,3.9+u*1.8))
   fish.updateMatrix()
   root.setMatrixAt(i,fish.matrix)
  })
  root.instanceMatrix.needsUpdate=true
 }
 update(0)
 return {root,update}
}
