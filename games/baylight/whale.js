import * as T from 'three'

// Length is one unit. +X is forward, Z spans the flukes. The fins,
// throat pleats, jaw and body are drawn together as a single skin.
export function makeWhale() {
  const root = new T.Group()
  root.name = 'Humpback'
  const pi = Math.PI, sin = Math.sin, cos = Math.cos
  const mix = T.MathUtils.lerp, smooth = T.MathUtils.smoothstep
  let seed = 91341
  const random = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const rgb = hex=>new T.Color(hex)
  const back = rgb(0x293e50), flank = rgb(0x577286), pale = rgb(0xc9d8d8)
  const lip = rgb(0x152532), spot = rgb(0x92adb8), black = rgb(0x08141e)
  const verts = [], colors = [], weights = [], indices = [], bones = []
  const joints = [0,.475,.598,.72,.822,.906]
  function vertex(x,y,z,color,joint) {
    verts.push(x,y,z)
    colors.push(color.r,color.g,color.b)
    if (joint!==undefined) {
      bones.push(joint,0,0,0)
      weights.push(1,0,0,0)
      return
    }
    const s=.5-x
    let j=0, w=0
    for (let i=1;i<joints.length;i++){
      const d=i===1?.10:.046
      if (s<joints[i]-d) break
      j=i
      w=smooth(s,joints[i]-d,joints[i]+d)
    }
    bones.push(j,Math.max(0,j-1),0,0)
    weights.push(w,1-w,0,0)
  }
  function rings(n,m,place,flip=false){
    const first=verts.length/3
    for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
      place(i/n,2*pi*j/m)
      if(i===n)continue
      const a=first+i*m+j,b=first+i*m+(j+1)%m
      if (flip) indices.push(a,b,a+m,a+m,b,b+m)
      else indices.push(a,a+m,b,a+m,b+m,b)
    }
  }
  // Cubic interpolation over cross sections of unequal length.
  function profile(rows,t){
    let j=1
    while(j<rows.length-1&&t>rows[j][0])j++
    const a=rows[Math.max(j-2,0)],b=rows[j-1],c=rows[j],d=rows[Math.min(rows.length-1,j+1)]
    const span=c[0]-b[0],u=(t-b[0])/span
    return b.slice(1).map((v,k)=>{
      const l=k+1
      const p=span*(c[l]-a[l])/(c[0]-a[0]),q=span*(d[l]-b[l])/(d[0]-b[0])
      return mix(v,c[l],u*u*(3-2*u))+u*(1-u)*((1-u)*p-u*q)
    })
  }
  // Distance from snout, crown, belly, half-beam, mouth line.
  const hull=[
    [0,.008,.008,0,.008],[.005,.014,-.002,.021,.011],[.025,.021,-.023,.044,.012],
    [.07,.029,-.048,.064,.014],[.14,.042,-.067,.071,.008],[.208,.06,-.077,.075,-.006],
    [.254,.081,-.085,.078,-.019],[.315,.087,-.091,.082,-.025],
    [.41,.082,-.092,.082,-.032],[.49,.074,-.084,.073,-.022],
    [.57,.064,-.067,.057,-.014],[.626,.06,-.054,.045,-.005],
    [.683,.042,-.042,.034,0],[.77,.024,-.033,.022,0],
    [.854,.011,-.033,.014,0],[.91,.001,-.028,.024,0],[.954,-.011,-.022,.017,0],
    [.97,-.017,-.017,0,-.017]
  ]
  function body(s,angle){
    const [top,base,z,jaw]=profile(hull,s)
    const hinge=1-smooth(s,.248,.285)
    const middle=(top+base)*.5, radius=(top-base)*.5
    const arc= Math.acos(T.MathUtils.clamp((jaw-middle)/(radius||1),-.93,.93))
    const a=angle<=pi/2 ? angle*2/pi*arc : arc+(angle*2/pi-1)*(pi-arc)
    const b=mix(angle,a,1-smooth(s,.28,.43))
    const curve=Math.abs(angle-pi/2)
    const crease=hinge*Math.exp(-curve*curve*420)
    const furrow=smooth(angle,1.76,2.05)*(1-smooth(s,.37,.54))*smooth(s,.01,.09)
    const pleat=furrow*Math.pow(.5+.5*cos(angle*34),2)
    const width=z*(1-.052*crease-.015*pleat)
    const y=middle+radius*cos(b)*(1-.015*pleat)
    const side=sin(b)*width
    const tide=sin(48*s+angle*19)*cos(79*s-angle*7)*.05
    const mottled=random()**9
    const white=smooth(angle+tide,1.65+.68*s,2.38+.54*s+.18*sin(s*31))*(1-smooth(s,.5,.89))
    const skin=back.clone().lerp(flank,smooth(angle,.16,1.95)*.8+tide)
      .lerp(pale,white).lerp(spot,mottled*(.09+.37*white))
      .multiplyScalar((1-.37*pleat)*(.84+.18*random()))
    skin.lerp(lip,crease).lerp(spot,hinge*.45*Math.exp(-((curve-.076)**2)*1000))
    return [y,side,skin]
  }
  rings(128,136,(t,a)=>{
    const s=.97*(.5-.5*cos(t*pi))
    const [y,z,color]=body(s,a<pi?a:2*pi-a)
    vertex(.5-s,y,a<pi?z:-z,color)
  })

  function oval(x,y,z,w,h,d,mat){
    const small = w<.003
    rings(small?3:6,small?5:9,(t,a)=>vertex(x+w*cos(pi*t),y+h*sin(pi*t)*cos(a),z+d*sin(pi*t)*sin(a),mat))
  }
  // Three rows of tubercles on the rostrum, plus the stippled lower jaw.
  for (const side of [-1,0,1]) {
    for (let i=0;i<10;i++){
      const s=.015+i*.021+.004*random(), a=side===0?0:1.17+.18*random()
      const [y,z]=body(s,a),r=.0028+.002*random()
      oval(.5-s,y,z*side,r*1.3,r*.81,r,back.clone().lerp(spot,random()*.6))
    }
    if (!side)continue
    for (let i=0;i<78;i++){
      const s=.01+.19*random()**2
      const [y,z]=body(s,1.73+.7*random()),r=.00058+.0018*random()**3
      oval(.5-s,y,z*side,r*1.12,r,r,spot.clone().lerp(pale,random()))
    }
    const [y,z]=body(.289,1.51)
    oval(.211,y,z*side,.008,.0046,.0031,lip)
    oval(.211,y,z*side+.0028*side,.0044,.0033,.0024,black)
    oval(.213,y+.0013,z*side+.005*side,.0007,.0006,.0004,pale)
  }
  // Swept dorsal fin on the raised back, and its narrow concave trailing edge.
  const dorsal=[[0,.632,.031,.062,.017],[.3,.627,.062,.035,.011],[.7,.646,.081,.014,.006],[1,.664,.088,0,0]]
  rings(16,16,(t,a)=>{
    const [s,y,w,d]=profile(dorsal,t)
    vertex(.5-s+w*cos(a),y,d*sin(a),back.clone().lerp(flank,t*.56))
  })

  // Foil profiles run outwards from the shoulder or the tailstock.
  const flipper=[[0,0,.025],[.08,-.013,.042],[.26,-.031,.046],[.52,-.078,.035],[.81,-.148,.023],[.95,-.182,.012],[1,-.192,0]]
  const fluke=[[0,0,.026],[.12,-.001,.042],[.42,.003,.043],[.74,-.009,.031],[.93,-.033,.016],[1,-.055,0]]
  for (const side of [-1,1]){
    rings(68,16,(t,a)=>{
      const [offset,width]=profile(flipper,t)
      const edge=cos(a),tip=sin(pi*t)
      const ridges=.0039*tip*Math.max(0,edge)**5*(sin(t*65)+.42*sin(t*136))
      const x=.166+offset+width*edge+ridges
      const y=-.034+.016*sin(a)*(1-t)+.013*edge*tip+.006*t*t
      const z=side*(.057+t*.25)
      const ivory=smooth(t+.12*edge,.10,.48)*(.8+.18*edge)
      const color=flank.clone().lerp(pale,ivory+.045*random()).multiplyScalar(.90+.1*random())
      vertex(x,y,z,color,side<0?6:7)
    },side>0)
    rings(40,16,(t,a)=>{
      const [offset,width]=profile(fluke,t)
      const x=-.435+offset+width*cos(a)+.0018*sin(t*54)*Math.max(0,-cos(a))
      const y=-.015-.014*sin(t*pi)+.018*t*t+sin(a)*(.010-.009*t)+.004*cos(a)
      const color=back.clone().lerp(pale,smooth(-sin(a),.15,1)*(.64+.25*random())).lerp(spot,random()**12*.45)
      vertex(x,y,side*t*.164,color,5)
    },side>0)
  }

  const geometry=new T.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geometry.computeVertexNormals()
  const material = new T.MeshStandardMaterial({
    vertexColors:true,roughness:.58,metalness:.02,emissive:0x061421
  })
  // Light ripples over the moving body, with cooler edges facing the moon.
  const tide={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.tide=tide
    shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n skinPoint=transformed;')
    shader.fragmentShader='uniform float tide;varying vec3 skinPoint;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 p=skinPoint*28.;
      float n=cos(p.x*1.4+p.y*.8+sin(p.z+tide)+tide*.9)+.89*sin(p.z*2.6+p.y+cos(p.x-.61*tide)+.55*tide);
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      float lit=smoothstep(-1.2,1.,p.y);
      totalEmissiveRadiance+=vec3(.03,.125,.16)*(.22+.9*rim+lit*(.24+.91*exp(-n*n*14.)));
    `)
  }
  const whale = new T.SkinnedMesh(geometry,material)
  root.add(whale)
  const rig=Array.from({length:8},()=>new T.Bone())
  whale.add(rig[0])
  for (let i=1;i<joints.length;i++){
    rig[i-1].add(rig[i])
    rig[i].position.x=i===1?.5-joints[i]:joints[i-1]-joints[i]
  }
  for (const i of [6,7]){
    rig[0].add(rig[i])
    rig[i].position.set(.166,-.034,i===6?-.057:.057)
  }
  whale.bind(new T.Skeleton(rig))
  whale.boundingSphere=new T.Sphere(new T.Vector3(),.68)
  function update(t){
    tide.value=t
    const wave=t*.98
    rig[0].rotation.set(-.19+.1*sin(.45*wave),.065*sin(wave*.48),.052*sin(wave+.7))
    for (let i=1;i<=4;i++){
      rig[i].rotation.z=(.065+.042*i)*sin(wave-.64*i)
    }
    rig[5].rotation.set(-.21+.24*sin(wave-.8),0,.56*sin(wave-3.93))
    rig[6].rotation.x=-.38+.18*sin(wave*.7)
    rig[7].rotation.x=.89+.21*sin(wave*.7+.55)
    rig[6].rotation.y=.14-.1*sin(wave*.7)
    rig[7].rotation.y=-.1+.14*sin(wave*.7+.6)
  }
  update(0)
  return {root,update}
}
