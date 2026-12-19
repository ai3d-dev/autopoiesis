import * as T from 'three'

// Pocket reliquary. All relief, hinge barrels, inlays and creature silhouettes
// have depth. Each bank of leaves shares one articulated instanced mesh.
const {sin,cos,PI,pow}=Math,tau=2*PI
const v=(...p)=>new T.Vector3(...p)
const gold=1, enamel=2, milk=3, stone=4, midnight=5, flame=6
const finishes=[0x047881,0xda632d,0x5430ac,0x057450,0xbf2452,0x1a55b4,
                0x83af54,0xb04f8b,0x362283,0x997431,0x902f19,0x194548]

// A small studio reflection on the brass keeps its highlights legible as the
// object turns in moonlight. Inputs are linear, including the emissive cabochons.
function lacquer(){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{pigment:{value:new T.Color()},spark:{value:new T.Color()},phase:{value:0},release:{value:0},seal:{value:0}},
  vertexShader:`
   attribute vec4 finish;
   uniform float release,phase;
   varying vec4 surface;
   varying vec3 N,V,p;
   void main(){
    p=position;
    surface=finish;
    vec4 q=vec4(position,1.);
    vec3 n=normal;
    if(finish.a>6.5){
     float f=fract(finish.y+phase*.29);
     q.xyz*=release*min(1.,5.*min(f,1.-f));
     float a=finish.x+phase*.72;
     q.xyz+=vec3(cos(a),0.,sin(a))*(.089+release*finish.z*sqrt(f));
     q.y+=-.20+release*.77*f;
    }
    #ifdef USE_INSTANCING
     q=instanceMatrix*q;
     n=mat3(instanceMatrix)*n;
    #endif
    vec4 pos=modelViewMatrix*q;
    V=-pos.xyz;N=normalMatrix*n;
    gl_Position=projectionMatrix*pos;
   }`,
  fragmentShader:`
   varying vec4 surface;
   varying vec3 N,V,p;
   uniform vec3 pigment,spark;
   uniform float phase,seal;
   void main(){
    vec3 n=normalize(N),eye=normalize(V);
    if(dot(n,eye)<0.)n=-n;
    vec3 r=reflect(-eye,n);
    float rim=pow(1.-abs(dot(n,eye)),2.);
    float top=.5+.5*n.y;
    float sun=max(0.,dot(n,normalize(vec3(-.58,.81,.62))));
    float stripe=smoothstep(.35,.45,r.y)+.7*exp(-abs(r.y+.45)*9.);
    float pane=pow(max(0.,dot(r,normalize(vec3(-.62,.58,.48)))),16.);
    float glint=pow(max(0.,dot(r,normalize(vec3(.65,.35,.42)))),58.);
    float grain=(1.-smoothstep(.006,.036,length(fwidth(p))))*sin(80.*p.y+3.*sin(p.x*44.+sin(p.y*22.)))*sin(p.z*128.);
    vec3 gloss=vec3(.7,.94,1.)*(pane+.64*glint+.21*rim+.083*stripe);
    float m=surface.a;
    vec3 c=surface.rgb*(.42+.35*top+.68*sun+.05*grain)+gloss*.37+spark*(.053*rim+.093*pow(1.-top,4.));
    if(m>.5&&m<1.5){
      c=vec3(1.,.56,.19)*(.12+.15*top+.13*sun+.68*stripe+.4*rim+.036*grain);
      c+=vec3(1.44,1.32,.84)*(pane+glint);
    }else if(m>1.5&&m<2.5){
      float bands=cos(p.y*51.+p.x*29.+sin(p.x*43.+seal)*3.+seal);
      c=pigment*(.31+.76*sun+.2*top+.08*bands+.065*grain)+gloss*.63;
    }else if(m>2.5&&m<3.5){
      c=vec3(.92,.87,.73)*(.26+.48*sun+.42*top)+gloss*.49;
    }else if(m>3.5&&m<4.5){
      c=spark*(1.15+1.8*rim+.17*sin(phase*2.+p.x*5.))+gloss+.14;
    }else if(m>4.5&&m<5.5){
      c=vec3(.005,.011,.021)+gloss*.14;
    }else if(m>5.5)c=vec3(2.3,1.61,.75);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
}

// Bake the static pieces of each moving assembly into a single indexed mesh.
function assembly(){
 const xyz=[],finish=[],index=[]
 function grid(m,n,color,shape){
  const rgba=Array.isArray(color)?color:typeof color==='number'?[0,0,0,color]:[...new T.Color(color),0]
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const k=xyz.length/3
   xyz.push(...shape(i/m,j/n))
   finish.push(...rgba)
   if(i&&j)index.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
  }
 }
 function oval(c,p,scale,angle=0,steps=12){
  grid(steps/2,steps,c,(s,u)=>{
   const b=PI*s,a=tau*u,x=scale[0]*cos(a)*sin(b),y=scale[1]*cos(b)
   return [p[0]+x*cos(angle)-y*sin(angle),p[1]+y*cos(angle)+x*sin(angle),p[2]+scale[2]*sin(a)*sin(b)]
  })
 }
 function tube(c,fn,r,n=16){
  let last=v(0,0,1),a,b,center
  grid(n,6,c,(t,u)=>{
   if(!u){
    center=v(...fn(t))
    const d=v(...fn(Math.min(1,t+.002))).sub(v(...fn(Math.max(0,t-.002)))).normalize()
    if(Math.abs(last.dot(d))>.99)last=v(0,1,0)
    a=v().crossVectors(d,last).normalize()
    last=b=v().crossVectors(a,d).normalize()
   }
   const w=typeof r==='number'?r:r(t)
   return center.clone().addScaledVector(a,w*cos(tau*u)).addScaledVector(b,w*sin(tau*u))
  })
 }
 function ring(c,y,r,w){
  grid(8,48,c,(t,u)=>{
   const d=r+w*cos(t*tau)
   return [d*sin(tau*u),y+w*sin(t*tau),d*cos(tau*u)]
  })
 }
 function build(){
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('finish',new T.Float32BufferAttribute(finish,4))
  g.computeVertexNormals()
  return g
 }
 return {oval,tube,grid,ring,build}
}

function pedestal(){
 const {grid,oval,ring,build}=assembly()
 const profile=[[0,-.56],[.244,-.56],[.266,-.535],[.235,-.505],[.19,-.49],
   [.193,-.452],[.247,-.421],[.271,-.389],[.252,-.368],[.179,-.333],[.158,-.31],[0,-.31]]
 for(let i=1;i<profile.length;i++){
  const [r,y]=profile[i-1],[r2,y2]=profile[i]
  grid(1,64,[2,5,7,9].includes(i)?gold:enamel,(s,t)=>{
   const d=(r+(r2-r)*s)*(1+.019*cos(16*tau*t))
   return [d*sin(tau*t),y+s*(y2-y),d*cos(tau*t)]
  })
 }
 ring(gold,-.543,.257,.012)
 ring(gold,-.503,.23,.009)
 ring(gold,-.395,.269,.01)
 ring(stone,-.485,.196,.006)
 ring(gold,-.323,.174,.014)
 for(let i=0;i<24;i++){
  const a=i*tau/24
  oval(i%3?gold:stone,[.239*sin(a),-.43,.239*cos(a)],[.015,.021,.015],0,8)
 }
 oval(stone,[0,-.317,0],[.162,.094,.162],0,26)
 ring(gold,-.285,.158,.009)
 for(let j=0;j<36;j++){
  const p=[j*2.39996,j*.424%1,.21+.46*(.5+.5*sin(j*3.3))]
  const w=.004+.006*(.5+.5*sin(27*j))
  oval([...p,7],[0,0,0],[w,w,w],0,6)
 }
 return build()
}

function petal(short){
 const {grid,tube,oval,build}=assembly()
 const height=short?.41:.718, pivot=short?.25:.201
 // Local +Z points out from the bud. Close the top of the bud on a
 // circular seam, and curl the edges under like rolled brass sheet.
 function leaf(t,u,offset=0){
  const r=short?.255+.177*sin(1.7*t):.201*(1-t)+.267*pow(sin(PI*t),.88)+.028*t
  const a=u*.376*(short?pow(1-t,.68):1-.56*t**6)
  const d=r+offset+.026*(1-u*u)*sin(PI*t)
  return [d*sin(a),height*t,d*cos(a)-pivot]
 }
 for(const f of [-1,1]){
  grid(short?13:22,8,enamel,(t,u)=>leaf(t,2*u-1,.008*f))
  tube(gold,t=>leaf(t,f),short?.007:.009,short?12:19)
  tube(gold,t=>leaf(.07+t*.81,f*.61*sin(PI*t)**.77,.011),.005,short?11:16)
  if(!short)tube(milk,t=>leaf(.21+t*.51,f*.31*sin(t*PI),.01),.0045,16)
 }
 tube(gold,t=>leaf(0,2*t-1),.01,6)
 tube(gold,t=>leaf(1,2*t-1),.009,8)
 tube(gold,t=>leaf(t,0,-.01),.008,18)
 tube(gold,t=>leaf(t,0,.01),.006,20)
 tube(gold,t=>[(t-.5)*.148,0,0],.023,5)
 const anchor=short?.396:.451
 const gem=leaf(anchor,0,.018),w=short?.032:.049
 oval(gold,gem,[w,w*1.43,.017])
 oval(stone,[gem[0],gem[1],gem[2]+.011],[w*.79,w*1.19,.028],0,12)
 for(const t of [.11,.75,.894])oval(t===.75?stone:gold,leaf(t,0,.015),[.013,.019,.013],0,8)
 oval(flame,leaf(.982,0),[.013,.017,.013],0,8)
 return build()
}

// The porcelain animals are individually carved from transverse sections.
// X runs from the head to the flukes. The shallow back ridge catches the key.
function swimmer(fish){
 const {grid,oval,tube,build}=assembly()
 const back=fish?'#ff8724':'#27a9c4',deep=fish?'#bd342a':'#155983'
 const warm=fish?'#ffd665':'#90f7ef'
 const line=new T.CatmullRomCurve3((fish?
  [[-.468,0,.005],[-.428,.022,.103],[-.328,.034,.182],[-.14,.025,.235],
   [.036,.016,.19],[.22,0,.066],[.283,.012,.021]]:
  [[-.52,.028,.008],[-.476,.055,.14],[-.346,.057,.208],[-.162,.054,.238],
   [.01,.019,.212],[.202,-.024,.129],[.355,.006,.063],[.451,.078,.024]]
 ).map(p=>v(...p)))
 function skin(t,a,h=0){
  const {x,y,z:r}=line.getPoint(t)
  return [x,y+(r+h)*sin(a),(.91*r+h)*cos(a)]
 }
 const lip=fish?-.58:-.24
 grid(44,32,back,(t,q)=>skin(t,lip+(PI-2*lip)*q))
 grid(44,20,milk,(t,q)=>skin(t,lip-(PI+2*lip)*q))
 for(const sign of [-1,1]){
  function surface(t,a,h=.002){
   const p=skin(t,a,h)
   p[2]*=sign
   return p
  }
  // Fins have a turned leading edge and a distinct taper at each end.
  function fin(c,p,q,e,w,b,slant=0){
   grid(18,12,c,(t,u)=>{
    const tip=v(...p).multiplyScalar((1-t)**2).addScaledVector(v(...q),2*t*(1-t)).addScaledVector(v(...e),t*t)
    const r=pow(sin(t*PI),.8)
    return [tip.x+w*r*cos(tau*u),tip.y+slant*w*r*cos(tau*u),sign*(tip.z+b*r*sin(tau*u))]
   })
  }
  if(fish){
   // Veil tail with a forked, lobed profile and radial brass struts.
   const silk=(t,u)=>[
    .205+t*(.296+.063*sin(u*PI)-.07*u*u),
    sign*(.005*(1-t)+.176*u*t+.035*t**4+.021*sin(PI*t)),
    .074*sin(t*3.4+u*1.4)*t
   ]
   grid(21,18,deep,(t,u)=>silk(t,u))
   for(let j=0;j<=4;j++)tube(j%2?back:warm,t=>silk(t,j*.25),t=>.009-.007*t,13)
   fin(deep,[-.135,-.03,.155],[.023,-.23,.253],[.151,-.227,.32],.061,.023,.67)
   if(sign>0)fin(back,[-.255,.19,0],[.022,.44,0],[.14,.117,0],.068,.02,-1.2)
   for(let j=0;j<5;j++)for(let n=0;n<3;n++){
    const t=.446+j*.071+.023*(n%2)
    tube(warm,b=>surface(t+.027*sin(PI*b),-.16+n*.325+b*.31),.0037,7)
   }
   tube(gold,t=>surface(.345+.036*sin(PI*t),-.57+t*1.71),.006)
  }else{
   // A banked tail keeps the fork legible from a low eye.
   grid(20,12,back,(t,q)=>{
    const w=(.03+.052*sin(PI*t)**.69)*(1-t**8),a=tau*q
    const x=.45+.02*t+.137*t**2
    return [x+w*cos(a),.072+.13*t*sign+.34*w*sin(a),-.122*t*sign+.26*w*sin(a)]
   })
   fin(deep,[-.119,-.018,.133],[.003,-.259,.27],[.221,-.234,.327],.075,.026,.65)
   for(let j=0;j<4;j++)tube('#549cb5',t=>surface(.06+t*.46,-.42-j*.22),.003,18)
   for(let j=0;j<11;j++){
    const p=surface(.39+j*.047,.48+.18*sin(j*8))
    const r=.006+.006*(.5+.5*cos(j*3))
    oval(j%3?warm:milk,p,[r,r,r],0,8)
   }
  }
  const t=fish?.262:.33,a=fish?.02:-.045
  const [x,y,z]=surface(t,a,.001)
  const eye=fish?.056:.045
  oval(gold,[x,y,z],[eye*1.17,eye*1.16,eye*.52])
  oval(midnight,[x,y,z+sign*.007],[eye,eye*1.02,eye*.73],0,18)
  oval(flame,[x-eye*.31,y+eye*.36,z+sign*eye*.77],[.011,.012,.006])
  tube(midnight,q=>surface(.019+q*.23,lip-.086*sin(PI*q)+.13*q**8),.005)
 }
 return build()
}

function medusa(){
 const {grid,oval,tube,build}=assembly()
 const hood=(t,a)=>{
  const r=.32*sin(t*1.69)*(1+.027*cos(a*12))
  return [r*cos(a),.078+.279*cos(1.66*t)+.019*cos(12*a)*t**4,r*sin(a)]
 }
 grid(22,72,'#cd6aff',(t,u)=>hood(t,tau*u))
 oval('#8a4ba2',[0,.06,0],[.31,.07,.31],0,28)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  tube(i%2?stone:milk,t=>hood(t,a),.006,19)
  const knot=hood(1,a)
  oval(gold,knot,[.023,.029,.023],0,10)
  tube(i%2?stone:'#ffa2e9',t=>[
   knot[0]*(1-.43*t)+.049*t*sin(t*10+a),knot[1]-t*(.33+.08*cos(a*3)),
   knot[2]*(1-.37*t)+.076*t*cos(t*11+a)
  ],t=>.014-.009*t,22)
 }
 tube(milk,t=>hood(1,t*tau),.012,72)
 for(let i=0;i<5;i++){
  const a=i*tau/5
  tube('#ff9dd0',t=>[.113*cos(a+.81*sin(t*6)),.06-.348*t,.113*sin(a+t*3)],t=>.042*(1-t)+.009,16)
 }
 return build()
}

export function makeKeepsake(){
 const root=new T.Group()
 root.name='Lantern seed'
 const surface=lacquer(),u=surface.uniforms
 const part=geo=>new T.Mesh(geo,surface)
 const base=part(pedestal())
 base.geometry.boundingSphere=new T.Sphere(v(0,0,0),1)
 root.add(base)
 const petals=[false,true].map(short=>{
  const mesh=new T.InstancedMesh(petal(short),surface,8)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(v(0,0,0),1)
  root.add(mesh)
  return mesh
 })
 const shells=[part(swimmer(false)),part(swimmer(true)),part(medusa())]
 root.add(...shells)
 const arm=new T.Object3D()
 let index=0,lastOpen=-1
 function set(tide,pattern){
  index=tide
  shells.forEach((animal,i)=>{animal.visible=i===tide})
  u.pigment.value.setHex(finishes[pattern])
  u.spark.value.setHex([0x5fffee,0xffaf32,0xf89bff][tide])
  u.seal.value=pattern*2.4
 }
 function update(t,open,reduce){
  t=reduce?0:t
  u.phase.value=t
  const mix=T.MathUtils.smootherstep
  if(lastOpen!==open)for(let k=0;k<2;k++){
   const mesh=petals[k],r=k?.25:.201
   const progress=mix(open,k?0:.08,k?.68:.89)
   for(let i=0;i<8;i++){
    const a=(i+k*.5)*PI/4
    arm.position.set(r*sin(a),k?-.34:-.31,r*cos(a))
    arm.rotation.set(progress*((k?1.32:1.45)+.046*sin(3*a)),a,0,'YXZ')
    arm.updateMatrix()
    mesh.setMatrixAt(i,arm.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
  }
  lastOpen=open
  const release=mix(open,.26,1)
  u.release.value=release
  const animal=shells[index]
  animal.position.set(0,-.065+release*(.328+.026*sin(1.82*t)),release*.093)
  animal.rotation.set(-.08,.265+.195*sin(1.21*t),-.106+.055*cos(t*1.63),'YXZ')
  animal.scale.setScalar(.32+release*.61)
 }
 set(0,0)
 update(0,0,true)
 return {root,set,update}
}
