import * as T from 'three'

// San Francisco and the lagoon share one set of sculpted parts. The skyline
// uses a separate moonlit finish, without the lake, terrain or second sky.
export const contactTime=3.84
const partsInSky=new Set(['trunk','buttress','branch','shelter','liana','crown','veil','pedicel','lantern'])
const pigments=[0x66ffee,0xffbe59,0xff92ed]
const {sin,cos}=Math

// A rigid descent. The feet enter the water a little before the last
// centimetres of travel. No scale, shear or squash is applied to the tree.
export function altitude(t){
 const u=T.MathUtils.clamp((t-1.03)/(contactTime-1.03),0,1)
 return 252*Math.pow(1-u*u,1.48)
}

// Bake the authored face materials into attributes. At a seam duplicate only
// those vertices belonging to more than one finish, preserving smooth normals.
function geometry(part,recipe){
 const {name,position,normal,color,index,faceMaterials}=part
 const g=new T.BufferGeometry()
 const materials=recipe.slots[name]?.map(key=>{
  const p=recipe.materials[key]
  const [tint,strength=0]=Array.isArray(p)?p:[p]
  return [...new T.Color(tint),strength]
 })
 const pos=[],norm=[],pigment=[],tint=[],elements=[]
 const map=new Map()
 for(let i=0;i<index.length;i++){
  const j=index[i],slot=faceMaterials?.[Math.floor(i/3)]??0,key=j*8+slot
  let at=map.get(key)
  if(at===undefined){
   at=pos.length/3
   map.set(key,at)
   for(let k=j*3;k<j*3+3;k++){
    pos.push(position[k]);norm.push(normal[k]);pigment.push(color?.[k]??1)
   }
   // Every group in this pinned crown contains a 4×8 interior followed
   // by ten compound fronds. Narrow the interior to show the undersides
   // of the overlapping leaves from this low, distant street camera.
   if(name==='crown'&&j%342<32){
    const centre=(j-j%342+32)*3
    for(let k=0;k<3;k++){
     const a=position[centre+k]
     pos[at*3+k]=a+(position[j*3+k]-a)*(.45+.11*sin(j*13.))
     pigment[at*3+k]*=1.28
    }
   }
   tint.push(...(materials?.[slot]??[1,1,1,0]))
  }
  elements.push(at)
 }
 for(const [name,data,n] of [['position',pos,3],['normal',norm,3],['pigment',pigment,3],['finish',tint,4]]){
  g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 }
 g.setIndex(elements)
 return g
}

