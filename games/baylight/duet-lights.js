import * as T from 'three'

// Three recent notes and one closing arch. Each pair of braided threads
// shares a path, with the glass pearls carried on the brighter strand.
export function duetLights(bells){
 const swings=bells.root.children.slice(0,3).map(b=>b.children.find(c=>c.isGroup))
 const caps=swings.map(()=>new T.Vector3())
 const paths=Array.from({length:4},()=>new T.Vector4(0,0,0,0))
 const started=paths.map(()=>-Infinity)
 const vertices=[],indices=[],steps=64
 for(let strand=0;strand<8;strand++){
  for(let i=0;i<=steps;i++){
   const k=vertices.length/3,t=i/steps
   vertices.push(t,-1,strand,t,1,strand)
   if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setIndex(indices)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{caps:{value:caps},paths:{value:paths}},
  vertexShader:`
   uniform vec3 caps[3];
   uniform vec4 paths[4];
   varying vec4 thread;
   varying vec3 light;
   varying vec3 beads;
   vec3 tint(float i){
    if(i<.5)return vec3(.22,1.25,1.08);
    if(i<1.5)return vec3(1.58,.86,.24);
    return vec3(1.32,.47,1.49);
   }
   vec3 curve(float t,vec2 pair,float braid,float crown){
    float a=3.141593*t,s=sin(a),d=pair.y-pair.x;
    vec3 p=mix(caps[int(pair.x)],caps[int(pair.y)],t);
    if(d==0.){
     // A first or repeated note curls around its own suspension.
     float loop=1.-cos(2.*a);
     p.x+=(pair.x>1.5?-1.:1.)*(1.22*loop+.86*sin(2.*a));
     p.y+=1.38*loop-.46*sin(2.*a);
    }else{
     p.y+=s*(1.85+.67*abs(d)+.36*sign(d)+1.35*crown);
    }
    p.y+=braid*s*.23*sin(3.*a);
    p.z+=s*(.77+.30*braid*cos(3.*a));
    return p;
   }
   void main(){
    int slot=int(position.z*.5);
    vec4 path=paths[slot];
    if(path.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    float t=position.x,fine=mod(position.z,2.),braid=1.-2.*fine;
    float crown=step(3.,float(slot));
    vec3 p=curve(t,path.xy,braid,crown);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    vec3 tangent=mat3(modelViewMatrix)*(curve(t+.002,path.xy,braid,crown)-p);
    vec2 dir=tangent.xy-eye.xy*tangent.z/eye.z;
    eye.xy+=normalize(vec2(-dir.y,dir.x))*.22*position.y;
    gl_Position=projectionMatrix*eye;
    vec3 gold=vec3(1.64,1.06,.40);
    light=mix(mix(tint(path.x),tint(path.y),t),gold,max(fine,crown));
    thread=vec4(t,position.y,path.z,path.w*(1.-.53*fine));
    beads=vec3(9.+8.*step(1.5,abs(path.y-path.x)),1.-fine,crown);
   }`,
  fragmentShader:`
   varying vec4 thread;
   varying vec3 light;
   varying vec3 beads;
   void main(){
    float t=thread.x,r=abs(thread.y),tail=thread.z-t;
    float width=clamp(fwidth(r)*.56,.05,.46);
    float core=1.-smoothstep(.12-width,.12+width,r);
    float silk=.72*core+.21*pow(1.-r,3.);
    float x=fract(t*beads.x+.5)-.5;
    float pearl=length(vec2(5.*x,r));
    float glint=beads.y*(1.-smoothstep(.10,.52+.20*beads.z,pearl));
    float pulse=1.-smoothstep(0.,.095,abs(tail));
    float fade=thread.w*smoothstep(-.05,.015,tail);
    vec3 ivory=vec3(1.76,1.55,1.09);
    gl_FragColor=vec4(light*silk+ivory*(glint+.76*pulse*(1.-r)),fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Duet · pearl threads'
 mesh.frustumCulled=false // The vertex shader positions the paths in the lanterns' frame.
 mesh.visible=false
 bells.root.add(mesh)
 let previous=-1,next=0
 function reset(){
  previous=-1;next=0
  started.fill(-Infinity)
  mesh.visible=false
 }
 function note(index,time,final=false){
  paths[next].set(previous<0?index:previous,index,0,0)
  started[next]=time
  previous=index
  next=(next+1)%3
  if(final){
   paths[3].set(0,2,0,0)
   started[3]=time
  }
 }
 function update(time,reduce){
  mesh.visible=false
  for(let i=0;i<paths.length;i++){
   const age=time-started[i],last=i===3
   const path=paths[i]
   path.w=1-T.MathUtils.smoothstep(age,last?1.26:.76,last?2.35:1.58)
   if(path.w===0)continue
   // Keep the entire figure still and legible without a moving highlight.
   path.z=reduce?1.2:Math.min(1.2,age/(last?.68:.43))
   mesh.visible=true
  }
  if(!mesh.visible)return
  for(let i=0;i<3;i++){
   const cap=caps[i].set(0,-3.71,.47)
   bells.root.worldToLocal(swings[i].localToWorld(cap))
  }
 }
 return {reset,note,update}
}
