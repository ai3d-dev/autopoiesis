import * as T from 'three'
import {vapour,transport} from './atmosphere.js'
import {skin} from './skin.js'

// Reuse the renderer's linear HDR colour, depth and directional shadow.
// The airborne light is integrated at half resolution. Store its *difference*
// from the surface so every edge of the original scene stays sharp.
export function moonlight(world){
 const {s,r,film}=world
 const sun=s.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const supported=!!(film?.uniforms.hdr&&sun&&r.shadowMap.type===T.PCFShadowMap&&r.extensions.has('EXT_color_buffer_float'))
 if(!supported)return {supported,prepare(){}}
 const detail=skin(world)
 const vertexShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,fragmentShader,vertexShader,depthTest:false,depthWrite:false})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene()
 const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const mist=target(),halos=Array.from({length:4},target)
 const u=film.uniforms
 const volume=pass({
  inv:u.inv,basis:u.basis,hdr:u.hdr,depth:u.depth,sunDir:u.sunDir,shadowMatrix:{value:sun.shadow.matrix},
  shade:{value:null},vapour:{value:vapour()},windTime:{value:0},airOn:{value:1}
 },`varying vec2 st;
  uniform sampler2D depth,hdr;uniform highp sampler2DShadow shade;
  uniform mat4 inv,basis,shadowMatrix;uniform vec3 sunDir;
  #define STEPS 28
  ${transport}
  void main(){
   vec4 pos=inv*vec4(st*2.-1.,texture2D(depth,st).r*2.-1.,1.);
   vec3 p=pos.xyz/pos.w;
   vec3 surface=texture2D(hdr,st).rgb;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.005837))));
   vec3 diff=air(surface,mat3(basis)*normalize(p),length(p),jitter)-surface;
   gl_FragColor=vec4(diff,-p.z);
  }`)
 const down=pass({source:{value:null},px:{value:new T.Vector2()},first:{value:0}},`
  varying vec2 st;uniform sampler2D source; uniform vec2 px; uniform float first;
  vec3 tap(vec2 d){
   vec3 c=texture2D(source,st+d).rgb;
   if(first>.5)c*=smoothstep(.11,.8,max(c.r,max(c.g,c.b)));
   return min(c,vec3(6.));
  }
  void main(){
   vec3 sum=tap(vec2(0.))*4.+tap(px)+tap(-px)+tap(vec2(px.x,-px.y))+tap(vec2(-px.x,px.y));
   gl_FragColor=vec4(sum*.125,1.);
  }`)
 const finish=pass({
  hdr:u.hdr,depth:u.depth,inv:u.inv,size:u.size,fogLight:{value:mist.texture},
  ...Object.fromEntries(halos.map(({texture},i)=>['glow'+i,{value:texture}]))
 },`varying vec2 st;uniform sampler2D hdr,depth,fogLight,glow0,glow1,glow2,glow3;
  uniform mat4 inv;uniform vec2 size;
  vec3 shine(sampler2D tex,vec2 p){
   return (texture2D(tex,st).rgb*2.+texture2D(tex,st+p).rgb+texture2D(tex,st-p).rgb+
    texture2D(tex,st+vec2(p.x,-p.y)).rgb+texture2D(tex,st+vec2(-p.x,p.y)).rgb)/6.;
  }
  void main(){
   vec3 base=texture2D(hdr,st).rgb;
   vec4 pos=inv*vec4(st*2.-1.,texture2D(depth,st).r*2.-1.,1.);
   float z=-pos.z/pos.w;
   vec3 delta=vec3(0.);float weight=.01;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec4 d=texture2D(fogLight,st+vec2(float(i),float(j))*1.6/size);
    float w=1./(1.+abs(z-d.a)*.33);
    delta+=w*d.rgb;weight+=w;
   }
   vec3 halo=shine(glow0,2./size)*.29+shine(glow1,4./size)*.27+shine(glow2,8./size)*.24+shine(glow3,16./size)*.2;
   vec3 col=max(base*.38,base+delta/weight)+halo*mix(.15,1.,smoothstep(2.3,5.5,z))*mix(.58,.18,smoothstep(.08,.48,dot(base,vec3(.31,.55,.14))));
   col*=vec3(.97,1.02,1.04)*(1.075-.79*dot(st-.5,st-.5));
   if(any(isnan(col))||any(isinf(col)))col=base;
   gl_FragColor=vec4(clamp(col,vec3(.00018),vec3(14.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`)
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),finish)
 screen.frustumCulled=false;scene.add(screen)
 const draw=(mat,target)=>{screen.material=mat;r.setRenderTarget(target);r.render(scene,camera)}
 let on=true
 const standard=film.finish
 film.finish=renderer=>{
  if(!on||!sun.shadow.map?.depthTexture?.compareFunction){standard(renderer);return}
  let {x:w,y:h}=u.size.value
  mist.setSize(w>>1,h>>1)
  volume.uniforms.shade.value=sun.shadow.map.depthTexture
  draw(volume,mist)
  let src=u.hdr.value
  for(const [i,t] of halos.entries()){
   down.uniforms.first.value=+(i===0)
   down.uniforms.source.value=src
   down.uniforms.px.value.set(.93/w,.93/h)
   w=Math.max(1,w>>1);h=Math.max(1,h>>1)
   t.setSize(w,h);draw(down,t);src=t.texture
  }
  draw(finish,null)
 }
 return {supported,prepare(enabled,t){
  on=enabled;volume.uniforms.windTime.value=t;detail.set(on,t)
 }}
}
