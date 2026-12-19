import * as T from 'three'

// The air in the estuary moves like a slow tide. All the forms are anchored
// in world space, including the tiny drifting lights between the trees.
export function makeEstuary(bloom=false) {
  const root = new T.Group()
  root.name = 'Night flowering estuary'
  const time = {value:0}, fade = {value:0}, height = {value:800}
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos
  let seed=38243
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  const at=(u,v,d)=>V(.887*d*u,26+d*(.196+.544*v),140-d*(.981-.109*v))
  const mist=[.36,.91,.96], orchid=[.72,.53,1], ivory=[1,.965,.91], leaf=[.18,.56,.62]

  // The same current affects a flower's petals, its stamens and their halos.
  const current = `
    uniform float t;
    uniform float visibility;
    attribute vec4 tint;
    attribute vec3 flow;
    varying vec4 light;
    vec3 drift(vec3 p){
      float f=flow.x, k=flow.y, a=t*.59+f;
      if(flow.z>0.){
        float tail=flow.z-1.;
        p.x+=k*(.55*sin(a*.61)+tail*(.12*sin(a*2.-tail*6.)+.10*sin(a*.78-tail*9.)));
        p.y+=k*(.30*sin(a*.85)+.044*sin(a*3.6));
        p.z+=k*.26*cos(a*.52);
      }else if(flow.z<0.){
        p.x+=k*(sin(a*.42)+.2*cos(a*.77));
        p.y+=k*(sin(a*.4)*.86+.28*cos(a*.67));
        p.z+=k*.53*cos(a*.49);
      }else{
        p.x+=k*(sin(a)+.24*sin(p.y*.31-t*.81+f));
        p.z+=k*.55*cos(a*.76);
        p.y+=k*.18*sin(a*.71);
      }
      light=vec4(tint.rgb,visibility*tint.a*(.92+.08*sin(a*2.24)));
      return p;
    }`
  function batch(name, dots=false){
    const pos=[], colors=[], flows=[], sizes=[], ix=[]
    const vert=(p,c,alpha,w,size=0)=>{
      pos.push(...p); colors.push(...c,alpha); flows.push(...w)
      if(dots)sizes.push(size)
      return pos.length/3-1
    }
    function strip(rows,cols,fn){
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const n=vert(...fn(j/rows,i/cols))
        if(i&&j)ix.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2)
      }
    }
    function finish(){
      const geo=new T.BufferGeometry()
      const attr=(id,a,d)=>geo.setAttribute(id,new T.Float32BufferAttribute(a,d))
      attr('position',pos,3);attr('tint',colors,4);attr('flow',flows,3)
      if(dots)attr('width',sizes,1)
      else geo.setIndex(ix)
      const mat=new T.ShaderMaterial({
        uniforms:{t:time,visibility:fade,pixels:height}, transparent:true, depthWrite:false,
        side:T.DoubleSide, forceSinglePass:true, blending:T.AdditiveBlending,
        vertexShader: current + (dots ? `
          uniform float pixels;
          attribute float width;
          void main(){
            vec4 eye=modelViewMatrix*vec4(drift(position),1.);
            gl_Position=projectionMatrix*eye;
            gl_PointSize=clamp(width*pixels*projectionMatrix[1][1]*.5/-eye.z,2.,192.);
            light.a*=.74+.26*sin(t*1.21+flow.x*7.);
          }` : `
          void main(){
            gl_Position=projectionMatrix*modelViewMatrix*vec4(drift(position),1.);
          }`),
        fragmentShader:`
          varying vec4 light;
          void main(){
            gl_FragColor=light;
            ${dots ? `
            vec2 v=gl_PointCoord*2.-1.;
            float r=dot(v,v);
            gl_FragColor.a*=exp(-r*6.)*.22+exp(-r*35.)*.42+exp(-r*215.);` : ''}
            #include <colorspace_fragment>
          }`
      })
      const obj=dots?new T.Points(geo,mat):new T.Mesh(geo,mat)
      obj.name=name
      if(dots){
        const dims=new T.Vector2()
        obj.onBeforeRender=r=>{height.value=r.getDrawingBufferSize(dims).y}
      }
      root.add(obj)
    }
    return {vert,strip,finish}
  }
  const body=batch('Silk and glass')
  const {vert:spark,finish:lights}=batch('Plankton',true)
  // Soft, tapering filaments built out of pairs of vertices along a spline.
  function thread(n,width,color,alpha,fn){
    body.strip(n,1,(t,s)=>{
      const [p,w]=fn(t)
      p.x+=width*(s-.5)*(1-.62*t)
      return [p,color,alpha*(1-.54*t),w]
    })
  }

  // Long pendent racemes. Each flower opens around a suspended point of light.
  function raceme(x,y,d,scale,phase,lavender){
    const anchor=at(x,y,d)
    const shade=lavender?orchid:mist
    const stalk=u=>anchor.clone().add(V(
      scale*(sin(phase+u*5)*.85+sin(phase+u*9)*.29),u*d*.68,scale*sin(phase*.3+u*6)))
    const sway=u=>[phase,scale*Math.max(.06,1.18-u*.83),0]
    // Continue the stalks above the taller framing of the portrait camera.
    // Fade the far ends of the stems before they become isolated subpixel
    // strokes in the sky at a portrait field of view.
    body.strip(80,1,(t,s)=>{
      const u=1.75*(1-t),p=stalk(u)
      p.x+=(s-.5)*.19*scale*(1-.58*t)
      return [p,leaf,.69*(1-.54*t)*(1-T.MathUtils.smoothstep(u,.48,.84)),sway(u)]
    })
    for(let i=0;i<16;i++){
      const u=i*.043, side=i%2?-1:1
      const p=stalk(u), wave=sway(u), a=i*2.4+phase
      const r=scale*(i===0?1.65:.53+.34*rand())
      const c=p.clone().add(V(side*r*.68,-r*.71,r*.58*cos(a)))
      // A spoon-like calyx tapering away from the main stalk.
      body.strip(7,2,(v,s)=>{
        const l=(s-.5)*sin(v*Math.PI)*r
        const tip=p.clone().lerp(c,v).add(V(sin(v*Math.PI)*side*r*.24+l*.52,
          sin(v*Math.PI)*r*.27+l*.49,l*.36))
        return [tip,leaf,.44+.23*s,wave]
      })
      if(i>2 && rand()>.59)continue
      for(let j=0;j<5;j++){
        const b=a+j*tau/5
        body.strip(6,3,(v,s)=>{
          const flare=(.06+.28*sin(v*2.7)+.35*v**4)*r
          const angle=b+(s-.5)*1.74*sin(v*2.96)
          const petals=c.clone().add(V(flare*cos(angle),-r*v*(1+.19*cos(b)),flare*sin(angle)))
          return [petals,j%3===0?ivory:shade,.06+.31*v**3+.17*(1-v),wave]
        })
      }
      spark(c.clone().add(V(0,-r*.79,0)),shade,.71,wave,5*r)
      spark(c.clone().add(V(0,-r*.75,0)),ivory,.93,wave,1.35*r)
      const n=i===0?6:2
      for(let j=0;j<n;j++){
        const f=j*2.4+phase, len=r*(1+rand()*2.7)
        const path=t=>[c.clone().add(V(r*(cos(f)*(.17+t*.47)+.35*t*sin(f+t*4)),
          -r*.73-len*t,r*.44*sin(f+t))),wave]
        thread(12,.08*scale,shade,.65,path)
        spark(path(1)[0],ivory,.87,wave,.79*scale)
      }
    }
  }
  for(const args of [
    [-.89,.055,60,1.14,2,false],[-.82,.35,69,.8,2.3,true],[-.75,.62,62,.86,3.4,false],
    [-.63,.72,77,.85,5,true],[-.55,.91,74,.66,4,false],[-.96,.49,85,1.22,1,true],
    [.92,.34,70,1,1,true],[.84,.46,64,1,1.4,false],[.74,.28,81,.84,.7,true],
    [.69,.69,72,1.17,2.8,false],[.58,.81,78,.7,4,true],[.50,.94,79,.78,1,false]
  ])if(!bloom)raceme(...args)

  // Glass bells. A gently scalloped shell, radial ribs and long trailing
  // threads move with the same tide but the longest filaments lag behind.
  function bell(x,y,d,r,phase,tilt,col){
    const center=at(x,y,d)
    const local=(a,b,c)=>center.clone().add(V(a*cos(tilt)-b*sin(tilt),a*sin(tilt)+b*cos(tilt),c).multiplyScalar(r))
    const wave=(tail=0)=>[phase,r,1+tail]
    const hood=(v,a)=>{
      const edge=.98+.028*sin(a*14+phase)*v**3
      const h=.79*cos(v*1.66)+v**5*(.04*cos(a*14+phase)-.08)
      const rad=sin(v*1.77)*edge
      return local(rad*cos(a),h,rad*sin(a))
    }
    body.strip(15,84,(v,u)=>{
      const a=u*tau
      const rib=.5+.5*cos(14*a+phase)
      return [hood(v,a),col,.046+.12*(1-v)**4+.24*v**12+.10*rib**3+.18*cos(a)**14,wave()]
    })
    for (let i=0;i<14;i++){
      const a=tau*i/14
      body.strip(13,1,(v,s)=>[hood(v,a+s*.025),ivory,.22+.18*v,wave()])
      const base=hood(1,a)
      spark(base,col,.62,wave(),r*.41)
      const len=1.2+1.85*rand()
      const strand=t=>[base.clone().add(V(r*(tilt*.76*t+sin(t*7+a)*.13*t-cos(a)*.21*t),
        -len*r*t,r*.1*(sin(t*8+a)-sin(a)))),wave(t)]
      thread(25,r*.023,col,.63,strand)
      if(i%3===1)spark(strand(1)[0],ivory,.59,wave(1),r*.31)
    }
    for(let i=0;i<4;i++){
      const a=i*1.571+phase
      body.strip(30,3,(t,u)=>{
        const f=t*10+a+u*1.7, w=.11+.11*cos(t*6+a)
        const p=local(cos(a)*.27+w*cos(f)+tilt*.72*t+.08*sin(t*7),.28-t*2.15,
          sin(a)*.27+w*sin(f))
        return [p,col,.16*(1-.74*t),wave(t)]
      })
      spark(local(.29*cos(a),.32,.29*sin(a)),col,.59,wave(),r*1.76)
    }
    spark(center,col,.16,wave(),r*5.5)
  }
  if(bloom){
    for(let i=0;i<21;i++){
      const angle=i*2.4, d=64+rand()*40
      const x=(i%2?1:-1)*(.16+.56*rand())
      bell(x,.29+.28*sin(angle),d,1.4+rand()*2.1,angle,.32*cos(angle),i%4?orchid:[1,.46,.74])
    }
  }else{
  bell(-.61,-.09,84,4.2,1.5,-.19,mist)
  bell(-.48,.005,100,2.3,3.5,-.26,orchid)
  bell(-.71,.18,106,1.77,5,.14,mist)
  bell(.57,-.021,75,3.35,4.3,.21,orchid)
  bell(.73,-.14,84,2.44,1.2,.21,mist)
  bell(.42,.17,102,1.7,1.7,-.23,mist)
  for(let i=0;i<435;i++){
    const x=rand()*2-1,y=rand()*1.53-.57,d=34+rand()*116
    if(Math.abs(x)<.29&&rand()<.8)continue
    const c=rand()<.55?ivory:rand()<.5?mist:orchid
    spark(at(x,y,d),c,.4+rand()*.59,[rand()*25,1+rand()*2.3,-1],.36+rand()**3*1.33)
  }
  }
  body.finish()
  lights()
  function update(t){
    root.visible=t>0
    time.value=t
    fade.value=T.MathUtils.smoothstep(t,0,4)
  }
  update(0)
  return {root,update}
}
