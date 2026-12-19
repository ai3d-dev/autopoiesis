import {projectionArt} from './projection-art.js'
import * as T from 'three'
import {createAnchor,resolveAnchor,presetsFor,exportProjectionMaps} from './vendor/player.mjs'
import {tides} from './boughs.js'

const glow={transparent:true,blending:T.AdditiveBlending,depthWrite:false}
const vertexShader=`varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`

// Draw a branching capillary map once. Light flows along it in the façade shader.
function sapwood(){
 const paper=document.createElement('canvas')
 paper.width=2048;paper.height=784
 const g=paper.getContext('2d')
 g.translate(1024,782);g.scale(10,-10)
 g.lineCap='round'
 let seed=32
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 function shoot(x,y,a,l,w,n){
  const dx=l*Math.cos(a),dy=l*Math.sin(a),curl=(rand()-.5)*.48
  const endX=x+dx,endY=y+dy
  g.beginPath();g.moveTo(x,y)
  g.bezierCurveTo(x+dx*.36+dy*curl,y+dy*.36-dx*curl,endX-dx*.38-dy*curl,endY-dy*.38+dx*curl,endX,endY)
  g.strokeStyle='#ffffff35';g.lineWidth=w*3.6;g.stroke()
  g.strokeStyle='#fff';g.lineWidth=w;g.stroke()
  if(n>0){
   shoot(endX,endY,a+(rand()-.5)*.66,l*.73,w*.71,n-1)
   shoot(endX,endY,a+(rand()<.5?1:-1)*(.36+rand()*.92),l*.59,w*.62,n-1)
  }
 }
 for(const side of [-1,1]){
  let y=11
  for(let i=0;i<18;i++){
   const x=6*i*side
   const ny=11+Math.sin(i*.88)*1.3
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2*side,y+.45,x+6*side,ny)
   g.strokeStyle='#fffc';g.lineWidth=.36;g.stroke()
   y=ny
   for(const dir of [-1,1])shoot(x+6*side,y,dir*(1.55+rand()-.5),2.5+rand()*2.5,.24,4)
  }
  for(let j=0;j<13;j++)shoot(0,10+j*4.3,side<0?2.35:.78,2.8,.31,4)
  shoot(0,11,1.57+side*.07,19,.52,5)
 }
 return new T.CanvasTexture(paper)
}