function surface(name,uniforms){
 const leaf=name==='crown',pendant=name==='veil'
 return new T.ShaderMaterial({
  side:T.DoubleSide,uniforms,
  defines:{LEAF:+leaf,VEIL:+pendant,WOOD:+['trunk','buttress','branch','pedicel'].includes(name)},
  vertexShader:`
   attribute vec4 finish;
   attribute vec3 pigment;
   uniform float t,age;
   varying vec3 tree,normalTree,base,shade;
   varying float candle;
   void main(){
    mat3 a=mat3(instanceMatrix);
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    #if VEIL == 1
     float endWeight=smoothstep(.0,25.,-position.y);
     float wake=age<0.?0.:sin(5.*age)*exp(-age*1.18);
     p.x+=endWeight*(.65*sin(.71*t+p.z*.16+p.y*.11)+wake*2.4);
     p.z+=endWeight*.54*cos(.53*t+p.x*.11);
    #endif
    tree=p;
    normalTree=normalize(a*(normal/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2]))));
    base=instanceColor*finish.rgb;
    shade=pigment;
    candle=finish.a;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform float t,age;
   uniform vec3 tide;
   varying vec3 tree,normalTree,base,shade;
   varying float candle;
   void main(){
    vec3 p=tree;
    vec3 n=normalize(normalTree);
    if(!gl_FrontFacing)n=-n;
    vec3 key=normalize(vec3(-.83,.62,-.24));
    float moon=max(0.,dot(n,key));
    float edge=1.-abs(n.z);
    float radial=length(p.xz);
    float crest=age*75.-p.y-.23*radial;
    float awake=smoothstep(-17.,6.,crest);
    float pulse=exp(-.007*crest*crest);
    float grain=sin(p.y*.35+p.x*.54+2.*cos(p.z*.41));
    vec3 light=vec3(.15,.24,.48)+moon*vec3(.73,.92,1.25);
    vec3 c=base*shade*light;
    #if LEAF == 1
     // The exposed tips catch sky light. Inner leaf layers stay cool.
     float exposed=smoothstep(57.,109.,p.y+.22*radial+3.7*grain);
     float wash=smoothstep(-12.,16.,p.y-86.+.56*abs(p.x));
     float sun=abs(dot(n,key))*(.39+.61*exposed);
     float patchiness=.68+.2*grain+.15*cos(.37*p.x+.18*p.y+p.z*.23);
     c=base*shade*(vec3(.19,.41,.45)+vec3(.87,.99,1.25)*sun)*patchiness;
     // Deep nested fans shade one another. A long grazing light comes
     // from the left of the clock where the full moon sits.
     float high=smoothstep(75.,111.,p.y-.31*p.x);
     float glade=.67+.19*sin(.21*p.z+.31*p.x+.46*p.y)+.14*cos(.42*p.x-.24*p.y+1.1);
     float opening=smoothstep(-.1,.7,n.y*.54+.7*glade);
     c*=mix(vec3(.20,.29,.46),vec3(1.18,1.03,.96),high*.82+.18*opening)*(.46+.72*glade);
     c+=shade.b*vec3(.006,.025,.069)*(.6+edge);
     c+=vec3(.071,.14,.17)*high*high*sun*sun*opening;
     c*=.45+.38*wash+.34*exposed;
     c+=vec3(.018,.031,.054)*edge*edge*sun;
     c+=tide*(pulse*.16+.013*awake)*shade.g;
    #elif WOOD == 1
     // Alternating bark furrows follow the spiral around the heartwood.
     float knot=sin(p.x*.63+p.z*.57+.9*sin(p.y*.23));
     float x=atan(p.x,p.z)*44.+knot*1.73+p.y*.22;
     float rib=sin(x+.8*sin(2.3*x+grain));
     float lines=.7+.16*rib+.09*sin(3.2*x+2.*knot);
     c*=lines;
     float cool=1.-smoothstep(8.,48.,radial);
     float caustic=.5+.5*sin(p.y*.52+grain*1.3-t*1.32);
     c+=vec3(.007,.043,.076)*cool*(.27+caustic*.87)*(.72+.32*n.x);
     float streak=pow(max(0.,cos(x*.39+grain*.54)),12.);
     c+=tide*(.08+.92*streak)*(.036*awake*caustic+.39*pulse);
     float distanceToLamp=abs(radial-12.);
     float spiral=atan(p.x,p.z)-(.58+.375*(p.y-17.));
     float lightPool=exp(-1.41*(1.-cos(spiral)));
     c+=vec3(.35,.124,.034)*exp(-distanceToLamp*.52)*smoothstep(11.,18.,p.y)*(1.-smoothstep(47.,54.,p.y))*awake*lightPool;
    #endif
    float wave=.73+.27*sin(2.8*t+p.y*.55+p.x*.22);
    c+=base*candle*(.16+shade)*(.22+1.09*awake+.93*pulse)*wave;
    float air=.34*(1.-smoothstep(-70.,5.,p.z));
    c=mix(c,vec3(.059,.112,.25),air);
    c+=vec3(.013,.028,.057)*(1.-smoothstep(0.,20.,p.y));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
}

function sparkle(list,uniforms){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(o=>o.p.toArray()),3))
 g.setAttribute('colour',new T.Float32BufferAttribute(list.flatMap(o=>o.c.toArray()),3))
 g.setAttribute('width',new T.Float32BufferAttribute(list.map(o=>o.size),1))
 const mat=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float age,t,pixels;
   attribute float width;
   attribute vec3 colour;
   varying vec3 tint;
   void main(){
    float rise=age*75.-position.y-.23*length(position.xz);
    float energy=.21+smoothstep(-14.,6.,rise)+.55*exp(-.007*rise*rise);
    tint=colour*energy*(.83+.17*sin(2.73*t+position.x*3.5));
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(pixels*width*projectionMatrix[1][1]/max(1.,-p.z),2.,105.);
   }`,
  fragmentShader:`
   varying vec3 tint;
   void main(){
    vec2 xy=gl_PointCoord-.5;
    float d=dot(xy,xy);
    gl_FragColor=vec4(tint,.18*exp(-d*16.)+.31*exp(-d*93.)+.79*exp(-d*580.));
    #include <colorspace_fragment>
   }`
 })
 const points=new T.Points(g,mat),size=new T.Vector2()
 points.onBeforeRender=r=>{uniforms.pixels.value=r.getDrawingBufferSize(size).y}
 return points
}

