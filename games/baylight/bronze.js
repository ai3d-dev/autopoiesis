import * as T from 'three'

// The long axis of each brush stroke follows the anatomy. Mips soften the
// fine cuts on narrow silhouettes and when the game is viewed on a phone.
let grain
function toolMarks(){
 if(grain)return grain
 const n=256,data=new Uint8Array(n*n*4)
 let seed=4917
 function random(){seed=1664525*seed+1013904223>>>0;return seed/4294967296}
 const field=Float32Array.from({length:n*n},random)
 const at=(x,y)=>field[(x&255)+n*(y&255)]
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
  const cut=a=>.4*at(a,y)+.2*(at(a,y+1)+at(a,y-1))+.1*(at(a,y+2)+at(a,y-2))
  data[i++]=127+125*(cut(x+1)-cut(x-1))
  data[i++]=255*at(x,y)
  data[i++]=255*cut(x)
  data[i++]=255*random()
 }
 grain=new T.DataTexture(data,n,n)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter
 grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=grain.needsUpdate=true
 return grain
}

const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`

export function castBronze(left,light){
 return new T.ShaderMaterial({
  uniforms:{marks:{value:toolMarks()},sideSign:{value:left?1:-1},light},
  vertexShader:`
   attribute vec4 finish;
   varying vec4 metal;
   varying vec3 p,n,v;
   varying vec2 brush;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    v=-mv.xyz;
    n=normalMatrix*normal;
    p=position;
    metal=finish;
    brush=uv;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform sampler2D marks;
   uniform float sideSign,light;
   uniform mat3 normalMatrix;
   varying vec4 metal;
   varying vec3 p,n,v;
   varying vec2 brush;
   float lobe(vec3 r,vec3 d,float s){
    return pow(max(0.,dot(r,normalize(d))),s);
   }
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    vec2 st=brush;
    vec4 pit=texture2D(marks,p.xy*.43+p.z*vec2(.117,-.165));
    vec4 tooth=texture2D(marks,st*vec2(.76,.06));
    vec4 broad=texture2D(marks,st*vec2(.15,.026));
    vec3 T=normalize(dFdx(v)*dFdy(st.y)-dFdy(v)*dFdx(st.y)+vec3(1e-7));
    vec3 B=cross(N,T);
    float trench=metal.w;
    float tool=(tooth.r-.5)*1.42+(broad.r-.5)*.55+(pit.g-.5)*.24;
    N=normalize(N+trench*(tool*T+(pit.a-.5)*.27*B));
    float incidence=max(0.,dot(N,V));
    float edge=pow(max(0.,1.-incidence),3.);
    float wear=clamp(metal.x+trench*(broad.b-.5)*.48,0.,1.);
    float stain=smoothstep(.16,.78,metal.z+.23*(broad.b-.5)+.11*pit.a);
    vec4 grit=texture2D(marks,p.xy*.19+p.z*vec2(.014,-.12));
    float flakes=smoothstep(.598,.836,broad.b*.27+tooth.b*.24+pit.g*.27+grit.g*.22)*trench;
    vec3 copper=mix(vec3(.056,.026,.021),vec3(.44,.198,.065),wear);
    vec3 bronze=mix(copper,vec3(.024,.138,.132),stain);

    // Cool sky, warm reflections from the piers and a local pearl bounce.
    vec3 R=reflect(-V,N);
    vec3 L=normalize(vec3(-.68,.64,.45));
    vec3 sky=vec3(.59,.73,1.);
    vec3 warm=vec3(1.,.72,.42);
    float face=max(0.,dot(N,L));
    vec3 lightSide=vec3(-.94*sideSign,.34,-.25);
    float back=lobe(R,lightSide,10.)+lobe(R,vec3(-.63,.5,-.49),18.);
    float top=lobe(R,vec3(.09,.88,-.52),9.);
    float window=lobe(R,L,27.+wear*20.)+.28*lobe(R,vec3(.59,.48,.7),52.);
    float pier=lobe(R,vec3(-.46,-.76,.3),26.);
    vec3 f=mix(mix(bronze,vec3(.42,.45,.52),.48),vec3(.96),edge);
    vec3 c=bronze*(.046+.27*face+.22*max(0.,N.y))*(.88+tooth.b*.24);
    c+=sky*(.009+.047*max(0.,N.y)+.14*edge);
    c+=f*(sky*(top*.71+window*.48)+warm*(1.6*back+pier*.29));
    c+=warm*flakes*(.36+face*1.1+back+window)*(.42+wear);
    c+=vec3(1.,.75,.54)*edge*(.16+max(0.,N.y)*.74);
    float falloff=1./(.07+dot(p,p)*2.8);
    vec3 toGem=normalize(normalMatrix* -p);
    float bounce=max(0.,dot(N,toGem))*.46+.04+2.4*lobe(R,toGem,16.);
    c+=light*vec3(.22,.62,.63)*falloff*bounce*(.32+bronze*.66);
    c*=.79+.32*grit.g+.16*pit.g;
    c+=vec3(.091,.05,.022)*smoothstep(.24,.53,p.y)*max(N.z,0.);
    c+=vec3(.012,.128,.127)*smoothstep(.03,.26,-N.y)*smoothstep(.35,.76,N.z)*max(0.,N.x*sideSign)*.72;
    c+=warm*max(0.,wear-.155)*.63*trench;
    if(metal.w==0.)c+=warm*(.25+.31*wear);
    c+=vec3(.018,.034,.057)*(.36+max(N.y,0.));
    gl_FragColor=vec4(c*metal.y*vec3(.56,.53,.53),1.);
    ${output}
   }`
 })
}

// The halves share their interference pattern in the solved camera.
export function halfPearl(left,light){
 const radius=.244
 const shell=new T.SphereGeometry(radius,56,28,0,Math.PI*2,0,Math.PI/2)
 shell.rotateZ(Math.PI/2)
 const surface=new T.ShaderMaterial({
  uniforms:{light,signX:{value:left?1:-1}},
  vertexShader:`
   varying vec3 p,n,v;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    p=position/.244;
    n=normalMatrix*normal;
    v=-mv.xyz;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform float signX,light;
   varying vec3 p,n,v;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    vec3 q=p*vec3(signX,1.,1.);
    float wave=sin(8.*q.y-4.*q.x+3.*sin(3.*q.x+q.z)+2.*q.z);
    float pearl=sin(9.*q.x+6.*q.y+wave+.67*sin(18.*q.z-5.*q.y));
    float rim=pow(max(0.,1.-abs(dot(N,V))),1.9);
    vec3 R=reflect(-V,N);
    float glint=max(0.,dot(R,normalize(vec3(-.6,.62,.63))));
    vec3 c=mix(vec3(.04,.55,.64),vec3(.93,.52,.166),.48+.38*wave);
    c=mix(c,vec3(.75,.42,.82),.32+.32*pearl);
    c*=.75+.29*q.y+.12*wave+.13*pearl;
    c+=vec3(.34,.9,.87)*pow(max(0.,-R.y),4.)*.54;
    float fleck=sin(27.*q.x+13.*sin(q.y*3.+wave*.4)+31.*q.z);
    c+=vec3(1.,.75,.42)*.16*smoothstep(.32,1.,fleck)*max(0.,pearl);
    c+=vec3(1.,.92,.81)*(rim*1.42+4.*pow(glint,55.)+.42*pow(glint,4.));
    c+=vec3(.65,.89,.94)*smoothstep(.84,.99,dot(R,normalize(vec3(.71,-.44,.32))));
    c+=vec3(.3,.67,.82)*exp(-55.*abs(p.x));
    if(abs(p.x)<.00001)c=vec3(1.54,1.81,1.65)+.16*wave;
    gl_FragColor=vec4(c*light*.7,1.);
    ${output}
   }`
 })
 const gem=new T.Mesh(shell,surface)
 gem.name='Half pearl'
 gem.add(new T.Mesh(new T.CircleGeometry(radius,56).rotateY(Math.PI/2),surface))
 // A short veil of scattered light. It remains depth-tested behind the digits.
 const glow=new T.Mesh(new T.PlaneGeometry(1.12,1.12),new T.ShaderMaterial({
  uniforms:{light},depthWrite:false,blending:T.AdditiveBlending,transparent:true,
  vertexShader:`varying vec2 st;
   void main(){
    st=uv-.5;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 st;
   uniform float light;
   void main(){
    float d=dot(st,st);
    gl_FragColor=vec4(vec3(.32,.68,.89)*light*exp(-d*31.)*.25,1.);
   }`
 }))
 glow.position.x=-.055
 gem.add(glow)
 return gem
}
