import * as T from 'three'

const {cos,sin,PI,min,max}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)

// Cubic interpolation of all the dimensions of a sculpted cross section.
export function sample(rows,t){
 const s=t*(rows.length-1),i=Math.min(Math.floor(s),rows.length-2),u=s-i
 const A=rows[max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[min(i+2,rows.length-1)]
 return B.map((b,k)=>{
  const c=C[k],a=A[k],d=D[k]
  return b+u*.5*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))
 })
}

// All the cast surfaces share one indexed mesh, with per-vertex polish,
// occlusion, patina and tooth. Each part has an independent brush direction.
export function chisel(){
 const pos=[],uv=[],finish=[],index=[],seams=[]
 const frame=new T.Matrix4()
 function sweep(sections,sides,ring,{wear=.05,ao=1,green=.12,fur=0,tooth=1,flow=0,coatEnd=1}={}){
  const stride=sides+1,top=pos.length/3
  let dist=0,prev
  for(let i=0;i<=sections;i++){
   const t=i/sections
   const [c,a,b]=ring(t)
   if(prev)dist+=c.distanceTo(prev)
   prev=c
   const start=pos.length/3
   const depth=min(a.length(),b.length())
   const arc=sides/40
   const locks=max(4,Math.round(sides*.14))
   seams.push([start,start+sides])
   for(let j=0;j<=sides;j++){
    const s=j/sides,h=s*2*PI
    const u=cos(h),v=sin(h)
    const slope=h+flow*sin(t*6.1+u*1.6)+.073*sin(h*3.+t*9.)+.028*sin(h*7.-t*11.)
    const w=slope*locks+1.8*sin(8*t+h*3.)
    const crest=.5+.5*cos(w+sin(2*w+sin(h))*.24+1.1*cos(t*15+h*5))
    const swell=cos(h*6+t*17+.55*sin(w))
    const f=fur*min(1,depth*8)*(coatEnd<1 ? min(1,max(.28,(coatEnd+.14-t)*5.5)) : 1)
    const r=1+f*((crest**3-.25)*.042+swell*.015+.01*cos(w*2))
    const point=c.clone().addScaledVector(a,u*r).addScaledVector(b,v*r).applyMatrix4(frame)
    pos.push(point.x,point.y,point.z)
    const cut=f*(.22*crest**4+.058*swell)
    const shade=typeof ao==='function'?ao(t,u,v):ao
    finish.push(wear+cut,shade*(1+cut-.08*f),green-cut*.86+.1*f*sin(4*h+13*t),tooth)
    uv.push((h+fur*(slope-h))*(.83*arc+.04)/(2*PI),dist*1.35)
    if(j<sides&&i<sections){
     const k=start+j
     index.push(k,k+1,k+stride,k+1,k+1+stride,k+stride)
    }
   }
  }
  // Trace the profile to lay overlapping, tapered locks over the core.
  // Their sculpted lips catch the light and break up the silhouette.
  if(fur>.61){
   let seed=top+499
   function rand(){seed=1664525*seed+1013904223>>>0;return seed/4294967296}
   function trace(out,i,j){
    const a=Math.floor(i),b=Math.floor(j),k=top+a*stride+(b%sides+sides)%sides
    out.set(0,0,0)
    for(const [m,w] of [[k,(1-i+a)*(1-j+b)],[k+1,(1-i+a)*(j-b)],
        [k+stride,(i-a)*(1-j+b)],[k+1+stride,(i-a)*(j-b)]]){
     out.x+=pos[3*m]*w;out.y+=pos[3*m+1]*w;out.z+=pos[3*m+2]*w
    }
    return out
   }
   const point=V(),across=V(),along=V(),temp=V()
   const step=sides>75?5:4
   for(let row=4;row<sections-6;row+=8)for(let col=0;col<sides;col+=step){
    const at=row+rand()*5,b=col+rand()*step
    const span=10+rand()*10,hook=(rand()-.52)*step*1.9
    const w=step*(.52+.54*rand()),lip=(.015+.019*rand())*fur
    if(at>sections*coatEnd)continue
    const shade=typeof ao==='function'?ao(at/sections,cos(b/sides*2*PI),sin(b/sides*2*PI)):ao
    if(at+span*.45>sections-2||at-span*.57<1)continue
    const start=pos.length/3
    for(let i=0;i<=9;i++){
     const t=i/9,r=at+(t-.56)*span
     const center=b+hook*(t-.5)+1.54*sin(t*4+b)
     const width=(.06+.94*sin(t**.73*PI))*w
     for(let j=0;j<=4;j++){
      const u=j*.5-1,s=center+width*u
      trace(point,r,s)
      trace(across,r,s+.49).sub(trace(temp,r,s-.49))
      trace(along,r+.49,s).sub(trace(temp,r-.49,s))
      const ridge=(1-u*u)*sin(t*PI)**.52
      const h=lip*(1.4*ridge+.25*u-.42-.45*t)
      point.addScaledVector(across.cross(along).normalize(),h)
      pos.push(point.x,point.y,point.z)
      uv.push(u*w*.044,t*span*.034)
      finish.push(wear+.16*ridge+.07*u,shade*(.54+.5*ridge),green+.07-.2*ridge,.96)
      const k=start+i*5+j
      if(i<9&&j<4)index.push(k,k+1,k+5,k+1,k+6,k+5)
     }
    }
   }
  }
 }
 // Opposite profile points let the back arc separately from the throat.
 function loft(rows,n,m,surface){
  sweep(n,m,t=>{
   const [x,y,X,Y,width,z,dz,dx]=sample(rows,t)
   return [V((x+X)/2,(y+Y)/2,z||0),V((x-X)/2,(y-Y)/2,dz||0),V(dx||0,0,width)]
  },surface)
 }
 // Transport an elliptical section along a changing centreline without twist.
 function sweepPath(rows,n,m,surface,up=[0,1,0]){
  let axis=V(...up)
  sweep(n,m,t=>{
   const [x,y,z,r,q]=sample(rows,t)
   const d=V(...sample(rows,min(1,t+.001))).sub(V(...sample(rows,max(0,t-.001)))).normalize()
   if(Math.abs(d.dot(axis))>.9999)axis=V(0,0,1)
   axis.addScaledVector(d,-d.dot(axis)).normalize()
   const b=V().crossVectors(d,axis)
   return [V(x,y,z),axis.clone().multiplyScalar(max(r,.0001)),b.multiplyScalar(max(q??r,.0001))]
  },surface)
 }
 function oval(center,radii,surface,rot=[0,0,0],sides=18){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot))
  const [rx,ry,rz]=radii
  sweep(sides/2,sides,t=>{
   const a=PI*(t-.5)
   return [V(rx*sin(a),0,0).applyMatrix4(m).add(V(...center)),
           V(0,ry*cos(a),0).applyMatrix4(m),V(0,0,rz*cos(a)).applyMatrix4(m)]
  },surface)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('finish',new T.Float32BufferAttribute(finish,4))
  g.setIndex(index)
  g.computeVertexNormals()
  const normals=g.getAttribute('normal'),a=V(),b=V()
  for(const [first,last] of seams){
   a.fromBufferAttribute(normals,first).add(b.fromBufferAttribute(normals,last)).normalize()
   normals.setXYZ(first,a.x,a.y,a.z)
   normals.setXYZ(last,a.x,a.y,a.z)
  }
  return g
 }
 return {frame,loft,sweepPath,oval,geometry}
}