// Water thrown up where the buttresses land. The spray falls back under
// gravity and disappears below the quay rather than looping in mid-air.
function spray(uniforms){
 const g=new T.BufferGeometry(),points=[]
 for(let i=0;i<1640;i++){
  const a=2.39996323*i,r=28+17*sin(i*7.2),v=13+7*cos(i*31.7)
  points.push(cos(a)*r,v,sin(a)*r)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const m=new T.ShaderMaterial({
  uniforms,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float age,pixels;
   varying float alpha;
   void main(){
    float u=max(0.,age+.08-.19*fract(.37*position.x));
    vec3 p=position;
    p.xz+=normalize(p.xz)*(u*26.);
    p.y=position.y*u-9.4*u*u;
    alpha=smoothstep(0.,.23,u)*(1.-smoothstep(.32,2.,u))*smoothstep(0.,2.,p.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=max(1.,pixels*.0084*fract(7.3*position.z));
   }`,
  fragmentShader:`
   varying float alpha;
   uniform vec3 tide;
   void main(){
    vec2 p=gl_PointCoord-.5;
    gl_FragColor=vec4(mix(tide,vec3(.69,.92,1.),.64),alpha*exp(-dot(p,p)*13.));
    #include <colorspace_fragment>
   }`
 })
 const o=new T.Points(g,m);o.frustumCulled=false
 return o
}

// A travelling wave on the Bay, centred on the roots. Keep it in world
// space so the quay, boats and bridge naturally mask its far side.
function wake(uniforms){
 const geo=new T.RingGeometry(.01,98,152,1).rotateX(-Math.PI/2)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:`varying vec2 bay;
   void main(){
    bay=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,.18,0.),1.);
   }`,
  fragmentShader:`varying vec2 bay;
   uniform float age;
   uniform vec3 tide;
   void main(){
    float d=length(bay);
    float r=age*(38.-age*5.);
    float foam=d-r-22.+1.14*sin(bay.x*.64+bay.y*.21)+.38*cos(bay.y*2.);
    float strength=smoothstep(0.,.21,age)*(1.-smoothstep(.34,2.32,age));
    float w=.38*exp(-.14*foam*foam)+.14*exp(-abs(foam+6.)*.28);
    gl_FragColor=vec4(tide,w*strength);
    #include <colorspace_fragment>
   }`
 })
 return new T.Mesh(geo,mat)
}

export function makeTree({parts,recipe}){
 const root=new T.Group(),halo=[]
 const u={t:{value:0},age:{value:-contactTime},pixels:{value:800},tide:{value:new T.Color()}}
 root.name='Lantern Lagoon • Landfall'
 root.scale.setScalar(1.4)
 root.position.set(28,0,-113)
 root.rotation.y=-.24
 const frame=new T.Object3D()
 for(const part of parts){
  const name=part.name
  if(!partsInSky.has(name))continue
  // The package also contains low, freestanding trees on the shore.
  // Only the crowns and limbs rooted in the high canopy belong in flight.
  const placements=recipe.objects.filter(row=>row[0]===name&&
   (name!=='branch'&&name!=='crown'||row[3]>40))
  const geo=geometry(part,recipe)
  const mesh=new T.InstancedMesh(geo,surface(name,u),placements.length)
  mesh.name=name
  for(const [i,[,paint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0]] of placements.entries()){
   frame.position.set(x,y,z)
   frame.scale.set(sx,sy,sz)
   frame.rotation.set(rx,ry,rz,'YXZ')
   frame.updateMatrix()
   const pigment=recipe.materials[paint]
   mesh.setMatrixAt(i,frame.matrix)
   mesh.setColorAt(i,new T.Color(recipe.slots[name]?'#ffffff':Array.isArray(pigment)?pigment[0]:pigment))
   if(name==='shelter'){
    halo.push({p:new T.Vector3(0,1.8,2.45).applyMatrix4(frame.matrix),c:new T.Color(1.55,.48,.095),size:5.7})
   }
   if(name==='veil'||name==='liana'){
    const pos=geo.attributes.position,brilliance=geo.attributes.pigment
    for(let j=0;j<pos.count;j+=7){
     if(brilliance.getY(j)<.73)continue
     const p=new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(frame.matrix)
     if(p.z<0||name==='liana'&&j%3!==0)continue
     halo.push({p,c:new T.Color(.09,.38,.66),size:1.12+.66*(1+sin(31*j))})
    }
   }
  }
  root.add(mesh)
 }
 const foam=spray(u),ring=wake(u)
 root.add(sparkle(halo,u),foam,ring)
 function update(t,tide=0){
  root.visible=t>1.03
  root.position.y=altitude(t)
  u.age.value=t-contactTime
  u.t.value=t
  u.tide.value.setHex(pigments[tide])
  ring.visible=u.age.value>=0&&u.age.value<2.32
  foam.visible=u.age.value>-.08&&u.age.value<2.1
 }
 update(0)
 return {root,update}
}
