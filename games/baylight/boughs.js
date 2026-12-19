import * as T from 'three'

// Lay out the two banks on the clock plane, then pull their tips along
// sightlines to different depths. Only one eye can close both pairs of buds.
export const dialY=36.19
const V=(x,y,z)=>new T.Vector3(x,y,z)
const {sin,cos,PI}=Math
const radius=10.9
export const tides=[
 {name:'Moon tide',color:0x69ffec,story:'A calf follows its mother.',seed:'an otter’s whistle that calls a lost whale calf through the fog'},
 {name:'Sun tide',color:0xffbf57,story:'A shoal turns to gold.',seed:'a pocket mirror that steers a shoal of gold past the last ferry'},
 {name:'Orchid tide',color:0xeaa0ff,story:'The jellyfish have bloomed.',seed:'a music box whose turning key brings a bloom of jellyfish into the streetlights'}
]

export function makeBoughs(){
 const root=new T.Group()
 root.name='The clock garden'
 const buds=[[],[]],stones=[],tips=[],motes=[]
 const bases={value:new T.Vector2()}
 // The side sprouts move when the puzzle is replayed. Only bend the
 // wood nearest the facade, keeping both pairs of buds on their rays.
 const anchor=`uniform vec2 bases;
  vec3 anchored(vec3 p){
   p.x+=smoothstep(31.,52.,abs(p.x))*(p.x<0.?bases.x:bases.y);
   return p;
  }`
 const u={bases,time:{value:0},growth:{value:0},nearby:{value:0},opening:{value:0},tint:{value:new T.Color()}}
 const pos=[],attr=[],index=[]
 // A single mesh carries the grain, cambium, filaments and folded leaves.
 function tube(path,n,m,width,start,end,kind,flat=1){
  let normal=V(0,0,1)
  for(let i=0;i<=n;i++){
   const t=i/n,p=path(t),d=path(Math.min(1,t+.002)).sub(path(Math.max(0,t-.002))).normalize()
   const x=V().crossVectors(normal,d).normalize()
   normal=V().crossVectors(d,x).normalize()
   for(let j=0;j<=m;j++){
    const a=j*2*PI/m, r=width(t)*(kind===0?1+.11*sin(5*a+t*14):1)
    const k=pos.length/3
    const q=p.clone().addScaledVector(x,r*cos(a)).addScaledVector(normal,r*flat*sin(a))
    pos.push(...q);attr.push(start+t*(end-start),a,t,kind)
    if(i&&j)index.push(k-m-2,k-1,k,k,k-m-1,k-m-2)
   }
  }
 }
 for(const [i,side] of [-1,1].entries()){
  const depth=i===0?108:66
  const at=(x,y,d=depth)=>V(x*side*d/140,dialY+y*d/140,140-d)
  const bend=new T.CatmullRomCurve3([V(54*side,10.7,1.79),at(47,-22,123),at(37,-14,depth+13),
   at(24,-12,depth+6),at(16,-5,depth),at(radius,0)])
  const trunk=t=>bend.getPoint(t).add(V(.6*sin(14*t),1.45*sin(10*t+i),1.7*sin(9*t)).multiplyScalar(sin(PI*t)))
  tube(trunk,88,19,t=>(1.31-.71*t)*(1+.15*sin(24*t))*Math.min(1,t*11+.08),0,.52,0)
  // The long tendrils hang down from the roots like strings of seed pods.
  for(let j=0;j<17;j++){
   const f=.26+j*.042,base=trunk(f),length=(4.5+3.8*sin(j*13.82))*(1-f*.64)
   const strand=t=>base.clone().add(V(side*(.24*sin(t*5+j)+1.42*t*t),-length*t,t*.61))
   tube(strand,14,5,t=>.085-.056*t,f*.48,f*.48+.23,1)
   for(let k=0;k<4;k++){
    const p=strand(.48+.17*k)
    motes.push(...p,.19+.09*sin(j+k),f*.48+.23)
   }
   const start=trunk(f)
   const height=3.1+2.5*sin(j*3.27+.63)
   const shoot=t=>start.clone().add(V(side*t*3.3,height*t*t+.9*sin(t*3),1.2*t*sin(13*j)))
   tube(shoot,16,6,t=>.125*(1-t*.89),f*.48,f*.48+.2,0)
   for(let k=0;k<5;k++){
    const p=shoot(.34+.16*k)
    const leaf=t=>p.clone().add(V(side*t*(k%2?1.7:-.49),t*(k%2?.6:1.84)+.27*sin(t*4),.46*t))
    tube(leaf,9,6,t=>sin(t*PI)*.39,f*.48+.12,f*.48+.25,2,.33)
   }
  }
  for(const sign of [-1,1]){
   const arc=t=>at(radius*cos(t*PI/2),sign*radius*sin(t*PI/2))
   tube(arc,45,12,t=>(1.03-.69*t)*depth/140,.50,.96,0)
   for(let j=0;j<3;j++){
    const winding=t=>{
     const a=t*PI/2, angle=11*t+2*PI*j/3, w=radius+(.98-.64*t)*cos(angle)
     const p=at(w*cos(a),sign*w*sin(a))
     p.z+=(.95-.6*t)*depth/140*sin(angle)
     return p
    }
    tube(winding,52,6,t=>(.14-.08*t)*depth/140,.5,.96,1)
   }
   const tip=arc(1)
   buds[i].push(tip)
   const pearl=new T.Mesh(new T.SphereGeometry(.78*depth/140,24,16),new T.MeshBasicMaterial({fog:false}))
   pearl.position.copy(tip);tips.push(pearl);root.add(pearl)
   // Alternate little unfurling fronds with the long, curled outer shoots.
   for(let j=0;j<10;j++){
    const a=(j+.64)*PI/21,h=(j%3===0?5.1:2.7)*(1-j*.045)
    const frond=t=>{
     const r=radius+h*sin(t*1.95),b=a+t*t*.17
     const p=at(r*cos(b),sign*r*sin(b))
     p.z+=t*1.6*sin(12*a)
     return p
    }
    const born=.49+a*.27
    tube(frond,14,6,t=>.17*(1-.94*t)*depth/140,born,born+.12,1)
    for(let l=0;l<3;l++){
     const f=.24+l*.23,base=frond(f)
     const leaf=t=>base.clone().addScaledVector(V(side*cos(a+.59),sign*sin(a+.59),.45),t*h*.57*depth/140)
      .addScaledVector(V(side*sin(a),-sign*cos(a),.25),sin(1.85*t)*(l===1?1:-1)*depth/140)
     tube(leaf,9,6,t=>sin(t*PI)*.45*depth/140,born+.03,born+.15,2,.28)
    }
    if(j%3===0)stones.push(frond(1))
   }
   for(let j=0;j<4;j++){
    const stem=t=>{
     const p=trunk(t)
     p.y+=sign*(2.4+.56*j)*sin(t*PI)*sin(t*(7+j)+j*.9)
     p.z+=sign*1.32*cos(t*8+j)*sin(PI*t)
     return p
    }
    tube(stem,68,7,t=>((j===0?.19:.58)-.12*t)*Math.min(1,t*12+.03),0,.51,j===0?1:0)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('pattern',new T.Float32BufferAttribute(attr,4))
 geo.setIndex(index);geo.computeVertexNormals()
 root.add(new T.Mesh(geo,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:u,
  vertexShader:anchor+`attribute vec4 pattern;varying vec4 v;varying vec3 n;
   void main(){v=pattern;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(anchored(position),1.);}`,
  fragmentShader:`uniform float time,growth,nearby;uniform vec3 tint;varying vec4 v;varying vec3 n;
   void main(){
    if(v.x>growth)discard;
    float curve=sin(v.y*9.+15.*v.z+1.75*sin(16.*v.z)+.16*cos(v.z*76.+v.y*3.));
    float sap=pow(.5+.5*cos(26.*v.x-time*2.35),5.);
    float silk=pow(.5+.5*curve,5.);
    float front=1.-smoothstep(0.,.07,growth-v.x);
    float rim=pow(1.-abs(normalize(n).z),2.);
    vec3 copper=vec3(1.,.54,.15),aqua=vec3(.08,.81,.75);
    vec3 deep=vec3(.014,.067,.083)*(.7+.37*curve)+aqua*(silk*.094+rim*.09);
    vec3 light=mix(copper,tint,.15+nearby*.81);
    if(v.w>.5)deep=light*(.30+.5*sap);
    if(v.w>1.5)deep=mix(aqua,tint,v.z)*(.15+.28*sap+.23*nearby)*(.27+.74*v.z)+vec3(.04,.03,.08)+rim*light*.27;
    gl_FragColor=vec4(deep+light*(.052+nearby*.23)*silk+front*vec3(1.5,1.2,.8),1.);
   }`
 })))
 const jewels=new T.InstancedMesh(new T.SphereGeometry(.22,10,8),new T.MeshBasicMaterial({color:0xffdea7}),stones.length)
 stones.forEach((p,i)=>jewels.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,p.z)))
 root.add(jewels)
 // Pearly plankton suspended in front of the tower, in the same coordinates
 // as the hanging beads. They appear in the wake of the growing branches.
 const beadCount=motes.length/5
 for(let j=0;j<265;j++){
  const x=sin(j*73.2),a=j*1.45
  motes.push(37*x,dialY+15*cos(a)+9*sin(a*2.38),40+29*cos(j*4.43),.04+.064*(1+sin(j*3.5)),.9-.63*Math.abs(x))
 }
 const dust=new T.BufferGeometry(),lights=[],glow=[]
 for(let i=0;i<motes.length;i+=5){
  lights.push(...motes.slice(i,i+3))
  glow.push(motes[i+3],motes[i+4])
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(lights,3))
 dust.setAttribute('spark',new T.Float32BufferAttribute(glow,2))
 root.add(new T.Points(dust,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
  vertexShader:anchor+`attribute vec2 spark;uniform float time,growth;varying float power;
   void main(){
    vec3 p=position;
    float a=time*1.3+p.x*.81+p.z;
    if(gl_VertexID<${beadCount})p=anchored(p);else p+=vec3(.54*sin(a),.68*sin(a*.7),0.);
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    power=smoothstep(spark.y,spark.y+.11,growth)*(.61+.39*cos(a));
    gl_PointSize=clamp(spark.x*1700.*projectionMatrix[1][1]/-v.z,2.,30.);
   }`,
  fragmentShader:`varying float power;uniform vec3 tint;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(tint+vec3(.72,.45,.22),power*(exp(-17.*d*d)*.25+exp(-d*15.)*2.));
   }`
 })))
 // Light on the clock becomes a radial iris. The opening is behind the
 // nearer branches so the whale can swim forward out of the clock face.
 const iris=new T.Mesh(new T.PlaneGeometry(32,32),new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;void main(){p=(uv-.5)*32./10.9;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,nearby,growth,opening;uniform vec3 tint;varying vec2 p;
   void main(){
    float r=length(p),a=atan(p.y,p.x);
    float ticks=pow(.5+.5*cos(a*60.),9.);
    float edge=exp(-abs(r-.9)*96.)+ticks*exp(-abs(r-.829)*24.);
    float fib=pow(.5+.5*sin(104.*a+2.*sin(13.*a+8.*r-time)+6.*r),3.);
    float rays=.14+.36*fib+.21*sin(38.*r-2.3*time+4.*sin(8.*a))+pow(.5+.5*sin(37.*a+sin(a*7.)*9.),7.);
    float focus=pow(nearby,5.);
    float pupil=.24+.47*opening;
    vec3 eye=mix(tint,vec3(.36,.34,.98),smoothstep(.35,.88,r))*rays*.76;
    eye+=vec3(1.,.83,.53)*exp(-abs(r-pupil)*38.);
    eye*=smoothstep(pupil-.04,pupil+.02,r);
    eye+=tint*exp(-r*8.)*opening;
    float mask=smoothstep(.56,1.,growth)*(1.-smoothstep(.85,.99,r));
    float cover=mask*max(focus*.89,opening);
    vec3 ring=mix(vec3(1.,.72,.32),tint,nearby)*edge;
    gl_FragColor=vec4(mix(ring,eye+ring,cover),max(cover,min(1.,edge)*(.24+focus)*growth));
   }`
 }))
 iris.position.set(0,dialY,1.85)
 root.add(iris)
 const projected=buds.map(pair=>pair.map(()=>V()))
 function error(camera){
  camera.updateMatrixWorld()
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)projected[i][j].copy(buds[i][j]).project(camera)
  // Separation relative to one focal length is invariant under resizing.
  return Math.max(...projected[0].map((a,j)=>{
   const b=projected[1][j]
   return Math.hypot((a.x-b.x)*camera.aspect,a.y-b.y)*Math.tan(camera.fov*PI/360)
  }))
 }
 function update(t,growth,nearby,opening,tide){
  root.visible=growth>0
  u.time.value=t;u.growth.value=growth;u.nearby.value=nearby;u.opening.value=opening
  u.tint.value.set(tides[tide].color)
  jewels.visible=growth>=1
  for(const pearl of tips){
   pearl.scale.setScalar(T.MathUtils.smoothstep(growth,.93,1)*(.97+.27*nearby))
   pearl.material.color.setRGB(2,1.47,.68).lerp(u.tint.value,nearby*.75).multiplyScalar(1+nearby)
  }
 }
 root.visible=false
 function bindRoots(left,right){bases.value.set(left+54,right-54)}
 return {root,error,update,bindRoots}
}
