import * as T from 'three'

// Reuse the actual glazing and stone from the pinned San Francisco model.
// One independent receiver mesh keeps all lighting out of the second photo.
function receivers(scene){
 const positions=[], kinds=[]
 const transform=new T.Matrix4(), p=new T.Vector3()
 const panes={pane:1,horizon:1,fanGlass:1,night:1}
 const surfaces={
  Portico:{...panes,ashlar:2,plinth:2,base:2},
  ArcadeBay:{...panes,shadow:6},
  Dial:{ivory:3,reveal:3,night:4,shadow:4,opal:5,dial:5,cream:5}
 }
 for(const model of scene.children){
  if(!model.isInstancedMesh)continue
  const g=model.geometry, roles=surfaces[g.userData.name]
  if(!roles)continue
  for(let i=0;i<model.count;i++){
   model.getMatrixAt(i,transform)
   // Only the Market Street elevation faces the two keepers.
   // The upper lantern is split into quadrants across the four dials.
   const belfry=g.userData.name==='Dial'&&transform.elements[12]<-4
   if(transform.elements[14]<-4&&!belfry)continue
   for(const {material,start,count} of g.userData.groups){
    const kind=roles[material]
    if(!kind||(belfry&&kind!==4))continue
    for(let j=start;j<start+count;j+=3){
     if(belfry&&g.attributes.position.getY(g.index.getX(j))<23.)continue
     for(let k=0;k<3;k++){
      p.fromBufferAttribute(g.attributes.position,g.index.getX(j+k)).applyMatrix4(transform)
      positions.push(p.x,p.y,p.z)
      kinds.push(kind)
     }
    }
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('kind',new T.Float32BufferAttribute(kinds,1))
 return geometry
}

const facade=`
 varying vec3 p;
 varying float surface;
 float sq(float v){return v*v;}
 void main(){
  float x=abs(p.x),y=p.y;
  vec3 amber=vec3(1.,.42,.125);
  float level=0.;
  float cover=0.;
  if(surface<1.5||surface>5.5){
   // The ArcadeBay reveals sit just ahead of the lower glazing.
   if(surface>5.5&&(y<6.54||y>9.42))discard;
   // Light from the interior dies away at the spring of each arch.
   float room=floor((x+(x<22.?4.4:0.))/(x<22.?8.8:4.4));
   float light=.78+.22*sin(room*27.3+sign(p.x)*2.);
   float ceiling=smoothstep(2.,9.,y);
   float falloff=1.-smoothstep(x<22.?8.65:9.45,12.4,y);
   level=light*(.119+.41*ceiling)*(.62+.38*falloff);
   level*=x<22.?1.:.55;
   level*=.93+.07*cos(floor(p.x*1.32)*11.4+y*.4);
  }else if(surface<2.5){
   float d=min(abs(x-4.6),abs(x-13.8));
   level=.57*exp(-sq(d/(.75+.054*y))-.31*abs(y-2.8));
   level+=.23*exp(-sq(x-21.6)-.24*y);
  }else if(surface<3.5){
   float h=max(0.,y-16.);
   float d=min(abs(x-3.72),abs(x-1.21));
   level=1.7*exp(-sq(d/(.31+.103*h))-.28*h);
   level+=.12*exp(-.105*h);
   level+=.11*exp(-sq((y-46.)/3.))+ .14*exp(-sq((y-56.)/2.));
  }else if(surface<4.5){
   level=(y<42.?.05:y<44.?.22:1.1)*(.78+.22*cos(1.7*y));
  }else{
   // Warm the original luminous clock glass without obscuring the hands.
   level=.89;
   cover=.94;
  }
  gl_FragColor=vec4(amber*level,cover);
 }`

// The reflected sightline hits the arcade or the row of triple globe lamps.
// A wet strip across the street breaks the reflections along paving joints.
const rain=`
 varying vec3 p;
 float hash(vec2 a){
  vec3 h=fract(a.xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
 }
 float noiseAt(vec2 a){
  vec2 i=floor(a),f=fract(a);
  f=f*f*(3.-2.*f);
  float n=mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  // Average fine streaks once a pixel spans more than one ripple.
  return mix(n,.5,smoothstep(1.,3.,length(fwidth(a))));
 }
 float sq(float v){return v*v;}
 void main(){
  vec3 sight=(p-cameraPosition)/(cameraPosition.z-p.z);
  float wet=noiseAt(p.xz*vec2(.87,2.2));
  float rough=noiseAt(p.xz*vec2(1.9,5.1));
  vec2 hit=vec2(p.x,0.)+sight.xy*vec2(1.,-1.)*p.z;
  float x=abs(hit.x+(rough-.5)*1.8),y=hit.y+(wet-.5)*3.;
  float column=min(abs(x-4.6),abs(x-13.8));
  float light=.46*exp(-sq(column/.68)-sq((y-2.5)/2.7));
  float bay=x<22.?8.8:4.4;
  float dx=mod(x+(x<22.?bay*.5:.4),bay)-bay*.5;
  light+=.13*exp(-sq(dx/(.36*bay))-sq((y-8.)/4.));
  float lx=abs(p.x+sight.x*(p.z-11.57)+rough-.5);
  float lamp=min(abs(lx-14.18),min(abs(lx-32.45),abs(lx-54.84)));
  light+=1.05*exp(-sq(lamp/.68)-sq((y+11.57*sight.y-5.9)/2.6));
  vec3 color=vec3(.02,.032,.054)+vec3(1.,.49,.21)*light;
  gl_FragColor=vec4(color*(.07+1.7*wet*wet*rough),0.);
 }`

// Tiny pools of glare at the uplights and the triple-globe lamps.
// These have depth testing like the stone, so the keepers occlude them.
function halos(){
 const points=[],weights=[]
 function lamp(x,y,z,strength){
  points.push(x,y,z)
  weights.push(strength)
 }
 for(const s of [-1,1]){
  for(const x of [14.18,32.45,54.84,77.64])lamp(s*x,5.9,11.8,.6)
  for(const x of [4.6,13.8,21.6])lamp(s*x,2.82,2.55,1.1)
  for(const x of [1.21,3.72])lamp(s*x,16.48,.15,1.32)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('weight',new T.Float32BufferAttribute(weights,1))
 return new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute float weight;varying float w;
   void main(){
    w=weight;
    gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
    gl_PointSize=clamp(2080.*projectionMatrix[1][1]/gl_Position.w,8.,72.);
   }`,
  fragmentShader:`varying float w;
   void main(){
    vec2 v=gl_PointCoord-.5;
    float r=dot(v,v);
    float lamp=(4.*exp(-r*620.)+.39*exp(-r*61.)+.07*exp(-r*19.))*w;
    gl_FragColor=vec4(vec3(1.,.48,.18)*lamp,1.);
   }`
 }))
}

// Keep the broken pearl silhouetted against sky. Hide the peak flag and the
// back of the bay-facing sign just for this photo. Alternate index buffers
// leave the original draw groups, attributes and later projections untouched.
function sightline(scene){
 const changes=[]
 for(const model of scene.children){
  if(!model.isInstancedMesh)continue
  const g=model.geometry, name=g.userData.name
  if(name==='OldGlory'||name==='ball'){
   const matrix=new T.Matrix4()
   for(let i=0;i<model.count;i++){
    model.getMatrixAt(i,matrix)
    if(matrix.elements[13]<77||matrix.elements[13]>78||matrix.elements[12]!==0)continue
    const normal=matrix.clone(),hidden=new T.Matrix4().makeTranslation(0,-60,-5.43)
    changes.push(clear=>{
     model.setMatrixAt(i,clear?hidden:normal)
     model.instanceMatrix.needsUpdate=true
    })
   }
  }
  if(name!=='StreetFinish'&&name!=='Dial')continue
  const original=g.index, cropped=original.clone()
  const position=g.attributes.position
  for(const {material,start,count} of g.userData.groups){
   const sign=name==='StreetFinish'&&(material==='iron'||material==='rail')
   const mast=name==='Dial'&&material==='ivory'
   if(!sign&&!mast)continue
   for(let i=start;i<start+count;i+=3){
    const vertex=original.getX(i)
    // The letters and supports use the two faces of the same roof truss.
    if(sign&&Math.abs(position.getZ(vertex)+38.93)>.35)continue
    if(mast&&position.getY(vertex)<33.9)continue
    cropped.setX(i+1,vertex)
    cropped.setX(i+2,vertex)
   }
  }
  changes.push(clear=>g.setIndex(clear?cropped:original))
 }
 return clear=>changes.forEach(apply=>apply(clear))
}

export function makeWaterfront(world){
 const root=new T.Group()
 root.name='Market Street • blue hour'
 const coating={
  transparent:true,depthWrite:false,blending:T.CustomBlending,
  blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  polygonOffset:true,polygonOffsetFactor:-.25,polygonOffsetUnits:-3
 }
 const wall=new T.Mesh(receivers(world.s),new T.ShaderMaterial({...coating,
  vertexShader:`attribute float kind;varying float surface;varying vec3 p;
   void main(){surface=kind;p=position;gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));}`,
  fragmentShader:facade
 }))
 const street=new T.PlaneGeometry(200,68).rotateX(-Math.PI/2).translate(0,.02,34)
 const puddles=new T.Mesh(street,new T.ShaderMaterial({...coating,
  vertexShader:`varying vec3 p;
   void main(){p=position;gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));}`,
  fragmentShader:rain
 }))
 root.add(wall,puddles,halos())
 root.clearSightline=sightline(world.s)
 return root
}