// Curved, tapering ribbons share one mesh. The veins unfurl from the pearl.
function sprout(i){
 const xyz=[],uv=[],indices=[]
 function stem(x,y,dx,dy,bow,width,leaf=false){
  const start=xyz.length/3
  const len=Math.hypot(dx,dy)
  for(let j=0;j<=20;j++){
   const f=j/20
   const b=bow*Math.sin(Math.PI*f),r=width*(leaf?Math.sin(Math.PI*f)**.75:1-f*.84)
   for(const side of [-1,1]){
    const k=(b+r*side)/len
    const px=x+dx*f-k*dy,py=y+dy*f+k*dx
    xyz.push(px,py,.24*Math.sin(f*3.14)+.03*px)
    uv.push(Math.hypot(px,py),leaf?1:0)
   }
   if(j){
    const a=start+2*j
    indices.push(a-2,a-1,a+1,a-2,a+1,a)
   }
  }
 }
 for(const side of [-1,1]){
  stem(0,-1.25,0,4.4,side*1.48,.2)
  stem(0,-1.25,0,3.65,side*.99,.19,true)
  for(let j=0;j<3;j++){
   const x=(3.1+j*1.21)*side,y=5.9-j*2.3+.48*Math.sin(i*3+j)
   stem(0,-1.2,x,y,-side*1.06,.17)
   stem(x*.52+side*.88,y*.5-1.2,x*.48-side*.86,y*.5,side*.39,.4,true)
   stem(0,-.4,(1.25+j*1.5)*side,-5.9+j*1.31,side*(.28+j*.19),.165)
  }
  stem(0,-1.45,.11*side,-5.65,-side*.36,.115)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
 const state=new T.Vector3()
 const mat=new T.ShaderMaterial({...glow,side:T.DoubleSide,forceSinglePass:true,uniforms:{state:{value:state},hue:{value:new T.Color(tides[i].color)}},
 vertexShader:`varying vec2 v;uniform vec3 state;
 void main(){
  v=uv;
  vec3 p=position;
  float grow=state.y;
  p.x*=.73+.45*grow+.025*sin(state.x*2.+uv.x);
  p.y*=.86+.28*grow;
  p.x+=.05*p.y*sin(state.x*1.7+.41*p.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec2 v;uniform vec3 state,hue;
 void main(){
  float pulse=.5+.5*cos(v.x*1.35-state.x*3.3);
  float sap=1.-smoothstep(state.y*8.-.35,state.y*8.+.35,v.x);
  vec3 tint=mix(hue,vec3(1.),.18*v.y);
  vec3 color=mix(tint,vec3(1.45,1.12,.66),sap);
  gl_FragColor=vec4(color*(.45+state.z*.25+pulse*pulse*.58),1.);
 }`})
 const root=new T.Mesh(g,mat)
 const pearl=new T.Mesh(new T.SphereGeometry(.67,16,10),new T.MeshBasicMaterial({color:new T.Color(2,1.65,.98),fog:false}))
 pearl.position.set(0,.48,.31);root.add(pearl)
 const points=[]
 for(let j=0;j<43;j++)points.push(Math.sin(j*4.8)*((j*71)%19)*.48,(j*13%43)/43,j*.7)
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const flies=new T.Points(dust,new T.ShaderMaterial({...glow,uniforms:mat.uniforms,
 vertexShader:`uniform vec3 state;varying float blink;
 void main(){
  float t=state.x,phase=position.z;
  float life=fract(position.y+t*.12);
  float y=life*(15.+state.y*11.)-5.;
  blink=sin(life*3.14159)*(.55+.45*sin(phase+t*3.));
  vec3 p=vec3(position.x*(.75+state.y*.53)+sin(phase+t+y*.38),y,1.+cos(phase+t));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  gl_PointSize=1.+blink*6.;
 }`,
 fragmentShader:`varying float blink;
 void main(){float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(2.3,1.68,.94)*blink*(1.-smoothstep(.02,.49,r)),1.);}`}))
 flies.frustumCulled=false;root.add(flies)
 return {root,state,pearl,pos:new T.Vector2(),pulse:new T.Vector3()}
}

export function lighthouse(world,source){
 const {s,c}=world
 const panel=presetsFor(source).find(p=>p.id==='facade')
 const frame=resolveAnchor(source,createAnchor(source,panel.anchor))
 const {mask,features}=exportProjectionMaps(world,source.recipe,{frame,width:1536,height:588,...panel.mapping})
 const marks=[0,1,2].map(sprout)
 const vectors=()=>({value:marks.map(()=>new T.Vector3())})
 const u={artPulse:{value:new T.Vector3(0,0,4)},artActive:{value:0},artTouch:{value:new T.Vector3()},artLayers:vectors(),artColors:vectors(),
  occlusion:{value:new T.CanvasTexture(mask)},stone:{value:new T.CanvasTexture(features)},veins:{value:sapwood()},
  spot:{value:new T.Vector2()},t:{value:0},dawn:{value:0},lightLevel:{value:1},roots:{value:marks.map(m=>m.pulse)}}
 const wall=new T.Mesh(new T.PlaneGeometry(...[frame.right,frame.up].map(v=>Math.hypot(...v))),new T.ShaderMaterial({
  ...glow,uniforms:u,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,vertexShader,
  fragmentShader:`varying vec2 v;
    uniform vec2 spot;
    uniform vec3 roots[3];
    uniform sampler2D occlusion,stone,veins;
    uniform float t,dawn,lightLevel,artActive;
    ${projectionArt}
    void main(){
     float lit=texture2D(occlusion,v).g;
     if(lit<.001)discard;
     vec2 p=(v-.5)*vec2(205.,78.5)+vec2(0.,39.);
     if(artActive>.5){
      float masonry=texture2D(stone,v).g;
      float bevel=length(vec2(dFdx(masonry),dFdy(masonry)));
      gl_FragColor=vec4(projectedArt(p,t,bevel)*lit*.76,1.);
      return;
     }
     float d=length(p-spot);
     float k=sin(p.y*.58+cos(p.x*.37+t)*1.8+t*1.27)+.75*cos(.74*p.x+sin(p.y*.34-t)+t*1.21);
     float network=pow(1.-abs(k)*.54,8.);
     vec3 lagoon=vec3(.055,.57,.66),mint=vec3(.41,1.42,1.27),gold=vec3(1.86,1.48,.96);
     vec3 nacre=mix(mint,vec3(1.08,.62,1.7),.5+.5*sin(p.x*.17+p.y*.34+1.51*t+k));
     vec3 beam=(lagoon+nacre*network)*(.32+1.14*exp(-d*d*.004))*(1.-smoothstep(8.,20.,d));
     float sap=texture2D(veins,v).g;
     float edge=length(vec2(dFdx(texture2D(stone,v).g),dFdy(texture2D(stone,v).g)));
     vec3 color=beam*(1.-dawn)+lagoon*.035;
     float swell=0.,wake=0.;
     for(int i=0;i<3;i++){
      vec3 src=roots[i];
      float dist=length(p-src.xy);
      color+=nacre*exp(-dist*dist*.032)*(.23+.1*sin(t*2.6+float(i)*1.8));
      if(src.z<0.)continue;
      float front=src.z*39.-dist-.9*k;
      float alive=smoothstep(-2.,2.,front);
      float crest=exp(-front*front*.026)+.56*pow(.5+.5*cos(front*.17),12.);
      swell=max(swell,alive*crest);
      wake=max(wake,alive);
     }
     float trace=sap+.54*min(edge*7.,1.);
     color+=wake*(nacre*(.036+trace*.55)+lagoon*network*.39);
     color+=swell*(gold*(trace+.31*network)+nacre*.29);
     color+=dawn*(nacre*(.11+.43*network)+gold*trace*.29);
     gl_FragColor=vec4(color*lit*(.50-.22*dawn)*lightLevel,1.);
    }`
 }))
 wall.position.fromArray(frame.center)
 const group=new T.Group()
 group.add(wall)
 group.visible=false
 s.add(group)
 const aim=new T.Vector2(),pick=new T.Raycaster()
 const plane=new T.Plane(new T.Vector3(0,0,1),-frame.center[2])
 const spot=new T.Vector3()
 const reticle=new T.Mesh(new T.PlaneGeometry(29,29),new T.ShaderMaterial({...glow,vertexShader,
  fragmentShader:`varying vec2 v;
   void main(){
    vec2 p=(v-.5)*29.;
    float r=length(p);
    float ray=exp(-abs(p.x*p.y)*6.-r*.72);
    vec3 color=vec3(1.8,1.58,1.2)*(ray+exp(-r*r*1.8));
    color+=vec3(.28,.88,.95)*(.28*exp(-r*r*.03)+.39*exp(-abs(r-9.)*4.));
    gl_FragColor=vec4(color,1.);
   }`}))
 group.add(reticle)
 const seeds=[[-54,10.7],[0,36.19],[54,10.7]]
 marks.forEach(m=>group.add(m.root))
 function reset(round){
  u.artActive.value=0
  group.visible=false
  aim.set(0,-.14)
  marks.forEach((m,i)=>{
   let [x,y]=seeds[i]
   if(round&&i!==1)x=Math.sign(x)*(42+Math.random()*23)
   m.pos.set(x,y)
   m.root.position.set(x,y,frame.center[2]+.55)
   m.pulse.set(x,y,-1)
   m.progress=0;m.lit=false
  })
 }
 function update(t,dt,dawn,discover,searching=false,level=1){
  u.artActive.value=0
  u.lightLevel.value=level
  group.visible=true
  c.updateMatrixWorld()
  pick.setFromCamera(aim,c)
  pick.ray.intersectPlane(plane,spot)
  reticle.position.copy(spot);reticle.position.z+=1.2
  reticle.rotation.z=t*.32
  reticle.visible=searching
  const light=u.spot.value.set(spot.x,spot.y)
  u.t.value=t;u.dawn.value=dawn
  marks.forEach((m,i)=>{
   const distance=light.distanceTo(m.pos)
   const active=distance<9.6
   if(!m.lit&&searching){
    m.progress=T.MathUtils.clamp(m.progress+dt*(active?1.48:-1.13),0,1)
    if(m.progress>=1){
     m.lit=true;m.pulse.z=0
     discover(marks.filter(a=>a.lit).length,i)
    }
   }else if(m.lit)m.pulse.z+=dt
   const near=1-T.MathUtils.smoothstep(distance,8,26)
   m.state.set(t+i*1.9,m.progress,near)
   m.root.visible=searching;m.pearl.scale.setScalar(1+.22*Math.sin(t*3.6+i*2)+.43*near)
   m.root.scale.setScalar(1+.05*Math.sin(t*2.5+i)+.29*m.progress)
  })
 }
 function hint(){
  const i=marks.findIndex(m=>!m.lit)
  return ['Hold your light over the sprout on the left wing.',
   'Shine your light on the sprout at the clock.',
   'Hold your light over the sprout on the right wing.'][i]??'Follow the light through the stone.'
 }
 const sideRoots=()=>[marks[0].pos.x,marks[2].pos.x]
 return {reset,update,aim,group,hint,sideRoots,art:u}
}
