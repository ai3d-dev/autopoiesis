// Dedicated material detail for Film. Work in untransformed geometry space
// so procedural grain stays attached to branches, curved petals and leaves.
const fields=`
float hn(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1019,.1099));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float valueAt(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u*=u*(3.-2.*u);
  return mix(mix(hn(i),hn(i+vec2(1.,0.)),u.x),mix(hn(i+vec2(0.,1.)),hn(i+1.),u.x),u.y);
}
float fieldAt(vec2 p){
  mat2 octave=mat2(1.77,1.18,-1.18,1.77);
  float n=.53*valueAt(p);
  p=octave*p;n+=.27*valueAt(p);
  p=octave*p;n+=.135*valueAt(p);
  return n+.065*valueAt(octave*p);
}
float ridgeAt(float d,float width){
  float footprint=max(.0001,fwidth(d));
  float w=width+footprint;
  return (1.-smoothstep(.0,w,abs(fract(d)-.5)))*(width/w);
}
`
const surfaces={
 motes:'',
 buttress:`
   vec2 key=treeUV.yx*vec2(5.4,.89);
   float flow=fieldAt(.47*key+1.5);
   vec2 bent=key+vec2(2.1*flow,.0);
   float pores=fieldAt(bent*5.);
   float cracks=valueAt(bent*1.72);
   float strand=ridgeAt(1.27*bent.x+cracks,.143);
   float moss=smoothstep(.49,.75,flow+.27*(pores-.33))*smoothstep(.27,.74,cracks);
   diffuseColor.rgb*=.54+.66*pores+.16*cracks+.27*flow-.49*strand;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.025,.13,.079)*(.46+pores),.87*moss);
   float bark=.025*pores-.056*strand+.042*cracks;
   vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
   vec3 tx=cross(dy,normal),ty=cross(normal,dx);
   float det=dot(dx,tx);
   vec3 slope=(dFdx(bark)*tx+dFdy(bark)*ty)*sign(det)/max(abs(det),1.e-7);
   normal=normalize(normal-.62*slope*inversesqrt(1.+dot(slope,slope)));
   roughnessFactor=clamp(roughnessFactor+.25*(flow-.4)-.13*pores,.36,.98);
 `,
 crown:`
   vec2 domainLeaf=localPoint.xz+localPoint.y*vec2(.47,.81);
   float pocket=fieldAt(.94*domainLeaf);
   float little=valueAt(domainLeaf*3.7);
   float density=smoothstep(.27,.71,pocket+.24*(little-.5));
   diffuseColor.rgb*=.55+.71*density+.27*little;
   // Thin tissue glows most strongly when the key is behind a leaf.
   vec3 nWorld=normal*mat3(viewMatrix);
   vec3 toward=normalize(vViewPosition)*mat3(viewMatrix);
   float back=clamp(dot(-toward,moonDir),0.,1.);
   float passing=pow(back,4.)*(.23+.77*abs(dot(nWorld,moonDir)));
   float exposed=smoothstep(-3.,4.1,localPoint.y);
   totalEmissiveRadiance+=diffuseColor.rgb*(.026+1.04*passing)*(.38+.74*exposed)*vec3(.56,1.,.84);
   totalEmissiveRadiance+=vec3(.014,.049,.082)*pow(1.-abs(dot(nWorld,toward)),2.)*density;
 `,
 lantern:`
   float growth=treeUV.x+.35*treeUV.y*treeUV.y;
   float w=fieldAt(treeUV*vec2(6.,10.));
   float capillary=ridgeAt(13.*treeUV.y+2.3*growth+1.1*w,.088);
   float vein=ridgeAt(26.*growth+13.*abs(treeUV.y)+2.*w,.074);
   float dots=smoothstep(.87,.99,valueAt(treeUV*vec2(43.,35.)));
   float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   diffuseColor.rgb*=.58+.51*w+.23*vein+.29*capillary;
   totalEmissiveRadiance+=vec3(.07,.21,.27)*dots+vec3(.02,.11,.17)*edge;
   totalEmissiveRadiance+=vec3(.084,.054,.092)*capillary;
 `,
 tide:`
   vec3 n=normalize(localPoint);
   vec2 belt=vec2(n.x+.29*n.z,n.y+.14*n.z);
   float drift=fieldAt(belt*vec2(8.,13.));
   float swirl=fieldAt(belt*vec2(23.,64.)+vec2(.21,3.4)*drift);
   float storm=fieldAt(belt*vec2(63.,219.)+vec2(1.6,4.8)*swirl);
   float mixCloud=smoothstep(.29,.77,.62*swirl+.38*storm);
   float horizon=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   diffuseColor.rgb*=mix(vec3(.41,.56,.72),vec3(1.32,1.15,1.06),mixCloud);
   totalEmissiveRadiance+=vec3(.33,.62,1.1)*horizon;
 `,
 veil:`
   float wave=.5+.5*cos(localPoint.y*.76+.46*localPoint.x+treeTime*1.26);
   diffuseColor.rgb*=.8+.75*pow(wave,4.);
 `
}
export function skin(world){
 const active={value:1},clock={value:0}
 const spray=[]
 const restorers=[],used=new Set()
 const wobble=`
     float weight=smoothstep(.0,22.,-position.y);
     float breeze=sin(treeTime*.62+instanceMatrix[3].x*.23+position.y*.11);
     transformed.x+=weight*.63*breeze*filmOn;
     transformed.z+=weight*.31*cos(treeTime*.46+position.y*.25)*filmOn;
 `
 // The first eleven pairs of ten strips form the wings. Rotate their
 // outer sections about the leading axis and bank into a slow orbit.
 const flight=`
   float elapsed=treeTime-3.93;
   float bird=floor(float(gl_VertexID)/40.);
   float wing=mod(floor(float(gl_VertexID)/2.),10.)/9.;
   float beat=sin(elapsed*(2.6+.45*sin(bird))+bird*2.2-1.3*wing);
   float angle=.42*beat*wing;
   float sideWing=mod(floor(float(gl_VertexID)/20.),2.)*2.-1.;
   float turn=sin(elapsed*.103);
   transformed.y+=filmOn*(2.3*wing*sin(angle)+1.8*sin(elapsed*.32+.46*bird));
   transformed.x+=filmOn*(sideWing*wing*2.3*(cos(angle)-1.)+17.*turn);
   transformed.z+=filmOn*13.*(cos(elapsed*.103)-1.);
 `
 for(const o of world.s.children){
   if(!o.isInstancedMesh)continue
   const id=o.geometry.userData.name
   if(!Object.hasOwn(surfaces,id))continue
   const mats=[o.material].flat()
   for(const [index,mat] of mats.entries()){
     if(id==='motes'&&index>=4){spray.push(mat);continue}
     if(used.has(mat)||id==='lantern'&&index>1||id==='motes'&&index!==3)continue
     used.add(mat)
     const original=mat.onBeforeCompile,key=mat.customProgramCacheKey
     const varying='varying vec3 localPoint; varying vec2 treeUV; uniform float filmOn,treeTime;\n'
     mat.customProgramCacheKey=()=>key.call(mat)+'/tree/'+id
     mat.onBeforeCompile=(shader,r)=>{
       original.call(mat,shader,r)
       Object.assign(shader.uniforms,{filmOn:active,treeTime:clock,moonDir:world.film.uniforms.sunDir})
       shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         localPoint=position;
         treeUV=uv;
         ${id==='veil'?wobble:id==='motes'?flight:''}
       `)
       shader.fragmentShader=varying+'uniform vec3 moonDir;\n'+fields+shader.fragmentShader.replace(
         '#include <emissivemap_fragment>',`
         if(filmOn>.5){
          ${surfaces[id]}
         }
         #include <emissivemap_fragment>
       `)
     }
     restorers.push(()=>{mat.onBeforeCompile=original;mat.customProgramCacheKey=key})
   }
 }
 return {
   set(on,t){
     if(+on!==active.value)world.invalidateReflection?.()
     for(const material of spray)material.visible=!on
     active.value=+on;clock.value=t
   },
   dispose(){for(const restore of restorers)restore()}
 }
}
