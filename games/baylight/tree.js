import * as T from 'three'

// A wind-trained tidal cypress behind the clock. The fluted trunks, fine
// aerial roots and leaf clusters share a deterministic branching skeleton.
export function makeTree(){
 const root=new T.Group()
 root.name='The tide tree'
 let seed=17
 const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const {sin,cos,PI}=Math,TAU=PI*2, V=(...p)=>new T.Vector3(...p)
 const sample=(a,b)=>a+rand()*(b-a)
 const wood=[],tones=[],idx=[],fibres=[],inks=[],buds=[],spectra=[],plumes=[],crown=[]
 function dot(p,w=1){
  buds.push(...p)
  const c=rand()
  spectra.push(...(c<.12?[1,.8,.49]:c<.65?[.31,.92,.91]:[.68,.54,1]).map(v=>v*w))
 }
 function strand(a,b,w){
  fibres.push(...a,...b)
  inks.push(.12*w,.84*w,.79*w,.18*w,.48*w,.92*w)
 }
 function branch(points,thick,tip,ribs=9,shine=0){
  const curve=new T.CatmullRomCurve3(points)
  const segments=points.length*4
  const phase=sample(0,6.28)
  let last=V(0,0,1)
  const streams=[]
  for(let i=0;i<=segments;i++){
   const u=i/segments
   const p=curve.getPoint(u),d=curve.getTangent(u)
   const x=V().crossVectors(last,d).normalize(),z=V().crossVectors(d,x).normalize()
   last=z
   const radius=tip+(thick-tip)*((1-u)**1.24)
   for(let j=0;j<ribs;j++){
    const a=j/ribs*TAU+u*.64+phase
    const r=radius*(1+.14*sin(a*5+u*1.25)+.079*cos(7*a+u)+sample(-.058,.058))
    const q=p.clone().addScaledVector(x,r*cos(a)).addScaledVector(z,r*sin(a))
    const k=wood.length/3
    const l=.8+.24*sin(j*3.7+phase)+.12*sin(u*9+j)
    wood.push(...q)
    tones.push(.055*l,.105*l,.115*l)
    if(i){
     const m=j===ribs-1?k-j:k+1
     idx.push(k-ribs,m-ribs,k,m-ribs,m,k)
    }
    if(shine&&j%4===0){
     if(i)strand(streams[j],q,shine*(.4+.23*sin(j+u*3)+.08*rand()))
     streams[j]=q
     if(rand()<.29)dot(q,.8)
    }
   }
  }
  return curve
 }
 function tassel(p,length){
  const a=rand()*TAU
  let prev=p
  for(let n=1;n<=18;n++){
   const u=n/18
   const q=p.clone().add(V((sin(u*4+a)-sin(a))*u,-u*length,u*1.8))
   strand(prev,q,.15+rand()*.2)
   if(rand()<.36||n===18)dot(q,sample(.5,2.4))
   prev=q
  }
 }
 function spray(p,size){
  const center=p.clone().add(V(0,1,0))
  const blue=rand()
  // The foliage has a broken edge, dense middle, and sparse outer sprays.
  for(let i=0;i<37;i++){
   const a=rand()*TAU, r=Math.sqrt(rand()),edge=r*size
   const q=center.clone().add(V(cos(a)*edge,(1-r*r)*size*.32+sample(-1.8,1.6),sin(a)*edge*.78))
   const light=rand()*.38+Math.max(0,1-r)*.38
   plumes.push({p:q,s:sample(.16,.4)*size,k:light+.3,b:blue})
   for(let n=0;n<10;n++){
    const off=V(sample(-.31,.31),sample(-.07,.23),sample(-.31,.31)).multiplyScalar(size)
    const pos=q.clone().add(off)
    crown.push({pos,l:(light+.4)*sample(.48,1.7),b:blue,s:sample(.31,1.1)})
    if(rand()<.035)dot(pos,sample(.18,1.1))
   }
   if(i===0||rand()<.016)tassel(q,sample(6,31))
  }
 }
 // Large submerged buttresses curve out to the waterfront and double back
 // toward the same three places the player touched with the light.
 for(let i=0;i<26;i++){
  const a=TAU*i/26
  const dir=cos(a),f=sin(a),l=sample(61,143)
  const end=V(14+l*dir,-4,-63+f*47)
  const path=branch([V(18+10*dir,62+rand()*31,-66+9*f),V(12+20*dir,37,-65+16*f),
   V(13+42*dir,21+9*rand(),-60+26*f),V(18+dir*l*.72,8+rand()*14,-60+36*f),end],sample(4,10),.23,16,1.35)
  for(let k=0;k<2;k++){
   const q=path.getPoint(.45+k*.14)
   branch([q,q.clone().add(V(11*dir,-4,5)),q.clone().add(V(22*dir,-10,12)),V(q.x+dir*39,-1,q.z+14)],3,.11,8,.9)
  }
 }
 for(let j=0;j<12;j++){
  const a=j*TAU/12
  const arc=(r,h,t,x)=>V(x+r*cos(a+t),h,-66+r*sin(a+t))
  branch([arc(22,-4,-.4,10),arc(14,32,0,14),arc(11,59,.55,17),arc(10,74,.96,12),arc(11,95,1.42,22),arc(11,124,1.81,12)],sample(5.9,10),1.4,18,1.28)
 }
 // Leaning limbs and low wind-carved layers, with an opening for the moon.
 const shelves=[[-100,85,-65],[-82,83,-42],[-61,103,-70],[-48,94,-35],[-27,135,-72],[5,148,-85],
  [36,140,-66],[82,133,-58],[114,110,-75],[92,90,-40],[65,110,-20],[49,82,-32],
  [15,116,-18],[1,98,-41],[4,136,-105],[75,112,-92],[119,81,-75],[-78,72,-87],[-14,129,-49],[33,105,-45],[76,122,-91],[14,142,-60],[-8,114,-43],[-55,94,-45]]
 for(let [ex,ey,ez] of shelves){
  const dir=Math.sign(ex-16)
  const start=V(14+sample(-5,5),Math.min(ey-24,sample(44,85)),-63+sample(-7,7))
  const finish=V(ex,ey,ez)
  const node=(u,dy,dx=0)=>start.clone().lerp(finish,u).add(V(dx,dy,sample(-4,4)))
  const path=branch([start,node(.25,6,-2*dir),node(.54,2),node(.7,-1.2,2*dir),node(.89,1.1),finish],sample(6,10),.86,14,1)
  for(let k=0;k<5;k++){
   const p=path.getPoint(.46+.109*k)
   const tip=p.clone().add(V(dir*sample(6,29),sample(3,14),sample(-20,21)))
   const arm=branch([p,p.clone().lerp(tip,.39).add(V(0,3,-2)),p.clone().lerp(tip,.7).add(V(0,-1,2)),tip],2.6,.13,9,.74)
   spray(tip,sample(10,16))
   if(k%2===0){
    const a=arm.getPoint(.35),q=a.clone().add(V(dir*10,sample(9,17),sample(-15,15)))
    branch([a,a.clone().lerp(q,.46).add(V(-dir*3,0,2)),q],1,.13,7,0)
    spray(q,7)
   }
   if(k===2||k===4)for(let n=0;n<5;n++)tassel(arm.getPoint(rand()),sample(9,35))
  }
 }
 function geo(position,color,index){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  if(index){g.setIndex(index);g.computeVertexNormals()}
  return g
 }
 const timber=new T.Mesh(geo(wood,tones,idx),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,emissive:0x06111e}))
 // Project a slow tidal shimmer into the bark. World coordinates keep the
 // network continuous where trunks cross. Branch fluting provides fine grain.
 const tide={value:0}
 timber.material.onBeforeCompile=shader=>{
  shader.uniforms.tide=tide
  shader.vertexShader='varying vec3 bark;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bark=position;')
  shader.fragmentShader='uniform float tide; varying vec3 bark;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=bark;
    float grain=p.x*1.7+p.z*.9+2.4*sin(p.y*.135+p.x*.15)+.5*sin(p.y*.35);
    float rough=sin(grain*3.+cos(grain*1.2)+sin(p.y*.8))*.19+sin(grain*7.4)*.12;
    diffuseColor.rgb*=.9+rough+.25*cos(grain);
    float r=length((p-vec3(0.,22.,-50.))*vec3(.74,1.,.7));
    float k=.5+.5*cos(r*.185-tide*2.4+sin(p.z*.28)*.6);
    float silk=abs(sin(grain*.59+sin(p.x*.14+p.y*.09)*1.5)+.78*cos(p.z*.7+p.y*.21));
    totalEmissiveRadiance+=vec3(.04,.5,.48)*pow(k,5.)*(.022+.35*exp(-silk*13.));
  `)
 }
 root.add(timber)
 const ribbon=new T.LineSegments(geo(fibres,inks),new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,opacity:.58,depthWrite:false}))
 root.add(ribbon)
 const obj=new T.Object3D()
 function foliage(items,leaf){
  const shape=leaf?new T.TetrahedronGeometry(1):new T.IcosahedronGeometry(1,1)
  if(!leaf){
   const a=shape.attributes.position
   for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const f=1+.19*sin(x*9+z*7+cos(y*11))+.14*sin(z*13-x*17)
    a.setXYZ(i,x*f,y*f,z*f)
   }
   shape.computeVertexNormals()
  }
  const mat=new T.MeshStandardMaterial({roughness:.91,emissive:leaf?0x071929:0x031627,flatShading:leaf})
  const mesh=new T.InstancedMesh(shape,mat,items.length)
  items.forEach(({p,pos,s,k,b,l},i)=>{
   obj.position.copy(p??pos)
   obj.scale.set(s*1.38,s*(leaf?.29:.50),s*.94)
   obj.rotation.set(sample(-.4,.4),rand()*TAU,sample(-.36,.36))
   obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix)
   const v=(k??l)*(leaf?1.15:.77)
   mesh.setColorAt(i,new T.Color((.017+.047*b)*v,(.15+.165*(1-b))*v,(.18+.17*b)*v))
  })
  root.add(mesh)
 }
 foliage(plumes,false);foliage(crown,true)
 const time={value:0}
 const lights=new T.Points(geo(buds,spectra),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,uniforms:{time},
  vertexShader:`uniform float time; varying vec3 glow;
  void main(){
   vec4 pos=modelViewMatrix*vec4(position,1.);
   float k=.5+.5*sin(time*2.4-position.y*.11+sin(position.x*.15+time*.3)*2.);
   glow=color*(.18+k*k*1.65);
   gl_Position=projectionMatrix*pos;
   gl_PointSize=(2.8+k*2.7)*clamp(210./-pos.z,.45,1.7);
  }`,
  fragmentShader:`varying vec3 glow;
  void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(glow,exp(-d*d*26.)*.68);}`
 }))
 root.add(lights)
 const light=new T.PointLight(0x4dede2,5400,140)
 light.position.set(0,71,-24);root.add(light)
 const back=new T.PointLight(0xb893ff,9400,139)
 back.position.set(62,126,-49);root.add(back)
 function update(t){
  const e=T.MathUtils.smootherstep(t,0,4.5)
  root.visible=t>0
  root.position.y=-18*(1-e)
  root.scale.set(.92,.08+.86*e,1)
  time.value=t;tide.value=t
  ribbon.material.opacity=.4+.17*sin(2.4*t)
  light.intensity=3700+1500*sin(t*2.4)
  back.intensity=4500+1900*cos(t*2.4)
 }
 update(0)
 return {root,update}
}
