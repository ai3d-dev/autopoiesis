// All dimensions in world metres. A 3-D periodic density field moves through
// fixed banks of moist air. No billboards or convolution of scene colour.
import * as T from 'three'

export function vapour(){
 const N=64,field=new Float32Array(N*N*N),mix=(a,b,t)=>a+t*(b-a)
 let seed=28631
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(const [n,gain] of [[4,.47],[8,.269],[16,.158],[32,.075],[64,.028]]){
   const lattice=Float32Array.from({length:n*n*n},rand)
   const wrap=n-1
   const at=(x,y,z)=>lattice[(x&wrap)+n*((y&wrap)+n*(z&wrap))]
   const cells=Array.from({length:N},(_,p)=>{
     const a=p*n/N,i=Math.floor(a),f=a-i
     return [i,f*f*(3-2*f)]
   })
   let k=0
   for(const [z,w] of cells)for(const [y,v] of cells)for(const [x,u] of cells){
     const sample=h=>mix(mix(at(x,y,h),at(x+1,y,h),u),mix(at(x,y+1,h),at(x+1,y+1,h),u),v)
     field[k++]+=gain*mix(sample(z),sample(z+1),w)
   }
 }
 const texture=new T.Data3DTexture(Uint8Array.from(field,f=>Math.round(f*255)),N,N,N)
 texture.format=T.RedFormat
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping
 texture.needsUpdate=true
 return texture
}

export const transport=`
 uniform highp sampler3D vapour;
 uniform float airOn,windTime;
 float sq(float x){return x*x;}
 float mie(float g,float cosTheta){
   return (1.-g*g)*pow(max(.001,1.+g*g-2.*g*cosTheta),-1.5);
 }
 vec3 air(vec3 surface,vec3 ray,float dist,float jitter){
   if(airOn<.5)return surface;
   vec3 eye=basis[3].xyz;
   float span=min(dist,385.);
   float dl=span/float(STEPS);
   vec3 o=eye+ray*dl*jitter;
   vec3 stepRay=ray*dl;
   vec3 q=(shadowMatrix*vec4(o,1.)).xyz;
   vec3 dq=(shadowMatrix*vec4(stepRay,0.)).xyz;
   // Two lobes of a Henyey-Greenstein phase function capture forward
   // scattering toward the light and a soft return on the opposite bank.
   float mu=clamp(dot(sunDir,ray),-1.,1.);
   float phase=.73*mie(.64,mu)+.27*mie(-.23,mu);
   vec3 drift=vec3(-.0051,.00048,.0027)*windTime;
   vec3 trans=vec3(1.),scatter=vec3(0.);
   for(int i=0;i<STEPS;i++){
     float y=max(0.,o.y);
     float r=length(o.xz);
     float n=texture(vapour,o*vec3(.0068,.021,.0057)+drift).r;
     float curl=texture(vapour,o.zxy*vec3(.014,.017,.046)+vec3(.37,.67,.21)+drift.zxy).r;
     float f=.72*n+.28*curl;
     // Cool tongues of mist lie in the hollows between the roots. A gap in
     // the centre of the inlet leads the eye to the warm light in the tree.
     float channel=smoothstep(3.,19.,abs(o.x+5.*sin(o.z*.083)));
     float ground=exp(-sq((y-2.1-4.2*(n-.46))/(1.58+4.67*f)));
     float shore=smoothstep(15.,33.,r)*(1.-smoothstep(92.,139.,r));
     float banks=shore*ground*(.2+.8*channel)*smoothstep(.32,.625,f);
     // Humid air collects in discrete strata at the foot of the far cliffs.
     float farAir=smoothstep(80.,190.,r);
     float stratum=exp(-sq((y-19.-29.*(n-.5))/16.));
     float ridge=farAir*exp(-.009*y)*(.31+1.81*stratum)*(.38+1.12*f);
     // Suspended spray under the canopy around the cold, luminous vines.
     float clearing=smoothstep(10.,28.,r)*(1.-smoothstep(53.,89.,r));
     float crown=clearing*exp(-sq((y-48.)/19.))*smoothstep(.29,.69,f);
     float lane=exp(-sq((r-14.)/5.)-sq((y-32.)/14.));
     float shaft=smoothstep(5.,21.,y)*(1.-smoothstep(55.,78.,y))*clearing;
     float density=.00018*exp(-.009*y)+.032*banks+.005*ridge+
                   .0035*crown+.002*shaft*(.48+f)+.004*lane;
     // Beer-Lambert transmittance. The longer path through the far layers
     // absorbs more red. Illumination is evaluated at each point on the ray.
     vec3 tau=density*dl*mix(vec3(1.),vec3(1.38,1.08,.84),farAir);
     vec3 passThrough=exp(-tau);
     vec2 edge=abs(q.xy-.5);
     float lit=mix(texture(shade,q),.55,smoothstep(.445,.5,max(edge.x,edge.y)));
     vec3 source=vec3(.012,.036,.096)+vec3(.013,.069,.093)*banks;
     source+=vec3(.012,.078,.11)*crown;
     source+=vec3(.052,.105,.19)*lit*(.34+.146*phase);
     // Pencils of light must pass through openings in the actual crown.
     source+=vec3(.084,.166,.26)*lit*shaft*min(5.,.3+.54*phase);
     source+=vec3(.91,.22,.048)*lane;
     scatter+=trans*(1.-passThrough)*source;
     trans*=passThrough;
     o+=stepRay;q+=dq;
   }
   return surface*trans+scatter;
 }
`
