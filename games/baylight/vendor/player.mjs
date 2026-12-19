// World Never Ends · Baylight offline scene runtime. See NOTICES.txt.
import*as ee from"three";var Ct=`
float inkHash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float wash(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(inkHash(i),inkHash(i+vec2(1,0)),f.x),
            mix(inkHash(i+vec2(0,1)),inkHash(i+1.),f.x),f.y);
}
`,Uo=`
 vec2 p=inkPoint.xz;
 vec2 t=vec2(.14,-.41)*clockTime;
 vec2 flow=vec2(1.41*p.x+.32*p.y,3.9*p.y);
 float a=wash(flow*.46+t);
 float b=wash(flow+a*1.56-t*.72);
 float h=wash(flow*1.96+b*1.25+t);
 float plane=.56*a+.32*b+.12*h;
 float day=smoothstep(.22,.49,lit.r);
 float shine=smoothstep(.46,.49,plane)+.52*smoothstep(.62,.65,plane);
 vec3 deep=vec3(.006,.046,.139);
 vec3 tide=mix(vec3(.006,.616,.696),tint,.41);
 vec3 paint=mix(deep,tide,(.083+.34*shine)*(.36+.64*day));
 paint+=vec3(.003,.116,.155)*day;
 float glint=sin(15.*p.y+2.6*a+6.1*b-clockTime*1.9)*.5+.5;
 float side=abs(eye.x+.37*eye.z+.37*(b-.5));
 float lane=1.-smoothstep(.01,.34,side);
 float edge=smoothstep(.89,.988,glint)*smoothstep(.28,.68,h)*(.13+.87*day);
 float gold=smoothstep(.55,.67,.49*b+.36*h+.15*a)*lane;
 paint+=vec3(.23,.84,.91)*edge+vec3(1.6,1.17,.49)*gold;
 paint+=vec3(1.54,1.62,1.5)*smoothstep(.78,.86,plane)*(.26+.74*day);
 #ifdef VIVID
 // Distinguish the lit surface from the water in the shade of the galleries.
 paint*=mix(vec3(.48,.54,.79),vec3(.60,1.26,1.17),day);
 paint+=vec3(.18,.31,.27)*edge;
 #endif
 outgoingLight=paint;
`,No=`
 vec3 n=normalize(normal*mat3(viewMatrix));
 vec2 lay=vec2(inkPoint.x+.59*inkPoint.z,inkPoint.y+.27*inkPoint.z);
 float under=wash(lay*1.91);
 float dab=wash(lay*vec2(3.6,19.)+under*2.6);
 float bristle=under*.69+dab*.31;
 float value=dot(lit,vec3(.53,.35,.12))+.112*(bristle-.5);
 float light=smoothstep(.205,.253,value);
 float bright=smoothstep(.695,.747,value);
 float bounce=.44+.56*max(n.y,0.)+.21*smoothstep(.14,.32,n.x+n.z*.44);
 float v=dot(tint,vec3(.24,.67,.09));
 vec3 hue=max(vec3(.0),mix(vec3(v),tint,1.18));
 float red=smoothstep(.58,.84,1.-max(tint.g,tint.b)/max(.001,tint.r))*smoothstep(.025,.215,tint.r);
 vec3 shade=hue*vec3(.375,.51,1.22)*bounce+vec3(.003,.011,.059)*(.29+.84*bounce);
 shade+=vec3(.212,.004,.006)*red;
 shade*=.82+.37*under;
 vec3 sun=hue*vec3(1.43,1.09,.97)+vec3(.039,.013,.013);
 #ifdef VIVID
 shade*=vec3(.47,.55,.73);
 shade+=vec3(.13,.001,.001)*red;
 sun*=vec3(1.19,1.02,.88);
 #endif
 vec3 paint=mix(shade,sun,light);
 paint+=bright*(hue*vec3(.92,.76,.52)+vec3(.063,.032,.016));
 paint*=.9+.16*bristle+.06*smoothstep(.65,.69,dab);
 // Narrow light on the turning edge of a form, wider on polished surfaces.
 float edge=1.-max(0.,dot(n,eye));
 float rim=smoothstep(.66,.72,edge)*smoothstep(-.05,.28,n.x+.67*n.y);
 vec3 shine=reflect(-eye,n);
 float band=shine.y+.15*shine.x+.14*(bristle-.5);
 float gleam=smoothstep(.44,.48,band)*(1.-smoothstep(.74,.77,band));
 float glint=smoothstep(.82,.87,dot(shine,normalize(vec3(.34,.24,.93))));
 paint+=mix(vec3(.38,.51,.98),vec3(1.,.77,.42),light)*rim*(.058+.22*light+.25*alloy);
 paint+=alloy*(tint*.62+vec3(.097,.034,.009)+vec3(1.,.8,.48)*(gleam*.85+glint*.96));
 paint+=(1.-alloy)*glint*light*vec3(.21,.15,.127)*polish;
 paint+=smoothstep(.96,1.16,value)*min(lit.r,3.)*vec3(.091,.031,.01);
 outgoingLight=paint;
`;function Xe(e){return e==="anime"||e==="anime-vivid"}function jt(e,t,o,r,n){let i=n.palette==="monochrome",c=n.preset==="anime-vivid",s=new ee.MeshLambertMaterial(e),f=t?.kind==="water";return s.customProgramCacheKey=()=>(f?"cel-lagoon":"cel")+(c?"-vivid":""),c&&(s.defines={...s.defines,VIVID:1}),s.onBeforeCompile=a=>{Object.assign(a.uniforms,{clockTime:r,radiance:{value:o},alloy:{value:t?.metalness??0},polish:{value:1-(t?.roughness??.84)},gray:{value:i?1:0}}),a.vertexShader=`varying vec3 inkPoint;
`+a.vertexShader.replace("#include <project_vertex>",`
   #include <project_vertex>
   inkPoint=(instanceMatrix*vec4(position,1.)).xyz;
  `),a.fragmentShader=`varying vec3 inkPoint;
uniform float clockTime,radiance,alloy,polish,gray;
`+Ct+a.fragmentShader.replace("#include <lights_lambert_fragment>",`
    #include <lights_lambert_fragment>
    material.diffuseColor=vec3(1.);
   `).replace("#include <opaque_fragment>",`
    vec3 lit=reflectedLight.directDiffuse;
    vec3 eye=normalize(cameraPosition-inkPoint);
    vec3 tint=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.82));
    ${f?Uo:No}
    outgoingLight+=radiance*tint;
    if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=diffuseColor.rgb;
    outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.276,.63,.094))),gray);
    #include <opaque_fragment>
   `)},s}function qo(){return new ee.ShaderMaterial({side:ee.BackSide,depthWrite:!1,vertexShader:`varying vec3 d;
   void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(d,1.);}`,fragmentShader:Ct+`
   varying vec3 d;
   void main(){
    vec3 r=normalize(d);
    float y=max(.0,r.y);
    vec3 col=mix(vec3(1.,.821,.689),vec3(.054,.435,.97),smoothstep(0.,.36,y));
    col=mix(col,vec3(.028,.154,.691),smoothstep(.24,1.,y));
    vec2 p=3.1*r.xz/(.2+y);
    float u=.63*wash(p)+.27*wash(2.63*p)+.1*wash(6.83*p);
    u+=.047*wash(13.16*p)+.026*wash(26.4*p);
    float fog=smoothstep(.56,.582,u)*smoothstep(.01,.2,y);
    vec3 c=mix(vec3(.72,.791,1.),vec3(1.13,1.12,1.06),smoothstep(.617,.63,u));
    col=mix(col,c,fog);
    col+=vec3(1.4,.84,.32)*pow(max(0.,dot(r,normalize(vec3(.68,.49,-.82)))),14.);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`})}var Vo=`
 varying vec2 st;
 uniform sampler2D inkColor,inkDepth;
 uniform vec2 size;
 uniform bool mono,resolveFour;
 uniform float exposure;
 float z(vec2 uv){return texture2D(inkDepth,uv).r;}
 vec4 sampleCel(vec2 uv){
  vec4 raw=texture2D(inkColor,uv);
  if(raw.a<=.00001)return vec4(0.);
  // Catch narrow ridges at one texel, then widen the major contours.
  vec2 x=vec2(1./size.x,0.),y=vec2(0.,1./size.y);
  float depth=z(uv);
  float stepSize=5.*size.x;
  vec2 slope=(vec2(z(uv-x)+z(uv+x),z(uv-y)+z(uv+y))-2.*depth)*stepSize;
  float fine=smoothstep(.65,5.,max(slope.x,slope.y));
  // Bold Atlas ink. Major edges are two pixels wide on a 256px tile.
  const float boldWidth=8./1024.;
  // Normalize by the radius so a wider sample does not ink shallow slopes.
  float radius=max(1.,floor(.5+size.x*boldWidth));
  x*=radius;y*=radius;
  vec4 d=vec4(z(uv-x),z(uv+x),z(uv-y),z(uv+y));
  vec2 breaks=(d.xz+d.yw-2.*depth)*stepSize/radius;
  float edge=smoothstep(.62,2.8,max(breaks.x,breaks.y));
  float fold=smoothstep(1.2,6.,-min(breaks.x,breaks.y));
  // Clear depth just beyond the silhouette gives a solid inside outline.
  // Widen the outside contour by 25%. Keep colour in narrow flags and spires
  // where both sides of the stroke would otherwise meet.
  vec2 bx=x*1.25,by=y*1.25;
  vec4 rim=step(vec4(.999),vec4(z(uv-bx),z(uv+bx),z(uv-by),z(uv+by)));
  float border=max(max(rim.x,rim.y),max(rim.z,rim.w));
  float narrow=max(rim.x*rim.y,rim.z*rim.w);
  vec3 col=exposure*raw.rgb/raw.a;
  col=min(col,vec3(.66))+max(col-.66,vec3(0.))/(1.+max(col-.66,vec3(0.))*2.59);
  #ifdef VIVID
   float v=dot(col,vec3(.25,.63,.12));
   col=pow(clamp(mix(vec3(v),col,1.21),.001,1.),vec3(1.075));
   col+=vec3(.002,.004,.019);
  #else
   col+=vec3(.006,.011,.029);
  #endif
  float stroke=max(.88*fine,max(.998*edge,.57*fold));
  stroke=max(border,stroke)*(1.-.22*narrow);
  col=mix(col,vec3(.0003,.001,.006),stroke);
  if(mono)col=vec3(dot(col,vec3(.27,.64,.09)));
  return vec4(col*raw.a,raw.a);
 }
 void main(){
  vec4 pixel;
  if(!resolveFour){
   pixel=sampleCel(st);
  }else{
   vec2 d=.5/size;
   pixel=.25*(sampleCel(st+d)+sampleCel(st-d)+sampleCel(st+vec2(d.x,-d.y))+sampleCel(st+vec2(-d.x,d.y)));
  }
  gl_FragColor=vec4(pixel.rgb/max(pixel.a,.00001),pixel.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=gl_FragColor.a;
 }
`;function Dt(e,t){let{r:o,c:r,s:n,draw:i,dispose:c}=e,s=r.isOrthographicCamera,f=t.style.palette==="monochrome",[a,l]=n.children.filter(w=>w.isDirectionalLight),u=t.mini[3];a.position.copy(a.target.position).addScaledVector(new ee.Vector3(.89,1,.59),u),a.color.set(16768961),a.intensity=5.26,l.color.set(10268671),l.intensity=.65,n.fog=null,o.toneMapping=ee.NoToneMapping;for(let w of n.children)w.userData.sky&&(w.isPoints&&(w.visible=!1),w.isMesh&&(w.material.dispose(),w.material=qo()));let d=new ee.Scene,g=new ee.OrthographicCamera(-1,1,1,-1,.01,2),m=new ee.Vector2,h=new ee.WebGLRenderTarget(1,1,{type:o.extensions.has("EXT_color_buffer_float")?ee.HalfFloatType:ee.UnsignedByteType,depthTexture:new ee.DepthTexture(1,1)}),y={value:!1},p=new ee.ShaderMaterial({defines:t.style.preset==="anime-vivid"?{VIVID:1}:{},depthTest:!1,depthWrite:!1,uniforms:{resolveFour:y,inkColor:{value:h.texture},inkDepth:{value:h.depthTexture},size:{value:m},inv:{value:r.projectionMatrixInverse},basis:{value:r.matrixWorld},span:{value:Math.max(1,u)},mono:{value:f},exposure:{value:1},bloomGain:{value:1},relight:{value:!1},sunDir:{value:new ee.Vector3},sunTint:{value:new ee.Color},haze:{value:0},horizon:{value:new ee.Color},fillTint:{value:new ee.Color}},vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:s?Vo:`
   varying vec2 st;
   uniform sampler2D inkColor,inkDepth;
   uniform mat4 inv,basis;
   uniform vec2 size;
   uniform float span,exposure,bloomGain,haze;
   uniform vec3 sunDir,sunTint,horizon,fillTint;
   uniform bool relight;
   uniform bool mono;
   float depthAt(vec2 uv){return 1.-texture2D(inkDepth,uv).r;}
   void main(){
    vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
    float depth=depthAt(st);
    vec4 q=inv*vec4(st*2.-1.,1.-depth*2.,1.);
    vec3 pos=q.xyz/q.w;
    float dist=length(pos);
    vec3 ray=mat3(basis)*normalize(pos);
    float crease=max(depthAt(st+dx)+depthAt(st-dx),depthAt(st+dy)+depthAt(st-dy))-2.*depth;
    float line=smoothstep(.003,.048,crease/max(depth,.00012));
    vec3 col=texture2D(inkColor,st).rgb;
    vec3 glow=vec3(.0);
    vec3 soft=vec3(.0);
    vec2 stepper=vec2(.863,.505);
    for(int j=0;j<8;j++){
     stepper=mat2(-.737,-.676,.676,-.737)*stepper;
     vec2 delta=stepper/size;
     vec3 light=texture2D(inkColor,st+delta*(1.4+float(j)*.0027*size.y)).rgb;
     glow+=min(vec3(3.),max(light-.67,vec3(0.)));
     soft+=texture2D(inkColor,st+.875*delta).rgb;
    }
    col=mix(col,soft*.125,.27);
    col=mix(col,vec3(.001,.003,.016),line*.85);
    float air=smoothstep(.17,1.18,dist/span)*.095;
    #ifdef VIVID
    // Keep the ink and the shadows deep. Let distant silhouettes recede
    // without spreading a milky wash across the entire image.
    air*=.18;
    col=mix(col,soft*.125,.06);
    #endif
    if(depth>.000001)col=mix(col,vec3(.17,.47,.965),air);
    #ifdef VIVID
    col+=glow*.011*bloomGain;
    #else
    col+=glow*.023*bloomGain;
    #endif
    if(relight){
     float shine=pow(max(0.,dot(ray,sunDir)),18.);
     col+=sunTint*.35*shine*smoothstep(.07,.51,dist/span);
    }else{
     float shine=pow(max(0.,dot(ray,normalize(vec3(.57,.385,-.87)))),18.);
     #ifdef VIVID
     shine*=.39;
     #endif
     col+=vec3(1.02,.41,.19)*shine*.25*smoothstep(.07,.51,dist/span);
     float backlight=pow(max(0.,dot(ray,normalize(vec3(.63,.47,-.78)))),13.);
     float axis=dot(ray,normalize(vec3(.71,-.69,.12)));
     float cut=pow(abs(cos(axis*29.+.9)),22.)*.27+pow(abs(cos(axis*13.)),15.)*.49;
     col+=vec3(1.,.67,.45)*backlight*cut*smoothstep(.04,.55,dist/span);
    }
    if(depth>.000001)col=mix(horizon,col*fillTint,exp(-haze*haze*dist*dist));
    col*=exposure*(1.08-1.32*dot(st-.5,st-.5));
    col=min(col,vec3(.68))+max(col-.68,vec3(0.))/(1.+max(col-.68,vec3(0.))*2.67);
    #ifdef VIVID
    float luma=dot(col,vec3(.25,.63,.12));
    col=clamp(mix(vec3(luma),col,1.16),vec3(.0008),vec3(1.));
    col=pow(col,vec3(1.10));
    #endif
    if(mono)col=vec3(dot(col,vec3(.27,.64,.09)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`});e.ink=p.uniforms;let C=new ee.Mesh(new ee.PlaneGeometry(2,2),p);return C.frustumCulled=!1,d.add(C),e.draw=(w=0,z,v)=>{o.getDrawingBufferSize(m),y.value=s&&m.x<=512,y.value&&m.multiplyScalar(2),h.setSize(m.x,m.y),o.setRenderTarget(h);try{i(w,!1,v),e.primary={draws:o.info.render.calls,triangles:o.info.render.triangles}}finally{o.setRenderTarget(null)}o.render(d,g)},e.dispose=()=>{h.dispose(),p.dispose(),C.geometry.dispose(),c()},e}import*as _ from"three";function Pt(e,t){let{index:o,faceMaterials:r}=e;if(!t){if(r?.some(a=>a!==0))throw Error("Missing material assignments for "+e.name);return{index:o,groups:[]}}let n=Array(t.length).fill(0);for(let a=0;a<o.length/3;a++){let l=r?.[a]??0;if(!t[l])throw Error("Undefined material slot "+l+" on "+e.name);n[l]+=3}let i=0,c=[],s=n.map((a,l)=>{let u=i;return c.push(i),i+=a,{start:u,count:a,slot:l,material:t[l]}}).filter(a=>a.count),f=new Uint32Array(o.length);for(let a=0;a<o.length;a+=3){let l=r?.[a/3]??0;f.set(o.subarray(a,a+3),c[l]),c[l]+=3}return{index:f,groups:s}}import*as X from"three";import*as fe from"three";function Go(e,t,o){let r=new fe.Box3,n=new fe.Vector3,i=new fe.Matrix4,c;for(let s of e.children){if(!s.isInstancedMesh)continue;let f=t.slots?.[s.geometry.userData.name];if(!(f?f.length===1&&t.surfaces?.[f[0]]?.kind==="water":s.userData.surfaceKind==="water"))continue;let l=s.geometry;l.boundingBox||l.computeBoundingBox();let u,d=0;for(let g=0;g<s.count;g++){s.getMatrixAt(g,i),r.copy(l.boundingBox).applyMatrix4(i),r.getSize(n);let m=o?i.elements[13]:r.max.y;if(n.y>Math.min(n.x,n.z)*.15||Math.abs(m-(u??m))>.01){d=0;break}u=m,d+=n.x*n.z}d>(c?.area??0)&&(c={water:s,level:u,area:d})}return c}function Ho(e,t,o){let r=e.clone();return r.customProgramCacheKey=()=>e.customProgramCacheKey()+"/reflection",r.onBeforeCompile=(n,i)=>{e.onBeforeCompile(n,i),n.uniforms.lake={value:t},n.uniforms.reflected={value:o},n.fragmentShader=`uniform sampler2D lake;
uniform mat4 reflected;
`+n.fragmentShader.replace("#include <opaque_fragment>",`
        vec4 p=reflected*vec4(wPosition,1.);
        if(p.w>0. && cameraPosition.y>wPosition.y){
          vec2 st=.5+.5*p.xy/p.w+vec2(j*.086,k*.28);
          vec3 reflectedLight=texture2D(lake,clamp(st,.001,.999)).rgb;
          outgoingLight=mix(outgoingLight,reflectedLight,.14+.61*clamp(sheen,0.,1.));
        }
        #include <opaque_fragment>`)},r}function Yo(e,t,o,r,n){let i=n.slice(4).filter(([f])=>Math.abs(f)>6).sort((f,a)=>f[2]-a[2]),c=[...n.slice(0,4),...i.slice(0,2)],s=Array.from({length:6},(f,a)=>new fe.Vector3().fromArray(c[a]??[0,0,0]));return new fe.ShaderMaterial({side:fe.DoubleSide,uniforms:{mirror:{value:e},reflected:{value:t},time:o,glintDir:{value:new fe.Vector3(.45,.57,-1).normalize()},glintColor:{value:new fe.Color(.33,.27,.17)},lamps:{value:s},lampCount:{value:c.length}},vertexShader:`
    uniform mat4 reflected;
    varying vec4 lookup;
    varying vec3 p;
    void main(){
      vec4 world=instanceMatrix*vec4(position,1.);
      p=world.xyz;
      lookup=reflected*world;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,fragmentShader:r+`
    varying vec4 lookup;
    varying vec3 p;
    uniform sampler2D mirror;
    uniform float time;
    uniform vec3 lamps[6],glintDir,glintColor;
    uniform int lampCount;
    float surface(vec2 q){
      vec2 a=vec2(.18*time,.24*time);
      vec2 f=q*vec2(1.65,2.65);
      f.y+=.19*n2(q*1.25+a);
      float b=n2(f+a);
      float h=n2(f*2.47-a+.66*b);
      float d=n2(f*5.13+a+1.28*h);
      return .57*b+.28*h+.113*d+.037*n2(f*8.6-a+1.06*d);
    }
    void main(){
      vec3 eye=normalize(cameraPosition-p);
      vec2 q=p.xz;
      float h=surface(q);
      float dx=surface(q+vec2(.021,0.))-h;
      float dz=surface(q+vec2(0.,.022))-h;
      vec3 norm=normalize(vec3(dx*1.31,1.,dz*1.85));
      vec2 uv=.5+.5*lookup.xy/lookup.w;
      float range=length(cameraPosition-p);
      // Ripples break distant highlights into short horizontal strips.
      float swell=n2(q*vec2(2.2,8.7)+time*.16);
      float crest=n2(q*vec2(4.7,12.4)-time*.27+h);
      vec2 offset=vec2(dx*.126,dz*.57)+vec2(.004,.021)*(h-.5);
      offset.y+=.038*(swell-.5);
      uv+=offset*clamp(13./range,.35,1.);
      vec3 reflection=texture2D(mirror,clamp(uv,.001,.999)).rgb;
      float grazing=pow(1.-clamp(dot(eye,norm),0.,1.),4.);
      float shadow=(.09+.91*smoothstep(2.1,5.8,p.z))*
        (1.-.84*smoothstep(11.,14.6,length(q-vec2(0,9))))*
        (.08+.92*smoothstep(.8,1.64,abs(p.x)));
      // Moving caustics through the shallows, strongest on the sunny side.
      float depth=cloud(q*.61);
      vec2 bed=q*vec2(1.48,1.34)+vec2(h-.5,swell-.5)*.42;
      float vein=abs(n2(bed*2.8+time*.09+.64*cloud(bed))-.49);
      float caustic=(1.-smoothstep(.012,.092,vein))*smoothstep(.36,.72,depth);
      vec3 scatter=mix(vec3(.001,.009,.007),vec3(.008,.075,.051),depth*depth*1.48);
      scatter+=vec3(.011,.079,.072)*caustic;
      float spark=pow(max(0.,dot(reflect(-eye,norm),glintDir)),235.);
      // Preserve dark reflected pilings in the deeper water.
      float occlusion=.74+.26*smoothstep(.001,.024,reflection.r);
      vec3 outColor=scatter*(.31+1.16*h)*shadow*occlusion;
      outColor+=smoothstep(.059,.49,shadow)*min(reflection,vec3(11.))*(.26+.68*grazing)*vec3(.92,.96,.92);
      outColor+=glintColor*spark*shadow;
      float sky=smoothstep(.6,.77,crest)*smoothstep(.48,.8,h);
      outColor+=vec3(.056,.129,.107)*sky*shadow*occlusion;
      // Strong anisotropy across the surface stretches a reflection
      // along each column base and lantern, breaking at wave crests.
      vec2 ray=-eye.xz/max(length(eye.xz),.001);
      vec2 across=vec2(ray.y,-ray.x);
      vec3 glimmer=vec3(0.);
      float fleck=smoothstep(.54,.78,.59*swell+.41*crest+.51*(h-.5));
      for(int i=0;i<8;i++){
        bool column=i>=6;
        if(!column && i>=lampCount)continue;
        vec3 source=column?vec3(i==6?4.35:-4.35,1.18,.45):lamps[min(i,5)];
        vec3 light=source-p;
        float along=dot(light.xz,ray);
        float width=max(2.,along+length(cameraPosition.xz-q));
        float lateral=dot(light.xz,across)/width+dx*.39+.006*(h-.5);
        float ridge=exp(-lateral*lateral*(column?4900.:7400.));
        float hill=dot(norm,normalize(normalize(light)+eye));
        float spec=pow(max(0.,hill),176.)*(.007+fleck*fleck*1.26);
        glimmer+=vec3(2.28,.89,.097)*spec*ridge*smoothstep(0.,1.4,along);
      }
      gl_FragColor=vec4(outColor+glimmer,1.);
    }`})}function _t(e,t,o,r,n,i=null){let c=Go(e,t,n);if(!c)return null;let{water:s,level:f}=c,a=new fe.WebGLRenderTarget(1,1,{type:r}),l=i?new fe.OrthographicCamera:new fe.PerspectiveCamera,u=new fe.Matrix4,d={value:0},g=s.material,m=Array.isArray(g)?g[0]:g,h=i?i(m,a.texture,u,o,t):n?Yo(a.texture,u,d,o,t.lights??[]):Ho(m,a.texture,u),y=s.castShadow;s.castShadow=!1,s.material=Array.isArray(g)?[h]:h;let p=new fe.Matrix4().multiplyScalar(0),C=[new fe.Plane(new fe.Vector3(0,1,0),-f)],w=!!(t.animation?.length||t.characters?.length);return{invalidate(z,v,M=1){if(p.elements.fill(0),n&&!i){let T=h.uniforms;z?(T.glintDir.value.copy(z),T.glintColor.value.copy(v).multiplyScalar(.33*M)):(T.glintDir.value.set(.45,.57,-1).normalize(),T.glintColor.value.setRGB(.33,.27,.17).multiplyScalar(M))}},update(z,v,M,T){d.value=T,v.updateMatrixWorld();let k=i?Math.min(1024,z.domElement.width):Math.min(1152,Math.max(384,Math.floor(z.domElement.width*.62))),x=i?k:Math.min(1024,Math.max(216,Math.floor(k/v.aspect)));if(l.copy(v),l.position.y=2*f-v.position.y,i){let{x:R,y:F,z:b,w:O}=v.quaternion;l.quaternion.set(-R,F,-b,O)}else l.rotation.set(-v.rotation.x,v.rotation.y,0,"YXZ");if(l.updateMatrixWorld(),u.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse),!w&&p.equals(u)&&a.width===k&&a.height===x)return;a.setSize(k,x);let A=z.getRenderTarget(),j=z.clippingPlanes,E=s.visible;s.visible=!1;try{(i||!n)&&(z.clippingPlanes=C),z.setRenderTarget(a),z.render(M,l),p.copy(u)}finally{s.visible=E,z.clippingPlanes=j,z.setRenderTarget(A)}},dispose(){a.dispose(),h.dispose(),s.material=g,s.castShadow=y}}}import*as Et from"three";var We={version:1,projection:"orthographic",camera:"mini",time:0,background:"transparent",reflections:{preset:"cinematic",plane:"largest-horizontal-water",maxLights:8},size:1024,format:"image/webp",quality:.97,reviewWidths:[260,156,54]};var Er=We.reflections.maxLights;import*as ue from"three";function Ge(e,t,o,r,n){let i=new ue.WebGLRenderTarget(1,1,{type:o,depthTexture:new ue.DepthTexture(1,1)}),c=new ue.Vector2,s=new ue.Scene,f=new ue.OrthographicCamera(-1,1,1,-1,.01,2),a=new ue.ShaderMaterial({depthTest:!1,depthWrite:!1,defines:{...r?{PLAYHOUSE:1}:{},...n?.[1]?{FOCUS:1}:{}},uniforms:{hdr:{value:i.texture},depth:{value:i.depthTexture},size:{value:c},focalPlane:{value:new ue.Vector2(...n??[1,0])},bloomGain:{value:1},contactGain:{value:1},originalBeam:{value:1},shafts:{value:0},sunDir:{value:new ue.Vector3},sunTint:{value:new ue.Color},proj:{value:e.projectionMatrix},inv:{value:e.projectionMatrixInverse},basis:{value:e.matrixWorld}},vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,fragmentShader:t+`
      varying vec2 st;
      uniform sampler2D hdr,depth;
      uniform mat4 inv,basis,proj;
      uniform vec3 sunDir,sunTint;
      uniform float bloomGain,contactGain,originalBeam,shafts;
      uniform vec2 size;
      uniform vec2 focalPlane;
      vec3 pointAt(vec2 p){
        vec4 q=inv*vec4(p*2.-1.,texture2D(depth,p).r*2.-1.,1.);
        return q.xyz/q.w;
      }
      void main(){
        vec3 pos=pointAt(st);
        float dist=length(pos);
        vec3 crossN=cross(dFdx(pos),dFdy(pos));
        vec3 n=crossN/max(1e-9,length(crossN));
        vec3 col=texture2D(hdr,st).rgb;
        #ifdef FOCUS
        // Axial distance keeps the focus plane flat. Reject samples across
        // depth breaks so the subject doesn't bleed into the background.
        float z=max(.001,-pos.z);
        float coc=abs(1.-focalPlane.x/z);
        float radius=min(7.,size.y*.019*focalPlane.y*max(0.,coc-.09));
        if(radius>.35){
          vec3 sum=col;
          float weight=1.;
          vec2 disk=vec2(1.,0.);
          for(int j=1;j<=20;j++){
            disk=mat2(-.7374,-.6755,.6755,-.7374)*disk;
            vec2 uv=st+disk*sqrt(float(j)*.05)*radius/size;
            float w=1.-smoothstep(.03,.16,abs(pointAt(uv).z+z)/z);
            sum+=texture2D(hdr,uv).rgb*w;
            weight+=w;
          }
          col=mix(col,sum/weight,smoothstep(.35,1.,radius));
        }
        #elif defined(PLAYHOUSE)
        // The first timber arch sits just in front of the focal range.
        float focus=1.-smoothstep(2.8,5.4,dist);
        if(focus>.01){
          vec3 nearColor=vec3(0.);
          for(int j=0;j<7;j++){
            vec2 v=vec2(cos(float(j)*.898),sin(float(j)*.898));
            nearColor+=texture2D(hdr,st+v*1.3/size).rgb;
          }
          col=mix(col,nearColor/7.,focus*.71);
        }
        #endif
        float jitter=hash12(gl_FragCoord.xy);
        float angle=6.28*jitter;
        vec2 d=vec2(cos(angle),sin(angle));
        float ao=0.;
        vec3 bloom=vec3(0.);
        for(int i=1;i<=16;i++){
          float t=float(i)/16.;
          d=mat2(-.7374,-.6755,.6755,-.7374)*d;
          vec2 off=d/size;
          vec3 v=pointAt(st+off*(1.65+t*t*clamp(250./dist,7.,42.)))-pos;
          float len=length(v)+.0001;
          ao+=max(0.,dot(n,v)/len-.104)*(1.-smoothstep(.012,.65,len));
          vec3 bright=texture2D(hdr,st+off*(1.+t*t*size.y*.041)).rgb;
          bloom+=clamp(bright-.59,0.,4.);
        }
        if(dist<60.) col*=max(.33,1.-ao*.119*contactGain);
        col+=bloom*.0085*bloomGain;
        // Integrate sky visibility along short rays towards the projected
        // light. Fade near screen edges where the depth buffer runs out.
        if(shafts>0.){
          vec3 local=sunDir*mat3(basis);
          float forward=-local.z;
          float toward=dot(local,normalize(pos));
          if(forward>.06 && toward>.3){
            vec4 light=proj*vec4(local,0.);
            vec2 delta=.5+.5*light.xy/light.w-st;
            float visible=0.;
            for(int i=0;i<18;i++){
              float t=(float(i)+jitter)/18.;
              vec2 uv=st+delta*t*.83;
              vec2 bounds=min(uv,1.-uv);
              float fade=smoothstep(.0,.06,min(bounds.x,bounds.y));
              visible+=fade*(1.-.55*t)*step(.999999,texture2D(depth,uv).r);
            }
            col+=sunTint*(visible*.04*shafts)*smoothstep(.3,.95,toward)*smoothstep(.06,.36,forward);
          }
        }
        #ifdef PLAYHOUSE
        vec3 eye=basis[3].xyz;
        vec3 ray=mat3(basis)*pos/dist;
        if(originalBeam>0.){
          // An elliptical opening, sampled in the plane of the upper roof.
          float beam=0.;
          for(int i=0;i<30;i++){
            float t=(float(i)+jitter)/30.*min(dist,31.);
            vec3 at=eye+ray*t;
            vec2 opening=at.xz+vec2(1.04,-.48)*(9.6-at.y)-vec2(10.9,1.38);
            float strand=opening.x+.55*opening.y;
            float stripes=.25+.8*pow(abs(sin(strand*3.4+.67)),14.)+.44*smoothstep(.25,.88,sin(strand*8.3));
            float w=exp(-.39*opening.x*opening.x-.21*opening.y*opening.y)*stripes;
            beam+=w*(.48+.35*n2(opening*1.56))*
              smoothstep(-2.,9.5,at.y);
          }
          col+=vec3(1.,.67,.34)*beam*min(dist,31.)*.0102*originalBeam;
          vec3 lightWell=vec3(9.95,9.5,1.3)-eye;
          float distanceToLight=max(length(lightWell),.0001);
          float gleam=clamp(dot(ray,lightWell/distanceToLight),0.,1.);
          col+=vec3(1.,.7,.38)*smoothstep(.58,1.,dist/distanceToLight)*
            (.094*pow(gleam,66.)+.50*pow(gleam,580.))*originalBeam;
        }
        col*=1.038-.51*dot(st-.5,st-.5);
        float luma=dot(col,vec3(.27,.62,.11));
        col=mix(col,vec3(luma),.126);
        col+=vec3(.0014,.0018,.0025)*(1.-smoothstep(.004,.044,luma));
        #endif
        if(any(isnan(col))||any(isinf(col)))col=texture2D(hdr,st).rgb;
        gl_FragColor=vec4(clamp(col,vec3(0.),vec3(50.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(jitter-.5)*.017;
      }
    `}),l=new ue.Mesh(new ue.PlaneGeometry(2,2),a);return l.frustumCulled=!1,s.add(l),{uniforms:a.uniforms,begin(u){u.getDrawingBufferSize(c),i.setSize(c.x,c.y),u.setRenderTarget(i)},finish(u){u.setRenderTarget(null),u.render(s,f)},dispose(){l.geometry.dispose(),a.dispose(),i.dispose()}}}var Oe=`
float hash12(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),
             mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);
}
float cloud(vec2 p){
  mat2 r=mat2(1.62,1.28,-1.28,1.62);
  float a=.5*n2(p);p=r*p;
  a+=.25*n2(p);p=r*p;a+=.125*n2(p);p=r*p;a+=.0625*n2(p);
  return a+.03125*n2(r*p);
}
`;function Ko(){return new X.ShaderMaterial({side:X.BackSide,depthWrite:!1,vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:Oe+`
    varying vec3 ray;
    void main(){
      vec3 dir=normalize(ray);
      float elev=max(.001,dir.y);
      vec3 col=mix(vec3(1.3,1.25,1.),vec3(.074,.32,.69),smoothstep(.02,.42,elev));
      vec2 p=dir.xz/(elev+.04)*4.25;
      float f=cloud(p+cloud(p*.59)*.67);
      float c=smoothstep(.465,.645,f)*smoothstep(.05,.25,elev);
      col=mix(col,mix(vec3(.96,.93,.91),vec3(2.1,1.86,1.46),smoothstep(.49,.69,f)),c);
      col+=vec3(3.,2.,1.)*pow(max(0.,dot(dir,normalize(vec3(.79,.44,-.61)))),12.);
      gl_FragColor=vec4(col*smoothstep(.015,.155,dir.y),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})}function $o(e){let t=new Float32Array(131072);for(let r=0,n=0;r<128;r++)for(let i=0;i<256;i++){let c=(i/256-.5)*2*Math.PI,s=(r/128-.5)*Math.PI,f=Math.sin(s),a=Math.sin(c)*Math.cos(s),l=Math.cos(c)*Math.cos(s),u=Math.max(0,l*.16+f*.24+a*.957),d=73*u**121+1.5*u**9+8*Math.max(0,l*.829+f*.43-a*.35)**52,g=e?f>.34+.06*Math.sin(15*c)?1.75+1.3*f:.16+.19*Math.sin(6*c)**2+.09*Math.sin(26*c+2*f):f>0?1.2+1.25*f:.34;t[n++]=g+d,t[n++]=g*(f>.4?1.03:.72)+d*.78,t[n++]=g*(f>.4?1.15:.46)+d*.45,t[n++]=1}let o=new X.DataTexture(t,256,128,X.RGBAFormat,X.FloatType);return o.mapping=X.EquirectangularReflectionMapping,o.needsUpdate=!0,o}function Zo(e,t){e.userData.clipBelow=-.82;let r=e.onBeforeCompile,n=e.customProgramCacheKey(),i=t==="marble",c=t==="vermilion",s=["oak","cedar","drift","walnut"].includes(t),f=t==="stucco",a=t==="velvet",l=t==="gilt"||t==="gold",u=l?"gilt":f?"lime":a?"flag":s?"lumber":i?"marble":c?"paint":"grain";e.customProgramCacheKey=()=>n+"/sun/"+u,e.onBeforeCompile=(d,g)=>{r(d,g),d.vertexShader=`varying vec3 here;
`+d.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      here=(instanceMatrix*vec4(position,1.)).xyz;`),d.fragmentShader=`varying vec3 here;
`+Oe+d.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        if(here.y<${-.82})discard;
        ${s?`
          vec2 fibres=here.xz*vec2(.87,5.17)+here.y*vec2(.73,2.05);
          float grain=cloud(fibres*2.21);
          float split=n2(vec2(fibres.x*5.,fibres.y*17.+5.*grain));
          vec3 wallNormal=cross(dFdx(here),dFdy(here));
          wallNormal/=max(length(wallNormal),1e-9);
          float face=1.-smoothstep(.36,.81,abs(wallNormal.y));
          float bark=cloud(vec2((here.x+here.z)*14.,here.y*1.7+grain));
          grain=mix(grain,bark,face);
          split=mix(split,bark,face);

          float worn=cloud(here.xz*vec2(6.,28.)+vec2(2.,12.)*here.y);
          float fleck=n2((here.xz+here.y)*130.);
          diffuseColor.rgb*=.23+.46*grain+.72*split;
          float dust=smoothstep(.66,.90,worn+.17*(fleck-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.24,.19),dust*.38);
          diffuseColor.rgb*=.74+.52*fleck;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.58,.12))),.15);
          diffuseColor.rgb+=vec3(.049,.044,.036)*smoothstep(.67,.94,split);
        `:f?`
          vec2 p=vec2(here.x*.79+here.z,here.y);
          float coarse=cloud(p*1.97);
          float salt=n2(p*75.);
          float mould=smoothstep(.57,.81,coarse+.24*(salt-.5));
          diffuseColor.rgb*=.53+.68*coarse+.18*salt-.57*mould;
        `:a?`
          float dye=cloud((here.xy+here.z*.17)*vec2(7.,2.));
          float fray=n2(here.xy*80.);
          diffuseColor.rgb*=.46+.62*dye;
          diffuseColor.rgb+=vec3(.22,.14,.09)*smoothstep(.6,.86,dye+.25*(fray-.5));
        `:i?`
          vec2 stone=vec2(dot(here.xz,vec2(.96,.48)),here.y);
          vec2 bend=stone+vec2(cloud(stone*4.),cloud(stone*6.))*.28;
          float vein=abs(sin(4.2*(bend.x-bend.y)+cloud(bend*9.)*2.8+cloud(bend*46.)*.68));
          float calcite=1.-smoothstep(.042,.158,vein);
          diffuseColor.rgb*=.38+1.17*cloud(bend*3.);
          diffuseColor.rgb+=vec3(.74,.58,.42)*calcite*pow(cloud(stone*2.4)+.12,2.);
        `:c?`
          float stain=cloud(here.xy*1.27);
          float pits=cloud(here.xy*14.7);
          diffuseColor.rgb*=.14+1.71*stain*stain+.46*pits;
          diffuseColor.rgb+=vec3(.032,.014,.004)*smoothstep(.69,.81,pits);
        `:""}
      `).replace("#include <opaque_fragment>",`
        {
        vec3 pos=here;
        float rad=length(pos.xz-vec2(0.,9.));
        float gallery=smoothstep(12.7,16.1,rad)*(1.-smoothstep(8.1,9.8,pos.y));
        float shade=1.-gallery*(.52+.28*smoothstep(1.6,3.12,mod(pos.y,3.12)));
        shade*=1.-.73*smoothstep(15.7,16.6,pos.z)*(1.-smoothstep(3.96,4.56,pos.y));
        // Directional pools of light at the eaves and breaks in the galleries.
        vec2 sunSpace=pos.xz-pos.y*vec2(.85,.32);
        float breaks=cloud(sunSpace*vec2(.67,.46));
        float stripe=smoothstep(.43,.57,breaks+.093*sin(sunSpace.x*3.+sunSpace.y*.41));
        float openStage=smoothstep(-1.8,.06,pos.z)*(1.-smoothstep(3.,5.,pos.z));
        float lightBank=exp(-.18*pow(abs(sunSpace.x-3.1+.31*sunSpace.y),2.));
        float direct=clamp(openStage*(.62*lightBank+.67*stripe)+gallery*(breaks*.32+.68*stripe),0.,1.);
        shade*=mix(1.,.62+direct*1.13,clamp(gallery+openStage,0.,1.));
        float glow=1.-smoothstep(.1,1.55,abs(pos.y-.78));
        float key=glow*openStage*(.45+.55*stripe);
        shade*=1.+.74*key;
        float under=smoothstep(-.5,.35,pos.y)*(1.-smoothstep(.36,.66,pos.y));
        shade*=1.-under*openStage*.44;
        // Broken sunlight falls across the decking where the eaves project.
        float yard=smoothstep(2.55,4.1,pos.z)*(1.-smoothstep(1.14,1.27,abs(pos.x)));
        float sunPatch=cloud(pos.xz*vec2(.93,.54));
        shade*=mix(1.,.55+.83*smoothstep(.38,.7,sunPatch+.071*sin(pos.z*6.)),yard);
        shade*=1.-.42*smoothstep(13.1,15.3,rad)*(1.-smoothstep(7.5,9.6,pos.y));

        float below=1.-smoothstep(-.54,.55,pos.y);
        shade*=1.-below*.85*(1.-smoothstep(2.57,3.,pos.z));
        shade*=1.-.71*smoothstep(4.56,8.,pos.y)*(1.-smoothstep(-1.95,.4,pos.z));
        shade*=1.-.72*(1.-smoothstep(-3.32,-2.1,pos.z));
        shade*=1.-.52*smoothstep(.52,1.1,abs(pos.x))*(1.-smoothstep(1.13,1.25,abs(pos.x)))*smoothstep(2.72,3.81,pos.z);
        shade*=1.-.5*(1.-smoothstep(.57,1.36,length(vec2(abs(pos.x)-4.35,pos.z-.45))))*(1.-smoothstep(.72,1.55,pos.y));
        // Discard invalid fragments before they obscure the surface behind
        // them and spread through linear filtering on software WebGL.
        if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))discard;
        outgoingLight*=shade;
        ${l?`
          float sun=1.-smoothstep(1.95,2.04,length((pos-vec3(0.,5.97,-2.))*vec3(.5,.5,3.)));
          outgoingLight=mix(outgoingLight, outgoingLight*vec3(1.45,1.,.46)+diffuseColor.rgb*.52,sun);
        `:""}
        // Damp pilings pick up broken caustics below the boards.
        float caustic=pow(max(0.,1.-abs(n2(pos.xy*vec2(9.,23.)+pos.z)-.5)*3.),5.);
        outgoingLight+=diffuseColor.rgb*vec3(.9,.59,.21)*(.3+1.7*caustic)*below*smoothstep(-.4,2.,pos.z);
        outgoingLight+=diffuseColor.rgb*vec3(.23,.19,.12)*key;
        }
        #include <opaque_fragment>`)}}function Qo(e,t){let o=new Set;for(let[a,l]of Object.entries(t.slots??{}))l.some(u=>t.surfaces?.[u]?.kind==="glass")&&l.some(u=>{let d=t.materials[u];return Array.isArray(d)&&d[1]>1})&&o.add(a);if(!o.size)return;let r=document.createElement("canvas");r.width=r.height=128;let n=r.getContext("2d"),i=n.createRadialGradient(64,64,0,64,64,64);for(let[a,l]of[[0,1],[.09,.38],[.22,.1],[.45,.035],[1,0]])i.addColorStop(a,"rgba(255,255,255,"+l+")");n.fillStyle=i,n.fillRect(0,0,128,128);let c=new X.CanvasTexture(r),s=new X.SpriteMaterial({map:c,color:new X.Color(2.48,.68,.042),blending:X.AdditiveBlending,depthWrite:!1,fog:!1}),f=0;for(let a of e.children){if(!a.isInstancedMesh||!o.has(a.geometry.userData.name))continue;a.castShadow=!1;let l=a.instanceMatrix.array;for(let u=0;u<a.count&&f<160;u++,f++){let d=u*16,g=Math.hypot(l[d],l[d+1],l[d+2]),m=new X.Sprite(s);m.position.fromArray(l,d+12),m.position.y-=.059*g,m.scale.setScalar(1.28*g),e.add(m)}}return c}function ct(e,t,o,r){let[n,i]=e.children.filter(f=>f.isDirectionalLight);r?(n.position.set(32,32,20),n.target.position.set(-1,1,6)):n.position.x=2*n.target.position.x-n.position.x,n.color.set(r?16768942:o.sun??16768942),n.intensity=r?6.05:3.4,i.position.set(-.3,.61,1),i.color.set(16772570),i.intensity=.47;let c=e.children.find(f=>f.isHemisphereLight);c.color.set(r?13032703:o.sky??13032703),c.groundColor.set(15246195),c.intensity=r?.44:o.ambient??.72,t.shadowMap.type=X.PCFShadowMap,n.shadow.mapSize.setScalar(Math.min(r?3072:2048,t.capabilities.maxTextureSize)),n.shadow.normalBias=.012,n.shadow.bias=-9e-5,n.shadow.radius=2,e.fog=new X.FogExp2(13545866,r?.0054:o.haze??e.fog?.density??.0036);let s=t.extensions.has("EXT_color_buffer_float");return s&&(e.environment=$o(r)),e.environmentIntensity=.275,t.toneMapping=X.ACESFilmicToneMapping,t.toneMappingExposure=r?1.03:o.exposure??1,s?X.HalfFloatType:X.UnsignedByteType}function Ke(e,t,o){if(e.updateProjectionMatrix(),!o)return;let[r,,n,i]=t,c=Math.hypot(e.position.x-r,e.position.z-n),s=e.rotation.y-i,f=Math.abs(Math.atan2(Math.sin(s),Math.cos(s))),a=X.MathUtils.clamp((4-c)*.3,0,1)*Math.max(0,1-f*1.8);e.projectionMatrix.elements[8]=-o*a,e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}var Lt=new WeakSet;function Bt(e,t,o){if(Lt.has(e))return e;let{s:r,c:n,r:i,update:c,dispose:s}=e,f=t.style?.treatment==="playhouse",a=ct(r,i,t.environment??{},f),l=new Set;for(let p of r.children){if(p.userData.sky&&(p.isPoints&&(p.visible=!1),p.isMesh&&(p.material.dispose(),p.material=Ko())),!f||!p.isInstancedMesh)continue;let C=t.slots?.[p.geometry.userData.name],w=Array.isArray(p.material)?p.material:[p.material];for(let[z,v]of w.entries())l.has(v)||(l.add(v),Zo(v,C?.[z]))}let u=_t(r,t,Oe,a,f),d=(o?.lens??Ge)(n,Oe,a,f,t.style.focus),g=f?Qo(r,t):null,m=new X.MeshBasicMaterial({color:1121314,side:X.DoubleSide,fog:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:1.2,polygonOffsetUnits:2}),h=new X.MeshBasicMaterial({color:16766871,side:X.DoubleSide,wireframe:!0,fog:!1,toneMapped:!1,transparent:!0,opacity:.47,depthWrite:!1});e.film=d,e.invalidateReflection=u?.invalidate;function y(){let p=r.children.filter(w=>w.visible&&(w.isSprite||w.userData.sky)),C=i.autoClear;try{for(let w of p)w.visible=!1;r.overrideMaterial=m,i.render(r,n),e.primary={draws:i.info.render.calls,triangles:i.info.render.triangles},i.autoClear=!1,r.overrideMaterial=h,i.render(r,n)}finally{for(let w of p)w.visible=!0;i.autoClear=C,r.overrideMaterial=null}}return e.draw=(p=0,C=!1,w)=>{if(e.pickOverride=C?m:null,Ke(n,t.spawn,t.style?.framing?.[1]),c(p,w),C)return y();(!o||o.reflected(n))&&u?.update(i,n,r,p),d.begin(i),i.render(r,n),e.primary={draws:i.info.render.calls,triangles:i.info.render.triangles},d.finish(i)},e.dispose=()=>{m.dispose(),h.dispose(),g?.dispose(),d.dispose(),u?.dispose(),r.environment?.dispose(),s()},Lt.add(e),e}import*as _e from"three";async function It(e){let t=[],o=e.style?.preset??"classic",r=o==="classic"||o==="cinematic";if(r&&e.fixtures.some(n=>n.type==="area")){let{RectAreaLightUniformsLib:n}=await import("three/addons/lights/RectAreaLightUniformsLib.js");_e.UniformsLib.LTC_HALF_1||n.init()}for(let n of e.fixtures){let{type:i,color:c,intensity:s,position:f,target:a,width:l,height:u}=n;if(i==="area"&&r){let d=new _e.RectAreaLight(c,s,l,u);d.position.fromArray(f),f[0]===a[0]&&f[2]===a[2]&&d.up.set(0,0,-1),d.lookAt(...a),t.push(d)}else{let d=i==="spot"?new _e.SpotLight(c,s,n.distance,_e.MathUtils.degToRad(n.angle),n.penumbra):new _e.SpotLight(c,Math.min(1e4,s*l*u),0,Math.PI*.48,1);d.position.fromArray(f),d.target.position.fromArray(a),t.push(d,d.target)}}return t}import*as le from"three";import*as be from"three";var Jo=`
 varying vec3 ray;
 void main(){
   ray=position;
   vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
   gl_Position=clip.xyww;
 }
`,en=`
 varying vec3 ray;
 uniform vec3 sunDirection,sunColor,zenith,horizon;
 uniform float clouds,stars,sunPower,moon,haze;

 float hash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float noiseAt(vec2 p){
   vec2 i=floor(p), f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
              mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }

 // A stereographic chart avoids both an azimuth seam and a dense pole.
 float starlight(vec3 dir){
   vec2 p=dir.xz*135./(1.+max(0.,dir.y));
   vec2 cell=floor(p);
   float mag=hash(cell);
   vec2 offset=vec2(hash(cell+13.),hash(cell-71.))-.5;
   vec2 delta=fract(p)-.5-.65*offset;
   float d2=dot(delta,delta);
   float size=.04+.036*smoothstep(.985,1.,mag);
   float footprint=length(fwidth(p))*.32;
   float area=size*size+footprint*footprint;
   float core=exp(-d2/area)*size*size/area;
   float halo=.13*exp(-d2*38.)*smoothstep(.994,1.,mag);
   return (core+halo)*smoothstep(.88,1.,mag)*smoothstep(0.,.16,dir.y);
 }

 vec3 luminary(vec3 dir,float toward){
   float d=length(dir-sunDirection);
   float radius=mix(.017,.038,moon);
   float aa=max(.0002,.65*fwidth(d));
   float disk=1.-smoothstep(radius-aa,radius+aa,d);
   float surface=1.;
   if(moon>0. && disk>0.){
     // Project fine lunar markings onto a rounded face.
     vec3 axis=abs(sunDirection.y)>.98?vec3(1.,0.,0.):vec3(0.,1.,0.);
     vec3 right=normalize(cross(sunDirection,axis));
     vec2 uv=vec2(dot(dir,right),dot(dir,cross(right,sunDirection)))/radius;
     float maria=.67*noiseAt(3.7*uv)+.33*noiseAt(13.*uv);
     surface=(.54+.46*sqrt(max(0.,1.-dot(uv,uv))))*(.7+.6*maria);
   }
   float aureole=.019/(.014+d*d*6.)+.45*exp(-26.*d);
   float scatter=pow(toward,8.)*(.20+.55*haze);
   return sunColor*sunPower*(mix(12.,1.65,moon)*disk*surface+
     mix(1.,.20,moon)*aureole+mix(1.,.085,moon)*scatter);
 }

 vec3 cloudLayer(vec3 dir,vec3 sky,float toward){
   // Project onto a high layer and rotate each octave. Fade the finest
   // details at glancing angles where they fall below a pixel.
   vec2 p=dir.xz*2.35/(max(0.,dir.y)+.105)+vec2(9.2,-7.4);
   float footprint=length(fwidth(p));
   mat2 turn=mat2(1.68,1.23,-1.23,1.68);
   p+=.84*noiseAt(.76*p);
   float base=noiseAt(p);
   float density=.5*base+.25*noiseAt(turn*p);
   vec2 q=turn*(turn*p);
   density+=.125*noiseAt(q);
   density+=.125*mix(.68*noiseAt(turn*q)+.32*noiseAt(turn*(turn*q)),
                     .5,smoothstep(.025,.1,footprint));
   float cutoff=.79-.61*clouds;
   float cover=smoothstep(cutoff-.08,cutoff+.08,density);
   cover*=smoothstep(.01,.18,dir.y)*smoothstep(0.,.09,clouds);
   // A second density sample along the light casts shadows inside the
   // cloud bank. Thin areas transmit the light around the disk.
   float slope=base-noiseAt(p+sunDirection.xz*.34);
   float thick=smoothstep(cutoff-.04,cutoff+.21,density);
   float light=clamp(.55+.92*slope+.31*sunDirection.y-.47*thick,0.,1.);
   vec3 ambient=mix(zenith,horizon,.46)*(.44+.39*light);
   vec3 direct=sunColor*sunPower*mix(1.,.065,moon);
   vec3 cloud=ambient+direct*(.18+light*light*1.35+2.6*(1.-thick)*pow(toward,10.));
   return mix(sky,cloud,cover*(.64+.36*thick));
 }

 void main(){
   vec3 dir=normalize(ray);
   float toward=clamp(dot(dir,sunDirection),0.,1.);
   float height=max(0.,dir.y);
   float air=exp(-height*mix(7.,2.2,haze));
   vec3 sky=mix(zenith,horizon,air);
   sky+=luminary(dir,toward);
   if(stars>0.)sky+=stars*vec3(.87,1.08,1.48)*starlight(dir);
   if(clouds>0.)sky=cloudLayer(dir,sky,toward);
   sky*=.14+.86*smoothstep(-.48,0.,dir.y);
   gl_FragColor=vec4(sky,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`;function Ft(){let e=new be.ShaderMaterial({side:be.BackSide,depthWrite:!1,vertexShader:Jo,fragmentShader:en,uniforms:{sunDirection:{value:new be.Vector3(.6,.5,-.7).normalize()},sunColor:{value:new be.Color(16773325)},zenith:{value:new be.Color(4624090)},horizon:{value:new be.Color(16771012)},clouds:{value:.35},stars:{value:0},sunPower:{value:1},moon:{value:0},haze:{value:.2}}}),t=new be.Mesh(new be.BoxGeometry(2,2,2),e);return t.userData.sky=!0,t.renderOrder=10,t.frustumCulled=!1,t}var tn={day:{label:"Daylight",icon:"sun",azimuth:44,elevation:49,key:114,fill:108,shadow:92,tint:"#fff0cd",zenith:"#3984cf",horizon:"#ffebce",clouds:36,haze:15,stars:0,rays:28},golden:{label:"Golden",icon:"sunset",azimuth:333,elevation:16,key:132,fill:73,shadow:100,tint:"#ffb360",zenith:"#596598",horizon:"#ff9b54",clouds:39,haze:29,stars:0,rays:70},dusk:{label:"Dusk",icon:"sunrise",azimuth:24,elevation:6,key:50,fill:55,shadow:84,tint:"#ff919e",zenith:"#242656",horizon:"#de7082",clouds:29,haze:19,stars:55,rays:26},night:{label:"Night",icon:"moonStar",azimuth:336,elevation:27,key:37,fill:46,shadow:95,tint:"#b3dbff",zenith:"#0a1030",horizon:"#385078",clouds:17,haze:11,stars:100,rays:15},cloud:{label:"Cloudy",icon:"cloud",azimuth:65,elevation:36,key:29,fill:152,shadow:46,tint:"#dae6ff",zenith:"#5c7699",horizon:"#c2d0db",clouds:87,haze:44,stars:0,rays:0}};var lt=e=>"#"+e.getHexString(),Rt=le.MathUtils.degToRad,Ot=le.MathUtils.radToDeg,on=(e,t)=>new le.Vector3().setFromSphericalCoords(1,Rt(90-t),Rt(180-e));function Wt(e,t,o=!1){let{s:r,r:n,c:i}=e,[c,s]=r.children.filter(Y=>Y.isDirectionalLight),f=r.children.find(Y=>Y.isHemisphereLight),a=r.children.filter(Y=>Y.userData.sky&&Y.visible),l=a.find(Y=>Y.isMesh)?.material.uniforms?.skyExposure,u=c.position.clone(),d=u.clone().sub(c.target.position),g=d.clone().normalize(),{background:m,fog:h,environment:y,environmentIntensity:p}=r,{toneMapping:C,toneMappingExposure:w}=n,z={sun:c.color.clone(),key:c.intensity,sky:f.color.clone(),ground:f.groundColor.clone(),fill:f.intensity,rim:s.color.clone(),edge:s.intensity,shadow:c.shadow.intensity,radius:c.shadow.radius},v=!!i.isOrthographicCamera,M=!!e.ink,T=t.mini[3],k=!!e.film||v&&t.style?.preset==="cinematic",A=(t.style?.preset??"classic")==="classic"&&(o||t.lighting&&Object.keys(t.surfaces??{}).length>0)&&n.extensions.has("EXT_color_buffer_float"),j=!k&&!M&&!m,E={azimuth:Math.round((Ot(Math.atan2(g.x,-g.z))+360)%360),elevation:Math.round(Ot(Math.asin(g.y))),key:100,fill:100,shadow:100,softness:100,tint:lt(z.sun),zenith:m?lt(m):j?"#0a1641":"#428cd9",horizon:m?lt(m):j?"#764257":"#ffeacc",clouds:m||j?0:35,stars:j?72:0,haze:Math.min(100,Math.round((h?.density??0)*T*50)),ev:0,bloom:k||M?100:0,contact:k?100:0,rays:0},R=t.style?.treatment==="playhouse",F=t.lighting??{preset:"world"};function b(Y){let{preset:oe,...ie}=Y;return oe==="world"?{...F,...ie}:{...Y}}function O(Y){let{preset:oe,...ie}=b({preset:Y});if(oe==="world")return{...E,...ie};let ae={...E,bloom:100,contact:100,...tn[oe]};return R&&oe==="night"&&Object.assign(ae,{azimuth:113,elevation:45,fill:68,haze:22,ev:.4}),{...ae,...ie}}let V=new le.FogExp2,L,S,J,B,P,G=!1,N,K=e.draw;function re(){if(!(y||A)||!P||P===B)return;let Y=new le.Scene,oe=L.clone();oe.visible=!0,Y.add(oe);let ie=new le.PMREMGenerator(n);try{J?.dispose(),J=ie.fromScene(Y),B=P,r.environment=J.texture,e.invalidateReflection?.(L.material.uniforms.sunDirection.value,c.color,c.intensity/z.key)}finally{ie.dispose()}}function pe(){G=!0}function he(){r.environment=y,J?.dispose(),S?.dispose()}function ge(Y,oe,ie){if(G&&!oe&&(G=!1,re()),!S)return K(Y,oe,ie);S.begin(n),K(Y,oe,ie),e.primary={draws:n.info.render.calls,triangles:n.info.render.triangles},S.finish(n)}function ye(Y,oe=!1){let{preset:ie}=b(Y),ae=ie!=="world",I={...O(Y.preset),...Y},ve=ie==="night"||!ae&&j,Te=ae||I.azimuth!==E.azimuth||I.elevation!==E.elevation,xe=Te||["clouds","stars","zenith","horizon"].some(W=>I[W]!==E[W]),Me=Te?on(I.azimuth,I.elevation):g,Fe=Te?c.target.position.clone().addScaledVector(Me,d.length()):u;c.position.equals(Fe)||(c.position.copy(Fe),n.shadowMap.needsUpdate=!0);let Ve=new le.Color(I.zenith),ze=new le.Color(I.horizon),De=Ve.clone().lerp(ze,.36),ce=I.key/100,D=I.fill/100;c.color.copy(z.sun),(ae||I.tint!==E.tint)&&c.color.set(I.tint),c.intensity=z.key*ce,c.shadow.intensity=z.shadow*I.shadow/100,c.shadow.radius=z.radius*(I.softness/100),f.color.copy(z.sky),f.groundColor.copy(z.ground),s.color.copy(z.rim),xe&&(f.color.lerp(De,.73),f.groundColor.lerp(ze,.77),s.color.lerp(De,.72)),f.intensity=z.fill*D,s.intensity=z.edge*D;let q=xe||A&&o;r.environmentIntensity=(A?.275:p)*D*(q?ve?4:1.65:1),r.environment=q&&J?J.texture:y,r.background=xe?null:m;for(let W of a)W.visible=!xe;if(P=null,q){L||(L=Ft(),r.add(L));let W=L.material.uniforms;W.sunDirection.value.copy(Me),W.sunColor.value.copy(c.color),W.zenith.value.copy(Ve),W.horizon.value.copy(ze),W.sunPower.value=Math.min(2,ce*(ve?2.3:1)),W.clouds.value=I.clouds/100,W.stars.value=I.stars/100,W.haze.value=I.haze/100,W.moon.value=+ve,P=[I.azimuth,I.elevation,I.key,I.tint,I.zenith,I.horizon,I.clouds,I.haze,I.stars,ve].join(","),G=!oe}L&&(L.visible=xe&&!v),V.color.copy(xe?ze:h?.color??ze),V.density=ae||I.haze!==E.haze?I.haze*.02/T:h?.density??0;let H=xe||I.haze!==E.haze?V:h,Q=2**I.ev;if(M){let W=e.ink;W.exposure.value=Q,W.bloomGain.value=I.bloom/100,W.haze.value=H?.density??0,W.horizon.value.copy(V.color),W.sunDir.value.copy(Me),W.sunTint.value.copy(c.color).multiplyScalar(ce),W.fillTint.value.setRGB(1,1,1),xe&&W.fillTint.value.lerp(De,.38),W.fillTint.value.multiplyScalar(.58+.42*D),W.relight.value=xe||I.key!==100||I.tint!==E.tint}else{r.fog=v?null:H;let W=!v&&(I.bloom||I.contact||I.rays);l&&(l.value=W?1:Q),!k&&W&&!S&&(S=Ge(i,Oe,n.extensions.has("EXT_color_buffer_float")?le.HalfFloatType:le.UnsignedByteType,!1)),!W&&S&&(S.dispose(),S=null,delete e.primary),n.toneMapping=ae&&!k?le.ACESFilmicToneMapping:I.ev&&C===le.NoToneMapping?le.LinearToneMapping:C,n.toneMappingExposure=w*Q;let Z=e.film??S;if(Z){let se=Z.uniforms;se.bloomGain.value=I.bloom/100,se.contactGain.value=I.contact/100,se.shafts.value=I.rays/100,se.sunDir.value.copy(Me),se.sunTint.value.copy(c.color).multiplyScalar(ce),se.originalBeam.value=xe?0:ce}}let ne=[xe?P:"world",I.tint,I.key,I.fill,I.haze,I.shadow,I.softness].join("/");N!==ne&&(e.invalidateReflection?.(xe?Me:null,c.color,ce),N=ne)}return(t.lighting||A)&&ye({preset:"world"}),{settings:b,defaults:O,apply:ye,render:ge,anime:M,softShadows:n.shadowMap.type===le.PCFShadowMap,commit:pe,dispose:he}}import*as Ce from"three";function Ut(e,t){let{s:o,c:r,r:n,update:i}=e,c=new Ce.ShaderMaterial({side:Ce.DoubleSide,vertexShader:`
   varying vec3 n;
   void main(){
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    n=transformedNormal;
    #include <begin_vertex>
    #include <project_vertex>
    gl_PointSize=2.;
   }`,fragmentShader:`
   varying vec3 n;
   void main(){
    vec3 N=n/max(1e-8,length(n));
    if(!gl_FrontFacing)N=-N;
    float key=max(0.,dot(N,normalize(vec3(-.65,1.,.64))));
    float rim=max(0.,dot(N,normalize(vec3(1.,.45,-.32))));
    gl_FragColor=vec4(vec3(.185+.085*N.y+.54*key+.23*rim),1.);
   }`});c.defaultAttributeValues.normal=[0,0,1];let s=new Ce.Color(9474192),f=Ge(r,Oe,Ce.UnsignedByteType,!1);f.uniforms.bloomGain.value=0,f.uniforms.contactGain.value=1.45;function a(l,u){i(l,u),t.style?.framing&&Ke(r,t.spawn,t.style.framing[1]);let d=o.children.filter(p=>p.visible&&(p.userData.sky||p.isSprite)),{overrideMaterial:g,background:m}=o,{toneMapping:h}=n,y=n.getRenderTarget();try{for(let p of d)p.visible=!1;o.background=s,o.overrideMaterial=c,n.toneMapping=Ce.NoToneMapping,f.begin(n),n.render(o,r),e.primary={draws:n.info.render.calls,triangles:n.info.render.triangles},e.pickOverride=c,f.finish(n)}finally{n.setRenderTarget(y),n.toneMapping=h,o.background=m,o.overrideMaterial=g;for(let p of d)p.visible=!0}}return{draw:a,dispose(){c.dispose(),f.dispose()}}}var Nt={original:{label:"Original",colors:[]},arcade:{label:"Arcade",colors:["#100b24","#302264","#4046bd","#dc285e","#ce41c7","#f46a36","#9a8ff8","#00ce91","#20dcf8","#ffd335","#caff78","#fff6ef"]},"renaissance-gold":{label:"Renaissance gold",colors:["#110d0c","#291b17","#48251e","#113e3b","#8e2b21","#835135","#428471","#b57748","#d39537","#ecb96b","#f8d99c","#fff4dc"]},watercolour:{label:"Watercolour",colors:["#202c43","#45466c","#76587a","#a76670","#548baf","#82a892","#dfa09a","#96c6d8","#f7c78a","#b7dfce","#fde4b5","#fff8e8"]},monochrome:{label:"Monochrome",colors:["#101010","#262626","#3c3c3c","#525252","#686868","#7e7e7e","#949494","#a9a9a9","#bebebe","#d3d3d3","#e8e8e8","#fdfdfd"]}};var qt=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),$e=e=>"#"+e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join(""),ft=(e,t,o)=>e.map((r,n)=>r+(t[n]-r)*o),Vt=([e,t,o])=>.24*e+.68*t+.08*o;function dt(e){let t=Nt[e].colors.map(qt);return t.length?o=>{let r=qt(o),n=Vt(r);if(e==="monochrome")return $e(t[Math.min(11,Math.round(n/22))]);if(e==="arcade"){let[s,f,a]=r;if(f-s>30&&a-s>24)return $e(t[f>a+32?7:8]);if(s-f>55&&f<75)return $e(ft(t[1],t[3],Math.min(1,n/96)));if(n<142&&s>a+15)return $e(ft(t[1],t[5],Math.floor(n/24)/7))}let i,c=1/0;for(let s of t){let f=s.reduce((a,l,u)=>a+(r[u]-l)**2,0)+2*(n-Vt(s))**2;f<c&&(i=s,c=f)}return $e(ft(r,i,{"renaissance-gold":.17,arcade:1,watercolour:.82}[e]))}:o=>o}function Gt(e){if(!e.style)return e;let{preset:t,palette:o}=e.style,r=dt(o),n=Object.fromEntries(Object.entries(e.materials).map(([a,l])=>[a,typeof l=="string"?r(l):[r(l[0]),...l.slice(1)]])),i=e.lights.map(([a,l,u,d,...g])=>[a,l,u,r(d),...g]),c=["retro-90s","storybook","minimal"].includes(t),s=t==="retro-90s"?Object.fromEntries(Object.entries(e.surfaces??{}).filter(([,a])=>a.kind==="water")):{},f={...e,materials:n,lights:i,...c?{surfaces:s}:{}};return e.fixtures&&(f.fixtures=e.fixtures.map(a=>({...a,color:r(a.color)}))),!c&&e.surfaces&&o!=="original"&&(f.surfaces=Object.fromEntries(Object.entries(e.surfaces).map(([a,l])=>[a,l.layer?{...l,layer:{...l.layer,color:r(l.layer.color)}}:l]))),f}import*as je from"three";import{DataTexture as Ht,RedFormat as nn,RepeatWrapping as rn,LinearFilter as an,LinearMipmapLinearFilter as sn,SRGBColorSpace as cn}from"three";var U=512,Je=U-1,Qe=2*Math.PI,ln=e=>Math.max(0,Math.min(1,e)),ht=e=>e*e*(3-2*e),te=e=>ht(ln(e)),ut=e=>e-U*Math.floor(e/U);function ke(e,t){let o=Math.imul(e,2654435761)^Math.imul(t,2246822507);return o=Math.imul(o^o>>>16,2146121005),o=Math.imul(o^o>>>15,2221713035),((o^o>>>16)>>>0)/4294967296}function nt(e,t,o){let r=new Float32Array(e*t),n=new Float32Array(U*U);for(let s=0;s<r.length;s++)r[s]=2*ke(s,o)-1;let i=U/e,c=U/t;for(let s=0;s<U;s++){let f=Math.floor(s/c),a=f*e,l=(f+1)%t*e,u=ht(s/c-f),d=r[a]*(1-u)+r[l]*u;for(let g=0;g<e;g++){let m=(g+1)%e,h=r[a+m]*(1-u)+r[l+m]*u;for(let y=0;y<i;y++)n[s*U+g*i+y]=d+(h-d)*ht(y/i);d=h}}return n}var pt,Ze;function Yt(){return pt||(pt=[4,8,16,32,64,128,256,512].map(e=>nt(e,e,e+1723))),pt}function mt(e,t,o){let r=[];for(let n=0;n<e;n++){let i=[];for(let c=0;c<t;c++){let s=o+n*97+c;i.push({start:(ke(s,412)-.5)*.42,shade:ke(s,33)-.5,tilt:ke(s,17)-.5,wear:ke(s,697),knot:ke(s,83)})}r.push({shift:n%2*.5+ke(n,o)*.34,cells:i})}return r}function ot(e,t,o,r){let n=e[t],i=n.cells,c=i.length,s=o*c/U+n.shift+c,f=Math.floor(s),a=f%c,l=s-f;return l<i[a].start?(a=(a+c-1)%c,l++):l>1+i[(a+1)%c].start&&(a=(a+1)%c,l--),r.left=(l-i[a].start)*U/c,r.right=(1+i[(a+1)%c].start-l)*U/c,i[a]}function fn(e){let t=new Float32Array(2048);for(let o=0;o<1024;o++)t[2*o]=.1+.8*ke(o,e),t[2*o+1]=.1+.8*ke(o,e+1);return t}function dn(e,t,o){let r=Math.floor(e),n=Math.floor(t),i=2,c=2;for(let f=n-1;f<=n+1;f++)for(let a=r-1;a<=r+1;a++){let l=(a&31)+32*(f&31),u=e-a-o[2*l],d=t-f-o[2*l+1],g=u*u+d*d;g<i?(c=i,i=g):g<c&&(c=g)}let s=Math.max(0,.15+i-c);return Math.min(.8,i-s*s/.6)}var un=["timber","bronze","limewash","masonry","shingles","fabric","glass","stone","brass"];function pn(e,t){let o=un.indexOf(e);if(o<0)throw Error("Unknown surface");let[r,n,i,c,s,f,a,l]=Yt();o===0&&!Ze&&(Ze=[nt(4,128,9),nt(16,256,17),nt(32,512,123)]);let u=o===0?mt(12,2,t):o===3?mt(9,5,t):mt(12,10,t),d=ke(t+12,o+2)*U|0,g=ke(t+78,o+14)*U|0,m=new Uint8ClampedArray(U*U*4),h=new Uint8ClampedArray(U*U*4),y=new Uint8ClampedArray(U*U*4),p={left:0,right:0},C=o===1?fn(t+347):null;for(let w=0;w<U;w++)for(let z=0;z<U;z++){let v=(w+g&Je)*U+(z+d&Je),M=r[v],T=n[v],k=i[v],x=c[v],A=s[v],j=f[v],E=a[v],R=l[v],F=M*.54+T*.38+k*.29+x*.18+A*.12+j*.075+E*.05,b=A*.46+j*.42+E*.37+R*.34,O=225,V=.5,L=.9,S=5,J=0;switch(o){case 0:{let P=ut(w+.55*x+.26*E)*12/U,G=Math.floor(P),N=(P-G)*U/12,K=ot(u,G,z+.7*A+.25*R,p),re=Math.min(N,U/12-N),pe=Math.min(re,Math.min(p.left,p.right)*1.4),he=te((1.85-pe+.4*b)/1.65),ge=te((3.8-pe+.65*b)/3.4),ye=p.left-(p.left+p.right)*(.26+.47*K.knot),Y=N-21-17*K.tilt-(.14+K.shade*.35)*ye+1.55*k+.34*A,oe=Math.sqrt((.24+.35*K.knot)*ye*ye+Y*Y)*(1+K.shade*.48),ie=te((27-oe)/20)*te((K.wear-.52)*5)*te(re/4),ae=ie*te((10-oe+.7*b)/6),I=w+5.5*M+2.8*T+1.2*k+.42*A+.18*E+K.shade*47+K.tilt*(p.left-120)*.073-Y*ie*.57,ve=(Math.floor(I)&Je)*U+z,Te=Ze[0][ve]*.63+Ze[1][ve]*.45+Ze[2][ve]*.29,xe=Math.sin(I*(68*Qe/U)+Te*.73+3*M),Me=te((xe-.25)*1.52),Fe=te((Te-.68+.17*x)*5),Ve=Math.sin(1.68*oe+1.9*x+.51*b),ze=te((b+.44*T-.62)*4),De=te((1.95-Math.sqrt((Math.min(p.left,p.right)-6)**2+(re-8)**2))/.9);O=231+K.shade*42+F*25-30*Me+Te*23-64*Fe+R*9-114*he-19*ge-82*ae+27*Ve*ie+28*ze-86*De,V=.61+K.tilt*.1+.045*Te-.035*Me-.14*Fe-.33*he-.13*ge+.025*R-.08*ae-.13*De,S=12+Me*8-ze*12+12*ae,L=.83+.13*b+.15*ge-.13*Me+.1*ze;break}case 1:case 8:{let P=o===8,G=P?.24:dn(z/16+.06*A,w/16+.06*j,C),N=te((F+.29*b+.07*R-(P?.27:.09))*4.2),K=te((b+.2*R-.55)*5),re=te(1-Math.abs(9*k+2*x+A+.28*j))*te(2*T);O=238+20*F+15*b-61*N-42*K+re*17+(G-.2)*36,S=10+10*T-47*N,J=N*27,V=.48+G*.34+.052*F+.034*b-.075*K+.082*N-.035*re,L=(P?.54:.68)+.31*N+.14*b+.07*E-.23*re;break}case 2:{let P=te((F+.18*x+.07*b+.14)*12),G=te((.5*M+T+.32*k+.14*b-.35)*3),N=te((b+.31*k-.48)*5);O=212+14*P+16*G+12*F+11*b-32*N,V=.42+.09*P+.07*F+.068*b-.11*N+.03*R,L=.95+.05*b-.08*G,S=7-4*P+N*9;break}case 3:{let P=ut(w+3*T+1.8*k+1.3*x+.9*b)*9/U,G=Math.floor(P),N=ot(u,G,z+3*k+2*x+1.3*b,p),K=(P-G)*U/9,re=Math.min(p.left,p.right),pe=Math.min(K,U/9-K),he=Math.max(0,8-re),ge=Math.max(0,8-pe),ye=Math.min(re,pe,8-Math.sqrt(he*he+ge*ge)),Y=te((b+.21*x-.56)*5),oe=ye+1.55*j+.4*R-3*Y,ie=te((oe-.65)/2.6),ae=te((oe-1)/8),I=te((F+.25*b-.18)*5),ve=F*34+A*15+b*19+R*10-45*Y;O=147+ve*.59+ie*(76+N.shade*53+ve*.41+20*ae-28*I)-21*(1-ae),V=.18+.09*b+.075*F+ie*(.27+N.tilt*.13+.18*ae+.04*A)-.11*Y,S=5+N.tilt*11+I*8,L=.95+.06*R-.07*I;break}case 4:{let P=ut(w+1.2*T+.42*j+.27*E)*12/U,G=Math.floor(P),N=(P-G)*U/12,K=ot(u,G,z+.36*A,p),re=()=>K.wear*4+Math.max(0,6-Math.min(p.left,p.right))*.72+2*te((b-.58)*5),pe=N-re();pe<0&&(G=(G+11)%12,K=ot(u,G,z+.36*A,p),N+=U/12,pe=N-re());let he=te((2.25-Math.min(p.left,p.right)+.38*R)/2.15),ge=te((2.8-pe)/2.1),ye=te((N-32)/14),Y=te((F+.35*b-.22)*5),oe=Math.sin(68*Qe*z/U+.8*k+K.tilt*5+.32*E);O=232+K.shade*59+F*18+b*15+oe*7-78*he+41*ge-94*ye+21*Y,V=.75-.008*N+.062*K.tilt-.08*ge-.14*he+.024*b+.018*oe+.027*Y,S=K.tilt*18+6*Y,J=Y*6,L=.87+.12*b+.05*Y;break}case 5:{let P=Math.sin((z+w)*Qe/4+.28*j)*Math.cos(w*Qe/8+.42*E),G=te((F+.22*A)*3);O=213+22*G+17*b+P*14+10*R,V=.49+.067*P+.044*R+.054*F+.039*E,L=.86+.12*b-.1*G,S=6+4*G;break}case 6:{let P=te((E+.35*j+.27*R-1.1)*7);O=247+F*9+6*b-29*P,V=.5+.08*M+.035*T+.016*k+.009*x+.004*b-.043*P,L=.49+.19*F+.13*b+.39*P,S=-2;break}case 7:{let P=Math.abs(T+.37*k+.18*x+.09*A+.05*j+.023*E),G=te((.09-P)*14)*te((M+.32)*2.5),N=te((.05-P)*24)*te((-M-.12)*4),K=te((b+.19*k-.54)*5);O=223+36*F+14*x+19*b+10*R+36*G-46*N-27*K,V=.48+.22*F+.071*x+.08*b-.09*K+.03*G-.13*N,L=.89+.1*b-.21*G,S=4+11*T}}let B=(w*U+z)*4;m[B]=O+S*.44,m[B+1]=O+J,m[B+2]=O-S,h[B]=h[B+1]=h[B+2]=255*V,y[B]=y[B+1]=y[B+2]=255*L,m[B+3]=h[B+3]=y[B+3]=255}return[m,h,y]}function Xt(e){return e.wrapS=e.wrapT=rn,e.magFilter=an,e.minFilter=sn,e.generateMipmaps=!0,e.needsUpdate=!0,e}async function Kt(e,t=0){let[o,r,n]=pn(e,t|0).map(i=>Xt(new Ht(new Uint8Array(i.buffer),U,U)));return o.colorSpace=cn,{map:o,bumpMap:r,roughnessMap:n}}function mn(e,t){let[o,r,n,i,c,s,f,a]=Yt(),l=ke(t,31)*U|0,u=ke(t,59)*U|0,d=new Uint16Array(U*U),g=new Uint32Array(4096);for(let y=0,p=0;y<U;y++)for(let C=0;C<U;C++,p++){let w=(y+u&Je)*U+(C+l&Je),z=o[w],v=r[w],M=n[w],T=i[w],k=c[w],x=s[w],A=f[w],j;switch(e){case"noise":j=.52*z+.31*v+.22*M+.15*T+.11*k+.07*x+.04*A;break;case"veins":j=Math.abs(v+.38*M+.18*T+.08*k+.04*x+.02*A);break;case"strata":j=Math.sin(12*Qe*y/U+3*z+1.5*v+.7*M+.26*T)+.12*k+.08*x;break;case"speckle":j=.13*v+.24*k+.36*x+.6*A+.21*a[w];break;default:throw Error("Unknown layer mask")}let E=Math.floor((j+2)*1024);d[p]=E,g[E]++}let m=new Uint8Array(g.length);for(let y=0,p=0;y<g.length;y++)m[y]=Math.floor((p+g[y]/2)*256/d.length),p+=g[y];let h=new Uint8Array(d.length);for(let y=0;y<h.length;y++)h[y]=m[d[y]];return h}function $t(e,t={}){let o=({mask:f,coverage:a,softness:l})=>[f,a,l].join("/"),n=new Set(Object.values(t).filter(f=>f.layer).map(f=>o(f.layer))).size<=40?U:U/2,i=new Map,c=new Map;function s(f){let{mask:a,coverage:l,softness:u}=f,d=o(f);if(!c.has(d)){i.has(a)||i.set(a,mn(a,e));let g=Math.min(l,1-l)*u,m=new Uint8Array(256);for(let p=0;p<256;p++){let C=g?te(.5+(l-(p+.5)/256)/(2*g)):l;m[p]=Math.round(255*C)}let h=i.get(a),y=new Uint8Array(n*n);if(n===U)for(let p=0;p<y.length;p++)y[p]=m[h[p]];else for(let p=0,C=0;p<U;p+=2)for(let w=0;w<U;w+=2){let z=p*U+w;y[C++]=Math.round((m[h[z]]+m[h[z+1]]+m[h[z+U]]+m[h[z+U+1]])/4)}c.set(d,Xt(new Ht(y,n,n,nn)))}return c.get(d)}return{get:s,dispose(){for(let f of c.values())f.dispose();i.clear(),c.clear()}}}import{Color as hn}from"three";var gn=`
 vec3 layerSize=max(vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),
                         length(instanceMatrix[2].xyz)),vec3(1.e-6));
 layerCoord=(position*layerSize+vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z))/layerScale;
 layerAxis=normalize(normal/layerSize);
`,vn=`
 vec3 weights=layerAxis*layerAxis;
 weights*=weights;
 weights/=max(dot(weights,vec3(1.)),1.e-6);
 float layerAmount=dot(weights,vec3(
   texture2D(layerMap,layerCoord.zy).r,
   texture2D(layerMap,layerCoord.xz).r,
   texture2D(layerMap,layerCoord.xy).r));
`,yn=`
 vec3 layerDx=dFdx(-vViewPosition),layerDy=dFdy(-vViewPosition);
 vec3 across=cross(layerDy,nonPerturbedNormal),along=cross(nonPerturbedNormal,layerDx);
 float layerDet=dot(layerDx,across);
 vec3 slope=(across*dFdx(layerAmount)+along*dFdy(layerAmount))*
    (.005*layerRelief*sign(layerDet)/max(abs(layerDet),1.e-10));
 normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)));
`;function Zt(e,t,o,r){let n=r?`varying vec2 layerCoord;
`:`varying vec3 layerCoord,layerAxis;
`;Object.assign(e.uniforms,{layerMap:{value:o},layerScale:{value:t.scale},layerTint:{value:new hn(t.color)},layerRoughness:{value:t.roughness},layerMetalness:{value:t.metalness},layerRelief:{value:t.relief}}),e.vertexShader=n+`uniform float layerScale;
`+e.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
`+(r?"layerCoord=uv/layerScale;":gn)),e.fragmentShader=n+`
 uniform sampler2D layerMap;
 uniform vec3 layerTint;
 uniform float layerRoughness,layerMetalness,layerRelief;
 `+e.fragmentShader.replace("#include <metalnessmap_fragment>",`
  #include <metalnessmap_fragment>
  ${r?"float layerAmount=texture2D(layerMap,layerCoord).r;":vn}
  // Keep the underlying grain visible through patina, paint and inlay.
  vec3 layerColor=layerTint;
  float layerMatte=layerRoughness;
  #ifdef USE_MAP
    layerColor*=mix(vec3(1.),sampledDiffuseColor.rgb,.72);
  #endif
  #ifdef USE_ROUGHNESSMAP
    layerMatte*=mix(1.,texelRoughness.g,.42);
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,layerColor,layerAmount);
  roughnessFactor=mix(roughnessFactor,layerMatte,layerAmount);
  metalnessFactor=mix(metalnessFactor,layerMetalness,layerAmount);
 `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+yn)}function Jt(e,t,o){if(e?.treatment!=="playhouse"||o!=="thatch")return null;switch(t){case"galleryHouse":return"hip";case"heavens":return"gable";case"sheaf":return"awning";default:return null}}var wn={hip:`float run=abs(p.z+1.22);
      float along=p.x*14.83/max(1.,13.61-p.z);
      float drop=run/(p.z < -1.22?2.28:2.15);`,gable:`float run=abs(p.x);
        float along=p.z;
        float drop=run/8.25;`,awning:`float run=abs(p.z-.64);
         float along=reedWorld.x;
         float drop=run/(p.z<.64?6.75:2.7);`},Qt=`varying vec3 reedLocal,reedWorld;
`,xn=`
 float reedHash(vec2 cell){
   vec3 q=fract(cell.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float reedNoise(vec2 coord){
   vec2 cell=floor(coord),f=fract(coord);
   f=f*f*(3.-2.*f);
   vec2 h=vec2(1.,0.);
   return mix(mix(reedHash(cell),reedHash(cell+h),f.x),
              mix(reedHash(cell+h.yx),reedHash(cell+1.),f.x),f.y);
 }
`;function eo(e,t){e.vertexShader=Qt+e.vertexShader.replace("#include <project_vertex>",`
   #include <project_vertex>
   reedLocal=position;
   reedWorld=(instanceMatrix*vec4(position,1.)).xyz;`),e.fragmentShader=Qt+xn+e.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec3 p=reedLocal;
   ${wn[t]}
   vec2 roof=reedWorld.xz;
   mat2 turn=mat2(.8,.6,-.6,.8);
   float stain=.47*reedNoise(turn*roof*.52)+.28*reedNoise(roof*1.26)
              +.15*reedNoise(roof*turn*3.7)+.1*reedNoise(turn*roof*7.3);
   float lint=reedNoise(roof*15.8);
   float drip=smoothstep(.63,1.02,drop+.19*(stain-.5));
   float ridge=1.-smoothstep(.09,.28,run+.07*lint);
   float age=smoothstep(.26,.72,stain+.095*drip+.18*(lint-.5));
   float seam=along+.036*(reedNoise(roof*1.87)-.5);
   float clump=reedNoise(vec2(seam*4.6,run*.83));
   float streak=reedNoise(vec2(seam*17.,run*1.29));
   float fibre=mix(reedNoise(vec2(seam*89.,run*2.7)),.5,smoothstep(.004,.046,fwidth(seam)));
   float course=fract(run*1.18+.23*clump+.14*streak+.39*stain+.067*lint);
   float lip=smoothstep(.68,1.,course)-.52*(1.-smoothstep(.03,.31,course));

   vec3 straw=mix(vec3(.84,1.14,1.88),vec3(.177,.284,.705),age);
   straw=mix(straw,vec3(.12,.227,.258),smoothstep(.63,.775,stain+.095*drip+.177*(lint-.5)));
   float value=.23+.74*clump+.65*streak+1.12*(fibre-.5)+.57*(lint-.5);
   value*=1.+.43*lip+.49*ridge-.61*drip;
   diffuseColor.rgb*=straw*max(.12,value);`)}function bn(e,t){let o=new je.MeshPhysicalMaterial(e);for(let r of["clearcoat","clearcoatRoughness","ior","specularIntensity","sheen","sheenRoughness","transmission","thickness","attenuationDistance"])Object.hasOwn(t,r)&&(o[r]=t[r]);o.specularColor.set(t.specularColor??16777215),o.sheenColor.set(t.sheenColor??16777215),o.attenuationColor.set(t.attenuationColor??16777215);for(let r of["r","g","b"])o.attenuationColor[r]=Math.max(1e-6,o.attenuationColor[r]);return o}async function to(e,t,o){let r=new Map,n=new Map,i=$t(e.seed,e.surfaces),c={value:0},s=e.style?.preset,f=Xe(s),a=(!s||s==="classic"||s==="cinematic")&&e.fixtures?.some(d=>d.type==="area"),l=async d=>(r.has(d)||r.set(d,await Kt(d,e.seed)),r.get(d));if(!f)for(let d of new Set(Object.values(e.surfaces??{}).map(g=>g.kind)))["plain","water"].includes(d)||await l(d);function u(d,g,m,h,y,p,C=16777215,w=null){let z=d?.kind==="water",v=w?null:r.get(d?.kind),M=JSON.stringify([d,g,m,h,y,p,C,w]);if(n.has(M))return n.get(M);let T={color:C,vertexColors:g,transparent:h<1,opacity:h,depthWrite:h>=1,side:h<1||y?je.DoubleSide:je.FrontSide};if(f){let j=jt(T,d,m,c,e.style);return n.set(M,j),j}d&&Object.assign(T,v,{roughness:d.roughness,metalness:d.metalness,bumpScale:d.bump});let k=d?.physical?bn(T,d.physical):d||a?new je.MeshStandardMaterial(T):new je.MeshLambertMaterial(T),x=d?.layer,A=e.style?.preset==="retro-90s";return A&&(k.flatShading=!0),k.customProgramCacheKey=()=>[!!v,z,p,w,!!x].join("/"),k.onBeforeCompile=j=>{j.uniforms.lumen={value:m},j.uniforms.tick=c,j.uniforms.domain={value:d?.scale??1},j.fragmentShader=`uniform float lumen;
uniform float tick;
`+j.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 totalEmissiveRadiance+=lumen*diffuseColor.rgb;`),w&&eo(j,w),v&&!p&&(j.vertexShader=`uniform float domain;
`+j.vertexShader.replace("#include <uv_vertex>",`
    #include <uv_vertex>
    vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 pt=position*extent;
    vec3 an=abs(normal);
    vec2 uvLocal=an.y>an.x&&an.y>an.z?pt.xz:an.x>an.z?pt.zy:pt.xy;
    if(an.y>max(an.x,an.z)?extent.z>extent.x:extent.y>max(extent.z,extent.x))uvLocal=uvLocal.yx;
    vec2 st=(uvLocal+instanceMatrix[3].xz+instanceMatrix[3].y*.15)/domain;
    vMapUv=st;
    vBumpMapUv=st;
    vRoughnessMapUv=st;`)),x&&Zt(j,x,i.get(x),p),z&&(j.vertexShader=`varying vec3 wPosition;
`+j.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 wPosition=(instanceMatrix*vec4(position,1.0)).xyz;`),j.fragmentShader=`varying vec3 wPosition;
`+j.fragmentShader.replace("#include <normal_fragment_maps>",`
    #include <normal_fragment_maps>
    vec2 hz=wPosition.xz;
    float j=sin(4.1*hz.x+1.75*hz.y+tick*.6)*.065+sin(hz.x*8.3+hz.y*2.9-tick*1.13)*.032;
    float k=cos(3.9*hz.y+hz.x*.9-tick*.44)*.086+sin(hz.y*11.6-hz.x*1.7+tick)*.047;
    normal=normalize(normal+mat3(viewMatrix)*vec3(j,0.,k));
    float fres=1.-max(0.,dot(normal,normalize(vViewPosition)));
    float sheen=pow(max(fres,0.),3.);
    vec3 eye=normalize(cameraPosition-wPosition);
    totalEmissiveRadiance+=vec3(.052,.15,.21)*sheen+vec3(.008,.03,.045);
    ${A?`float strip=sin(dot(hz,vec2(.87,14.))+k*19.+j*38.);
    totalEmissiveRadiance+=diffuseColor.rgb*(.09+.33*step(.68,strip)+.52*step(.96,strip));`:""}
    float glint=pow(max(0.,1.-abs(eye.x+j*2.3+.28*eye.z)),32.);
    totalEmissiveRadiance+=vec3(.32,.17,.075)*glint*(.22+sheen);`))},n.set(M,k),k}return{material:u,time:c,dispose(){i.dispose();for(let d of r.values())for(let g of Object.values(d))g.dispose()}}}import{Color as Fn,InstancedMesh as Rn,MathUtils as yt,Matrix4 as vo,Object3D as On,Quaternion as yo,Vector3 as wo}from"three";import{Bone as Mn,Group as kn,Quaternion as zn}from"three";var{PI:Ue,sin:Ee,cos:Le,hypot:oo,atan2:no,acos:ro,sqrt:Tn}=Math,ao=2*Ue,rt=e=>e<=0?0:e>=1?1:e*e*(3-2*e),at=Object.freeze({idle:4,walk:1.1,run:.72,wave:2.4,sit:4,jump:1.65}),so={walk:{travel:.49,stance:.57},run:{travel:.44,stance:.36}};function Sn({build:e=1,legs:t=1}={}){let o=.38*t,r=.085,n=r+2*o,i=1.32,c=i-n;return{build:e,legs:t,segment:o,ankleY:r,hipY:n,hipX:.111*e,armX:.26*e,armY:i,upperArm:.28,forearm:.25,shoulderY:1.35,neckY:1.395,headY:1.44,spine:n+.23*c,spine1:n+.5*c,spine2:n+.83*c}}function io(e={}){let t=Sn(e),o=new kn,r={};function n(h,y,p,C,w=0){let z=new Mn;return z.name=h,z.position.set(p,C,w),y.add(z),r[h]=z,z}let i=n("Hips",o,0,t.hipY),c=n("Spine",i,0,t.spine-t.hipY),s=n("Spine1",c,0,t.spine1-t.spine),f=n("Spine2",s,0,t.spine2-t.spine1),a=n("Neck",f,0,t.neckY-t.spine2),l=n("Head",a,0,t.headY-t.neckY),u=[1,-1].map(h=>{let y=h>0?"Left":"Right",p=n(y+"Shoulder",f,h*.085*t.build,t.shoulderY-t.spine2),C=n(y+"Arm",p,h*(t.armX-.085*t.build),t.armY-t.shoulderY),w=n(y+"ForeArm",C,0,-t.upperArm),z=n(y+"Hand",w,0,-t.forearm),v=n(y+"UpLeg",i,h*t.hipX,0),M=n(y+"Leg",v,0,-t.segment),T=n(y+"Foot",M,0,-t.segment);return n(y+"ToeBase",T,0,.038-t.ankleY,.135),{s:h,shoulder:p,arm:C,forearm:w,hand:z,thigh:v,knee:M,foot:T}}),d=new zn;function g({s:h,thigh:y,knee:p,foot:C},w,z,v){let M=i.rotation.y,T=h*t.hipX*(1-Le(M))-i.position.x,k=i.position.y-t.ankleY-z,x=oo(T,k),A=no(T,k),j=Tn(Math.max(0,(2*t.segment)**2-x**2)),E=Math.max(-j,Math.min(j,w-i.position.z+h*t.hipX*Ee(M))),R=ro(Math.min(1,oo(x,E)/(2*t.segment))),F=no(E,x)+R;y.rotation.set(-F,0,A,"ZXY"),y.quaternion.premultiply(d),p.rotation.x=2*R,C.rotation.set(F-2*R,0,-A),C.rotateX(v)}function m(h="idle",y=0){let p=y/at[h],C=p-Math.floor(p),w=ao*C,z=Ee(w),v=h==="run",M=v||h==="walk",T=h==="sit",k=.009*z*t.build,x=t.hipY-(.004-.002*z)*t.legs,A=0,j=.024*z,E=.017+.012*z,R=-.04*z,F=0,b=0,O=0,V=0,L=0,S=so[h]?.stance;if(M)k=(v?.013:.024)*t.build*Ee(w-Ue*S+Ue/2),x=t.hipY-t.legs*(v?.078+.048*Le(2*w-ao*S):.055-.041*z**2),j=-(v?.14:.1)*Le(w),R=-2*j,E=v?.21:.06;else if(T)k=j=0,x=t.ankleY+t.segment,E+=.09;else if(h==="jump"){let B=C*at.jump-.51,P=Math.max(-B,B-.56);F=Math.max(0,4.905*B*(.56-B)),b=P<0?Ee(Ue*B/.56)**2:0,L=.21*(1-rt(P/.08)),O=P<0?0:P<.14?1-(1-P/.14)**2:1-rt((P-.14)/.34),V=1-rt(P/.21),k=j=R=0,x=t.hipY-.004+F-2.4525*.56*.14*O,A=-.16*t.legs*O,E=.02+.45*O+.1*b}i.position.set(k,x,A),i.rotation.y=j,d.copy(i.quaternion).invert(),c.rotation.set(E*.55,R*.35,0),s.rotation.set(E*.25,R*.35,0),f.rotation.set(E*.2,R*.3,-k*.8),a.rotation.set(-E*.38,0,0),l.rotation.set(-E*.36+.02*z,-.72*(j+R)+.055*z,k*1.1);for(let J of u){let{s:B,shoulder:P,arm:G,forearm:N,hand:K}=J,re=0,pe=F,he=0,ge=.1+.04*z,ye=.23,Y=B*.11;if(P.rotation.z=0,K.rotation.set(0,0,0),M){let oe=(C+(B<0?.5:0))%1,ie=so[h].travel*.5*t.legs;if(oe<=S)re=ie*(1-2*oe/S);else{let I=(oe-S)/(1-S),ve=Ee(Ue*I)**2;re=ie*(2*rt(I)-1-2*I*(1-I)*(1-2*I)*(1-S)/S),pe=(v?.355:.13)*t.legs*ve*(1+.45*Le(Ue*I)),he=(v?.91:.46)*ve*(.66+Le(Ue*I))}let ae=B*Le(w-.18);ge=v?.36+.81*ae:.115+.42*ae,ye=v?1.38-.23*ae:.32-.12*ae,K.rotation.x=-.08}else T?(re=t.segment,ge=-.23,ye=ro((t.armY-t.hipY-.164-t.upperArm*Le(.23-E))/(t.forearm+.046))-.23+E,Y=-B*.06):h==="jump"&&(pe+=.178*Ee(L)-t.ankleY*(1-Le(L))+.13*b*t.legs,re=.178*(1-Le(L))-t.ankleY*Ee(L)-.12*b*t.legs,he=L+.35*b,ge=.12+.92*O-2.56*V-.25*b,Y=B*(.11+.22*V));g(J,re,pe,he),h==="wave"&&B<0?(P.rotation.z=-.09,G.rotation.set(-.13,-1.31,-1.38+.035*z,"ZXY"),N.rotation.x=-1.58+.38*Ee(3*w),K.rotation.x=.21*Ee(3*w-.6)):(G.rotation.set(ge,T?-B*.34:0,Y,"YXZ"),N.rotation.x=-ye)}}return{root:o,joints:r,dimensions:t,pose:m}}import{BufferGeometry as An,CatmullRomCurve3 as co,Color as lo,Float32BufferAttribute as Cn,SphereGeometry as fo,TorusGeometry as jn,TubeGeometry as uo,Vector3 as po}from"three";function Ne(e,t=12,o=!1){let r=[],n=[],i=f=>o?Math.sign(f)*Math.sqrt(Math.abs(f)):f,c;for(let[f,a,l=a,u=0]of e){let d=[];for(let g=0;g<t;g++){let m=g*Math.PI*2/t;if(d.push(r.length/3),r.push(a*i(Math.sin(m)),f,u+l*i(Math.cos(m))),!a)break}if(c)for(let g=0;g<t;g++){let m=(g+1)%t,h=c[g]??c[0],y=c[m]??c[0],p=d[g]??d[0],C=d[m]??d[0];h!==y&&n.push(h,y,p),p!==C&&n.push(p,y,C)}c=d}let s=new An;return s.setAttribute("position",new Cn(r,3)),s.setIndex(n),s.computeVertexNormals(),s}function mo(e){switch(e){case"bead":return new fo(.5,8,6);case"oval":return new fo(.5,16,10);case"frame":return new jn(.46,.04,6,24);case"smile":return new uo(new co([[-.038,.092,.14],[-.019,.083,.142],[0,.081,.143],[.019,.083,.142],[.038,.092,.14]].map(t=>new po(...t))),12,.004,6);case"strap":return new uo(new co([[0,.27,.15],[0,.37,.336],[0,.64,.405],[0,.82,.37],[0,.944,.22],[0,.955,0],[0,.937,-.265],[0,.831,-.583]].map(t=>new po(...t))),20,.042,8);case"face":return Ne([[0,0,0,.04],[.009,.05,.069,.038],[.029,.092,.102,.021],[.07,.133,.133,.008],[.115,.151,.15,.003],[.158,.157,.155],[.208,.157,.154],[.249,.15,.148],[.297,.126,.124],[.335,.085,.082],[.352,.052,.05],[.36,0]],24);case"band":return Ne([[-.5,0],[-.5,.43],[-.39,.5],[.39,.5],[.5,.43],[.5,0]],16);case"patch":return Ne([[-.5,0],[-.5,.37],[-.39,.5],[.39,.5],[.5,.37],[.5,0]],12,!0);case"limb":return Ne([[-.5,0],[-.485,.24],[-.446,.367],[-.37,.398],[.2,.5],[.354,.49],[.44,.406],[.485,.217],[.5,0]]);case"waist":return Ne([[-.137,0],[-.118,.289,.311],[-.066,.437,.437],[.011,.486,.461],[.046,.46,.444],[.089,.435,.406],[.123,.378,.318],[.128,0]],16,!0);case"shirt":return Ne([[0,0],[.012,.38,.42],[.044,.45,.48],[.22,.437,.466],[.41,.41,.45],[.7,.477,.5],[.805,.5,.469],[.87,.484,.422],[.92,.405,.356],[.98,.255,.31],[1,0]],16);case"shoe":return Ne([[0,0],[.006,.41,.464],[.027,.491,.496],[.063,.493,.49],[.082,.461,.443,-.024],[.11,.432,.34,-.117],[.147,.394,.277,-.175],[.152,0,0,-.175]],16,!0);default:throw Error("Unknown humanoid part")}}var He=(e,t,o)=>"#"+new lo(e).lerp(new lo(t),o).getHexString(),Be="#231c2e",gt="#fff2d6",Dn={skin:"#e9a575",hair:"#42283b",top:"#197372",pants:"#333553",shoes:"#733e31",accent:"#ffb23c"};function ho(e,t){let{outfit:o="jacket",hair:r="crop",accessories:n=[]}=e,{skin:i,hair:c,top:s,pants:f,shoes:a,accent:l}={...Dn,...e.colors},{build:u,hipY:d,segment:g,upperArm:m,forearm:h,neckY:y,spine1:p,ankleY:C}=t.dimensions,w=[];function z(S,J,B,P,G,N){w.push({joint:S,geometry:J,color:B,position:P,scale:G,...N?{rotation:N}:{}})}let v=He(s,Be,.46),M=He(a,Be,.58),T=He(f,Be,.43),k=He(i,"#da5c4e",.45),x=He(c,Be,.43),A=n.includes("cap"),j=n.includes("glasses"),E=n.includes("scarf"),R=n.includes("backpack"),F=[-1,1],b=(...S)=>z("Head",...S);b("face",i,[0,0,0],[1,1,1]),b("bead",i,[0,.132,.156],[.035,.038,.037]),b("smile",He(Be,i,.047),[0,0,0],[1,1,1]);for(let S of F)r!=="bob"&&(b("oval",i,[S*.155,.146,-.001],[.059,.087,.055]),b("bead",k,[S*.165,.146,.017],[.027,.052,.02])),b("oval",Be,[S*.061,.171,.143],[.041,.06,.021],[0,S*.37,0]),b("bead","#fffdf5",[S*.061-.004,.182,.154],[.012,.012,.008]),b("bead",x,[S*.065,.219,.141],[.069,.015,.014],[0,S*.4,-S*.1]),b("bead",k,[S*.096,.124,.118],[.048,.021,.011],[0,S*.69,0]),j&&(b("frame",Be,[S*.066,.17,.167],[.117,.104,.133],[0,S*.18,0]),b("patch",Be,[S*.141,.178,.08],[.011,.011,.162],[0,-S*.22,0]),b("bead",l,[S*.123,.177,.157],[.014,.014,.014]));if(j&&b("bead",Be,[0,.174,.177],[.037,.011,.011]),r!=="bald"){let S=r==="bob";b("oval",c,[0,S?.14:.193,-.064],[.354,S?.423:.332,.285]),b("oval",c,[0,.267,-.017],[.354,.225,.356]);for(let J of F)b("oval",c,[J*(A?.142:.148),S?.145:.232,S||A?.01:.04],[S?.081:.051,S?.3:.151,.166],[.12,0,J*.056]);A||(b("oval",c,[-.041,.291,.1],[.272,.11,.139],[0,-.26,.365]),b("oval",c,[.103,.277,.091],[.151,.095,.114],[0,.54,-.47])),r==="bun"?(b("oval",l,[0,A?.133:.322,-.133],[.146,.126,.125]),b("oval",c,[0,A?.139:.369,-.176],[.19,.175,.182])):r==="crop"&&!A&&b("oval",c,[.042,.345,.04],[.207,.076,.153],[0,.18,-.28])}A&&(b("oval",s,[0,.295,-.011],[.392,.235,.393]),b("band",v,[0,.265,-.011],[.392,.047,.397]),b("oval",s,[0,.251,.176],[.316,.029,.238],[.093,0,0]),b("bead",l,[0,.411,-.011],[.044,.024,.044]),b("patch",l,[0,.319,.178],[.053,.053,.013],[-.38,0,.785]));let O=d+.081,V=y-O+.022,L=(S,J,B,P,G,N,K,re,pe)=>z("Spine1",S,J,[B*u,O+P*V-p,G],[N*u,K*V,re],pe);if(z("Neck","band",i,[0,.012,0],[.151,.178,.144]),z("Hips","waist",f,[0,0,0],[.447*u,1,.255]),L("shirt",s,0,0,0,.449,1,.258),L("band",v,0,.038,0,.414,.079,.254),L("band",o==="tee"?l:v,0,.965,0,.239,.1,.202),o==="jacket"){L("patch",v,0,.467,.119,.032,.868,.026),E||L("patch",l,0,.845,.133,.017,.067,.015);for(let S of F)L("patch",v,S*.12,.235,.092,.104,.06,.025,[0,S*.42,S*.43]),E||L("patch",v,S*.063,.876,.099,.073,.203,.043,[-.22,S*.22,-S*.56])}else o==="tunic"&&(L("band",a,0,.282,0,.406,.113,.253),L("patch",l,0,.282,.129,.093,.09,.022),L("patch",a,0,.282,.139,.065,.057,.016),L("band",l,0,.102,0,.413,.029,.254));if(E)z("Neck","band",l,[0,-.006,0],[R?.255*u:.329,.111,.311],[.04,0,-.064]),z("Neck","oval",l,[.064*u,-.043,.123],[.114,.113,.107]),L("patch",l,.08,.741,.135,.081,.335,.037,[-.05,.28,.2]);else{let S=o==="jacket"?.078:0;L("patch",l,S,.673,S?.119:.131,.055,.099,.013,[0,S?.31:0,.785]),L("bead",gt,S,.673,S?.124:.138,.027,.049,.011)}if(R){L("patch",a,0,.58,-.172,.353,.779,.166),L("patch",M,0,.717,-.253,.36,.303,.058),L("patch",l,0,.576,-.284,.06,.098,.019);for(let S of F)L("strap",a,S*.139,0,0,.57,1,.26),L("patch",l,S*.139,.563,.111,.055,.052,.019)}for(let S of F){let J=S===1?"Left":"Right",B=(G,...N)=>z(J+G,...N),P=o==="tee";P?(B("Arm","limb",i,[0,-m/2,0],[.146*u,m+.109,.154]),B("Arm","limb",s,[0,-.051,0],[.176*u,.226,.183]),B("Arm","band",v,[0,-.141,0],[.163*u,.047,.174])):B("Arm","limb",s,[0,-.136,0],[.176*u,m+.119,.183]),B("ForeArm","limb",P?i:s,[0,-h/2+.024,0],[.142*u,h+.063,.146]),P||(B("ForeArm","band",v,[0,-h+.036,0],[.137*u,.078,.142]),B("ForeArm","band",l,[0,-h+.059,0],[.14*u,.016,.145])),B("Hand","oval",i,[0,-.046,0],[.098*u,.172,.119]),B("Hand","bead",i,[-S*.021,-.04,.053],[.057,.082,.05],[-.31,0,0]),B("UpLeg","limb",f,[0,-g/2-.012,0],[.219*u,g+.136,.236]),B("Leg","limb",f,[0,-g/2+.065,0],[.179*u,g+.015,.196]),B("Leg","band",T,[0,-g+.093,0],[.164*u,.078,.182]),B("Leg","band",l,[0,-g+.071,0],[.169*u,.016,.185]),B("Foot","band",a,[0,.023,0],[.133*u,.094,.145]),B("Foot","shoe",a,[0,-C,.045],[.164*u,1,.26]),B("Foot","patch",M,[0,-C+.02,.045],[.17*u,.04,.265]),B("Foot","patch",gt,[0,-C+.034,.045],[.171*u,.018,.266]);for(let[G,N]of[[.082,.051],[.106,.026],[.131,.012]])B("Foot","bead",gt,[0,N,G],[.104*u,.016,.019],[.57,0,0])}return w}import{Box3 as Pn,DynamicDrawUsage as _n,Matrix4 as vt,Sphere as En,Vector3 as Ie}from"three";function qe(e,t){if(!e)throw Error("Invalid character skin: "+t)}function Ln({position:e,author_joints:t,author_weights:o},r){for(let s of[t,o])qe(s?.itemSize===4&&s.count===e.count,"provide four joint indices and weights per vertex");let n=new Uint8Array(t.array.length),i=new Map,c=(s,f,a)=>{let l=i.get(s);l?l.count++:i.set(s,{code:s,count:1,vertex:Math.floor(f/4),influence:f%4,index:a})};for(let s=0;s<t.array.length;s+=4){let f=0;for(let a=s;a<s+4;a++){let l=t.array[a],u=o.array[a];qe(u>=0&&u<=1,"weights must be in [0,1]"),qe(Number.isInteger(l),"joint index must be an integer at vertex "+s/4+" influence "+(a-s)),l<0||l>=r?(u===0?c("unused_joint_index_remapped",a,l):r===1&&l>=0?c("single_joint_index_remapped",a,l):qe(!1,"joint index "+l+" outside the palette of "+r+" at vertex "+s/4+" influence "+(a-s)),n[a]=0):n[a]=l,f+=u}qe(Math.abs(f-1)<1e-5,"weights must sum to one")}return{indices:n,weights:o.array,warnings:[...i.values()]}}function Bn(e,t,o){let r=Uint32Array.from({length:e.count},(s,f)=>f);function n(s){for(;r[s]!==s;)r[s]=r[r[s]],s=r[s];return s}for(let s=0;s<t.count;s+=3){let f=n(t.array[s]);r[n(t.array[s+1])]=f,r[n(t.array[s+2])]=f}let i=new Uint8Array(e.count),c=o.armY-o.upperArm-o.forearm;for(let s=0;s<e.count;s++){let f=Math.abs(e.getX(s)),a=e.getY(s);(f<=.6*o.armX||a<c-.18)&&(i[n(s)]|=1),f>=o.armX*.95&&a<=o.armY&&a>=c-.18&&(i[n(s)]|=2)}return s=>i[n(s)]}function In({attributes:{position:e},index:t},o,r,n,i){let c=r.dimensions,s=i&&t?Bn(e,t,c):()=>0,f=h=>new Ie().setFromMatrixPosition(h.matrixWorld).applyMatrix4(n),a=o.map(h=>{let{name:y}=h,p=y.startsWith("Left"),C=y.startsWith("Right"),w=p?"Right"+y.slice(4):"Left"+y.slice(5),z=(p||C)&&o.includes(r.joints[w])?p?1:-1:0,v=h.children.find(R=>R.isBone),M=f(h),T=v&&f(v);y==="Hips"&&(M=f(r.joints.RightUpLeg),T=f(r.joints.LeftUpLeg)),y==="Spine"&&(M=f(r.joints.Hips)),y==="Head"&&(T=M.clone().add(new Ie(0,.34,0))),y.endsWith("Hand")&&(T=M.clone().add(new Ie(0,-.13,0))),y.endsWith("ToeBase")&&(T=M.clone().add(new Ie(0,0,.04)));let k=T.clone().sub(M),x=y.startsWith("Spine")?c.hipX:0,A=[];o.forEach((R,F)=>{(R.parent===h||h.parent===R)&&A.push(F)});let E=y.endsWith("Arm")||y.endsWith("Hand")?1:y.endsWith("Shoulder")?-1:2;return{start:M,axis:k,length2:k.lengthSq(),side:z,width:x,neighbors:A,exclude:E}}),l=new Uint8Array(e.count*4),u=new Float32Array(e.count*4),d=new Ie,g=new Ie,m=new Float64Array(o.length);for(let h=0;h<e.count;h++){d.fromBufferAttribute(e,h);let y=s(h),p=0;for(let M=0;M<a.length;M++){let{start:T,axis:k,length2:x,side:A,width:j,exclude:E}=a[M];if(A*d.x<0||E===y){m[M]=1/0;continue}g.subVectors(d,T),j&&(g.x-=Math.max(-j,Math.min(j,g.x)));let R=Math.max(0,Math.min(1,g.dot(k)/x));m[M]=g.addScaledVector(k,-R).lengthSq(),m[M]<m[p]&&(p=M)}let C=p,w=.095**2;for(let M of a[p].neighbors){let T=m[M]-m[p];T<w&&(C=M,w=T)}let z=.5*(1-w/.095**2),v=z*z*(3-2*z);l[h*4]=p,l[h*4+1]=C,u[h*4]=1-v,u[h*4+1]=v}return{indices:l,weights:u}}function go(e,t,o,r){let{root:n}=e,i=r!==void 0,{author_joints:c,author_weights:s}=t.attributes,f=!!c||!!s;f&&qe(i&&c&&s,"authored weights require a joint palette and both attr(joints,...) and attr(weights,...)"),i&&qe(Array.isArray(r)&&r.length>0&&new Set(r).size===r.length&&r.every(b=>Object.hasOwn(e.joints,b)),"unknown or duplicate joint");let a=i?r.map(b=>e.joints[b]):Object.values(e.joints);n.updateMatrixWorld(!0);let l=n.matrixWorld.clone().invert(),u=a.map(b=>new vt().multiplyMatrices(l,b.matrixWorld)),d=t.clone().applyMatrix4(o);d.attributes.normal||d.computeVertexNormals();let{position:g,normal:m,tangent:h}=d.attributes,{indices:y,weights:p,warnings:C=[]}=f?Ln(d.attributes,a.length):In(d,a,e,l,!i),w=u.map(b=>b.invert()),z=a.map(()=>new vt),v=g.array.slice(),M=m.array.slice(),T=h?.array.slice();for(let b of[g,m,h])b?.setUsage(_n);let k=new Float64Array(a.length);function x({face:b,barycoord:O}){if(!b||!O)return;k.fill(0);for(let[L,S]of[b.a,b.b,b.c].entries()){let J=O.getComponent(L),B=S*4;for(let P=B;P<B+4;P++)k[y[P]]+=J*p[P]}let V=0;for(let L=1;L<a.length;L++)k[L]>k[V]&&(V=L);return a[V].name}let A=new vt,j=new Ie,E=new Ie,R=new Ie;function F(){l.copy(n.matrixWorld).invert();for(let O=0;O<a.length;O++)z[O].multiplyMatrices(l,a[O].matrixWorld).multiply(w[O]);let b=d.boundingBox??=new Pn;b.makeEmpty();for(let O=0;O<g.count;O++){let V=O*4,L=z[y[V]];if(p[V+1]||p[V+2]||p[V+3]){let S=L.elements,J=z[y[V+1]].elements,B=A.elements;for(let P=0;P<16;P++)B[P]=p[V]*S[P]+p[V+1]*J[P];for(let P=V+2;P<V+4;P++)if(p[P]){let G=z[y[P]].elements;for(let N=0;N<16;N++)B[N]+=p[P]*G[N]}L=A}j.fromArray(v,O*3).applyMatrix4(L).toArray(g.array,O*3),b.expandByPoint(j.fromBufferAttribute(g,O)),E.fromArray(M,O*3).transformDirection(L).toArray(m.array,O*3),h&&(R.fromArray(T,V).transformDirection(L),R.addScaledVector(E,-E.dot(R)).normalize().toArray(h.array,V))}g.needsUpdate=m.needsUpdate=!0,h&&(h.needsUpdate=!0),b.getBoundingSphere(d.boundingSphere??=new En)}return{geometry:d,update:F,jointAt:x,warnings:C}}function Wn(e,t,o,r,n){let{joints:i}=e,c=t==="jump",s=c?Object.values(i).map(l=>({bone:l,source:l,sample:new yo})):["Shoulder","Arm","ForeArm","Hand"].map(l=>({bone:i[(o?"Left":"Right")+l],source:i["Right"+l],sample:new yo})),f=n?.4:at[t],a=n?c?.28:.24:null;return{clip:t,start:r,duration:f,elapsed:0,rotations:s,left:o,hips:c?new wo:null,hold:a}}function Un(e,t,o,r){if(!r)return e.pose(t,o);let{clip:n,duration:i,elapsed:c,hold:s,hips:f,left:a,rotations:l,from:u}=r,d=s===null?Math.min(yt.smoothstep(c,0,.2),yt.smoothstep(i-c,0,.24)):f?.35:.48,{position:g}=e.joints.Hips;if(d){e.pose(n,s??c),f?.copy(g);for(let{source:m,sample:h}of l)h.copy(m.quaternion),a&&(h.y=-h.y,h.z=-h.z)}if(e.pose(t,o),d){f&&g.lerp(f,d);for(let{bone:m,sample:h}of l)m.quaternion.slerp(h,d)}if(u){let m=1-yt.smoothstep(c,0,.14);if(m){g.lerp(u.hips,m);for(let{bone:h,sample:y}of u.rotations)h.quaternion.slerp(y,m)}else r.from=null}}function xo(e,t){let o=[],r=new Map,n=new Map,i=new vo,c=dt(e.style?.palette??"original"),s=new On,f=new Map,a=new Map,l=new Map,u=0,d=0,g;for(let v of e.characters){let M=io(v),T={spec:v,rig:M};o.push(T),v.player&&(g=T),M.root.scale.setScalar((v.height??1.8)/1.8);for(let[k,x]of v.attachments??[])n.set(k,{actor:T,joint:M.joints[x]});for(let{object:k,joints:x}of v.skins??[]){let[A,,j,E,R,F,b,O,V=0,L=0,S=0]=e.objects[k],J=t[A];if(!J.index.count)throw Error("A character skin needs indexed triangles.");if(d+=J.attributes.position.count,d>65536)throw Error("Character skins exceed 65,536 vertices.");s.position.set(j,E,R),s.scale.set(F,b,O),s.rotation.set(V,L,S),s.updateMatrix();let B=go(M,J,s.matrix,x);f.set(k,{...B,actor:T,root:M.root})}if(!(v.body===!1||v.skins&&v.body!==!0))for(let{joint:k,geometry:x,color:A,position:j,scale:E,rotation:R}of ho(v,M)){if(!r.has(x)){let O=mo(x);O.userData.name="humanoid:"+x,r.set(x,{g:O,items:[]})}let{items:F,g:b}=r.get(x);s.position.fromArray(j),s.scale.fromArray(E),s.rotation.set(...R??[0,0,0]),s.updateMatrix(),F.push({actor:T,joint:M.joints[k],label:v.id+" \xB7 "+k,color:new Fn(c(A)),offset:s.matrix.clone()}),u+=(b.index??b.attributes.position).count/3}}let m=new Set;function h(v,M){for(let T of r.values()){let{items:k,g:x}=T,A=T.mesh=new Rn(x,M.material(null,!1,0,1,!1,!1),k.length);A.name=x.userData.name,A.castShadow=A.receiveShadow=!0,A.userData.characterParts=k.map(j=>j.label),k.forEach((j,E)=>A.setColorAt(E,j.color)),m.add(A),a.set(A,k),v.add(A)}}function y(v,M,T){let k=f.get(T.i),x=n.get(T.i),A=k??x;A&&(x&&(x.offset=new vo,v.getMatrixAt(M,x.offset)),Object.assign(A,{mesh:v,n:M,item:T}),m.add(v),a.has(v)||a.set(v,[]),a.get(v)[M]=A)}function p({object:v,instanceId:M}){let T=a.get(v)?.[M];if(!T&&(v.isLine||v.isPoints)){let k=v.userData.objectIndex,x=f.get(k)??n.get(k);x?.item?.line===v&&(T=x)}return T}let C=new wo;function w(v,M,T){let k=v&&p(v);if(!k)return!1;let{actor:x}=k,{rig:A}=x,j=k.joint?.name??k.jointAt?.(v);if(!j){A.root.worldToLocal(C.copy(v.point));let{armX:V,hipY:L,neckY:S}=A.dimensions;Math.abs(C.x)<V*.8&&C.y>=L-.12&&C.y<S?j="Hips":C.y>=L-.18&&C.y<S&&(j=C.x>0?"LeftArm":"RightArm")}let E=j==="Hips"||j?.startsWith("Spine")?"jump":"wave",R=/^Left(Shoulder|Arm|ForeArm|Hand)$/.test(j),F=l.get(x),b=F&&M-F.start<F.duration*1e3;if(b&&F.clip===E&&F.left===R)return!0;let O=Wn(A,E,R,M,T);return b&&!T&&(O.from={hips:A.joints.Hips.position.clone(),rotations:Object.values(A.joints).map(V=>({bone:V,sample:V.quaternion.clone()}))}),l.set(x,O),!0}function z(v,M){for(let T of o){let{spec:k,rig:x,drive:A}=T,{position:j,yaw:E=0,motion:R="idle"}=A??k,F=l.get(T);F&&M!==void 0&&(F.elapsed=Math.max(F.elapsed,(M-F.start)*.001),F.elapsed>=F.duration&&(l.delete(T),F=void 0)),x.root.position.fromArray(j),x.root.rotation.y=E,Un(x,R,A?.time??v*(k.speed??1)+(k.phase??0),F),x.root.updateMatrixWorld(!0)}for(let{mesh:T,items:k}of r.values())for(let x=0;x<k.length;x++){let{joint:A,offset:j}=k[x];T.setMatrixAt(x,i.multiplyMatrices(A.matrixWorld,j))}for(let{mesh:T,n:k,item:x,root:A,update:j}of f.values())j(),T.setMatrixAt(k,A.matrixWorld),x.line&&(x.line.matrix.copy(A.matrixWorld),x.line.matrixWorldNeedsUpdate=!0,x.line.geometry.boundingSphere=null),x.halo?.position.copy(T.geometry.boundingSphere.center).applyMatrix4(A.matrixWorld);for(let{mesh:T,n:k,item:x,joint:A,offset:j}of n.values())i.multiplyMatrices(A.matrixWorld,j),T.setMatrixAt(k,i),x.line&&(x.line.matrix.copy(i),x.line.matrixWorldNeedsUpdate=!0),x.halo?.position.setFromMatrixPosition(i);for(let T of m)T.instanceMatrix.needsUpdate=!0,T.boundingSphere=null}return{actors:o,player:g,skins:f,triangles:u,groups:r.size,addTo:h,bind:y,update:z,react:w,actorAt:v=>v&&p(v)?.actor,get interactive(){return a.size>0},get reacting(){return l.size>0}}}import{Color as Nn,Matrix3 as qn,Matrix4 as Vn,Raycaster as Gn,Vector3 as Mo}from"three";var bo=(e,t)=>e.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,256)||t;function wt({s:e,c:t,pickOverride:o},r,n,{meshesOnly:i=!1}={}){if(!Number.isFinite(r)||!Number.isFinite(n)||Math.abs(r)>1||Math.abs(n)>1)return null;let c=new Gn,s=[];c.setFromCamera({x:r,y:n},t);let f=c.ray.direction.dot(t.getWorldDirection(new Mo));c.near=t.near/f,c.far=t.far/f,c.params.Line.threshold=c.params.Points.threshold=.025,e.traverseVisible(a=>{if(a.userData.sky||!a.isMesh&&(i||!(a.isLine||a.isPoints)))return;if(a.isInstancedMesh&&a.instanceMatrix.version&&(a.computeBoundingSphere(),a.userData.motionBounds&&a.boundingSphere.union(a.userData.motionBounds)),!o||!a.isMesh)return a.raycast(c,s);let l=a.material;a.material=Array.isArray(l)?l.map(()=>o):o;try{a.raycast(c,s)}finally{a.material=l}});for(let a of s.sort((l,u)=>l.distance-u.distance)){let{object:l,face:u,point:d}=a,g=Array.isArray(l.material)?l.material[u?.materialIndex]:l.material;if(!(!o&&(!g.visible||g.opacity===0||d.y<g.userData.clipBelow)))return a}return null}function Hn({object:e,face:t,instanceId:o}){if(!e.isMesh||!t)return null;let r=e.matrixWorld;if(e.isInstancedMesh){let n=new Vn;e.getMatrixAt(o,n),r=n.premultiply(r)}return new Mo().copy(t.normal).applyNormalMatrix(new qn().getNormalMatrix(r))}function ko(e){return Hn(e)?.y>=.25?e.point.toArray():null}function zo(e,t,o,r){let n=wt(e,o,r);if(!n)return null;let{object:i,face:c,instanceId:s,point:f,index:a}=n,l=c?.materialIndex,u=Array.isArray(i.material)?i.material[l]:i.material;i.isPoints&&f.fromBufferAttribute(i.geometry.attributes.position,a).applyMatrix4(i.matrixWorld);let d=i.userData.objectIndices?.[s]??i.userData.objectIndex??null;if(d===null){let h=i.userData.characterParts?.[s];if(h){let y=new Nn;return i.getColorAt(s,y),{point:f.toArray(),objectIndex:d,shape:h,material:"#"+y.getHexString()}}return{point:f.toArray(),objectIndex:d,shape:bo(i.name,"node"),material:bo(u.name,"default")}}let[g,m]=t.objects[d];return{point:f.toArray(),objectIndex:d,shape:g,material:t.slots?.[g]?.[l]??m}}function To(){throw Error("No external scenes")}function So(){throw Error("Offline build expects prebuilt geometry")}import{Box3 as xt,Sphere as Ao,Vector3 as st}from"three";function bt(e,t,o,r){t.boundingSphere||t.computeBoundingSphere();let{x:n,y:i,z:c,w:s,h:f,d:a}=o,l=(t.boundingSphere.center.length()+t.boundingSphere.radius)*Math.max(Math.abs(s),Math.abs(f),Math.abs(a))+(r[0]==="bob"?Math.abs(r[2]):0);e.expandByPoint(new st(n-l,i-l,c-l)),e.expandByPoint(new st(n+l,i+l,c+l))}function Co(e,t,o=new xt,r=[]){let n=new xt,i=new Ao,c=new Ao,s=new st,f=!1,a;return()=>{if(!f){let u=function(d){if(!d.userData.sky){if(d.isMesh||d.isLine||d.isPoints){let g=d.geometry;d.isInstancedMesh?(d.boundingSphere||d.computeBoundingSphere(),c.copy(d.boundingSphere).applyMatrix4(d.matrixWorld)):g&&(g.boundingSphere||g.computeBoundingSphere(),c.copy(g.boundingSphere).applyMatrix4(d.matrixWorld)),g&&!c.isEmpty()&&n.union(c.getBoundingBox(new xt))}for(let g of d.children)u(g)}};e.updateMatrixWorld(!0),u(e),n.union(o),n.isEmpty()?i.set(new st,0):n.getBoundingSphere(i),a=r.map(d=>(d.rig.root.getWorldPosition(s),{actor:d,radius:2*(i.radius+s.distanceTo(i.center))})),f=!0}let l=Math.max(500,t.position.distanceTo(i.center)+i.radius+1);for(let{actor:u,radius:d}of a)u.rig.root.getWorldPosition(s),l=Math.max(l,t.position.distanceTo(s)+d+1);l>500&&(l=Math.ceil(l/64)*64),t.far!==l&&(t.far=l,t.updateProjectionMatrix())}}var Mt=(...e)=>new _.Vector3(...e),Yn=Math.PI*2;function Xn(){let e=document.createElement("canvas");e.width=e.height=128;let t=e.getContext("2d"),o=t.createRadialGradient(64,64,0,64,64,64);for(let[r,n]of[[0,1],[.09,.63],[.3,.25],[.58,.08],[1,0]])o.addColorStop(r,"rgba(255,255,255,"+n+")");return t.fillStyle=o,t.fillRect(0,0,128,128),new _.CanvasTexture(e)}function Kn(e,t){let o=new _.Mesh(new _.SphereGeometry(330,44,32),new _.ShaderMaterial({side:_.BackSide,depthWrite:!1,vertexShader:"varying vec3 ray;void main(){ray=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",uniforms:{skyExposure:{value:1}},fragmentShader:`varying vec3 ray;
 uniform float skyExposure;
 void main(){
 vec3 n=normalize(ray);
 float h=smoothstep(-0.24,0.32,n.y);
 vec3 col=mix(vec3(.010,.036,.083),vec3(.025,.09,.21),h);
 col=mix(col,vec3(.002,.006,.036),smoothstep(.08,.78,n.y));
 col+=vec3(.34,.101,.07)*exp(-14.*abs(n.y-.01))*(.7-.5*n.z);
 float d=distance(n,normalize(vec3(-.51,.52,-1.)));
 col+=vec3(.56,.58,.71)*(.026/(.029+d))*exp(-1.5*d);
 col+=vec3(1.,.89,.67)*(1.-smoothstep(.057,.059,d));
 gl_FragColor=vec4(col*skyExposure,1.);
 #include <colorspace_fragment>
 }`}));o.userData.sky=!0,e.add(o);let r=()=>(t=Math.imul(1664525,t)+1013904223>>>0)/4294967296,n=[];for(let c=0;c<1800;++c){let s=r()*Yn,f=r()*.94+.06,a=Math.sqrt(1-f*f);n.push(Math.sin(s)*a*230,f*230,Math.cos(s)*a*230)}let i=new _.Points(new _.BufferGeometry().setAttribute("position",new _.Float32BufferAttribute(n,3)),new _.PointsMaterial({size:1.35,sizeAttenuation:!1,fog:!1,color:12379903,transparent:!0,opacity:.72}));return i.userData.sky=!0,e.add(i),c=>{o.position.copy(c),i.position.copy(c)}}function $n(e,{signal:t,canvas:o,buildGeometry:r,experience:n}={}){return Zn(e,{signal:t,canvas:o,buildGeometry:r,experience:n})}async function Zn(e,{signal:t,mini:o=!1,size:r=We.size,miniTime:n=We.time,canvas:i,buildGeometry:c=So,experience:s},f){e=Gt(e);let a=e.style?.preset,l=a==="retro-90s",u=a==="storybook",d=a==="minimal",{parts:g,graph:m}=await c(e.sources[e.entry],{signal:t,programs:e.programs,seed:e.seed,scene:e.sources["scene.pipe"],sceneHash:e.hashes["scene.pipe"],all:!0}),h=m?await To(m):null,y=e.fixtures?.length?await It(e):[],p=e.environment??{};t?.throwIfAborted();let C=Object.create(null);for(let D of g){let{name:q,position:H,normal:Q,uv:ne,color:W,tangent:Z,edges:se,custom:Se,attributes:me}=D,{index:Pe,groups:Re}=Pt(D,e.slots?.[q]),$=new _.BufferGeometry;$.setAttribute("position",new _.BufferAttribute(H,3)),$.setAttribute("normal",new _.BufferAttribute(Q,3)),$.setIndex(new _.BufferAttribute(Pe,1)),ne&&$.setAttribute("uv",new _.BufferAttribute(ne,2)),Z&&$.setAttribute("tangent",new _.BufferAttribute(Z,4)),W&&$.setAttribute("color",new _.BufferAttribute(W,W.length/(H.length/3)));for(let[de,we]of Object.entries(me??{}))$.setAttribute("author_"+de,new _.BufferAttribute(we.array,we.size));for(let de of Re)$.addGroup(de.start,de.count,de.slot);$.userData={name:q,custom:Se,edges:se,groups:Re},C[q]=$}let w=e.characters?.length?xo(e,C):null,z=0,v=new Set;for(let[D,[q,H]]of e.objects.entries())v.add(w?.skins.has(D)?D:q+"|"+H),z+=C[q].index.count/3+(C[q].userData.edges?.length??0)/2+(C[q].index.count?0:C[q].attributes.position.count);if(z+(w?.triangles??0)>14e5||v.size+(w?.groups??0)>320)throw Error("This world exceeds the geometry or drawing budget.");let M;try{M=new _.WebGLRenderer({antialias:o||!l&&navigator.hardwareConcurrency>4,alpha:!0,canvas:i,preserveDrawingBuffer:o,powerPreference:"high-performance"})}catch{throw Error("WebGL 2 is unavailable. Enable hardware acceleration or try another device.")}let T=M.getContext(),k=!o&&/swiftshader|llvmpipe/i.test(T.getParameter(T.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL??7937)),x=new _.Scene,A=await to(e,o,k);h&&(h.traverse(D=>{D.isMesh&&(D.receiveShadow=D.castShadow=!0)}),x.add(h)),e.environment&&(M.toneMapping=_.NeutralToneMapping,M.toneMappingExposure=p.exposure);let j=o||d||u?null:Kn(x,e.seed);l&&!o&&(M.domElement.style.imageRendering="pixelated");let[E,R,F,b,O,V]=e.mini,L=Mt(E,R,F),S=o?new _.OrthographicCamera(-b/2,b/2,b/2,-b/2,.01,5*b):new _.PerspectiveCamera(72,1,.045,500);o||(x.fog=new _.FogExp2(4477820,p.haze??.28/b)),M.shadowMap.enabled=!0,M.shadowMap.type=k?_.BasicShadowMap:_.PCFShadowMap,M.shadowMap.autoUpdate=!1,M.shadowMap.needsUpdate=!0;let J=Object.values(e.surfaces??{}).some(D=>D.physical||D.layer),B=o&&!e.lighting&&!J&&!y.length,P=new _.DirectionalLight(p.sun||16769211,B?2.38:1.93);P.position.copy(L).add(Mt(-.65,1,.44).multiplyScalar(b)),P.target.position.copy(L),P.castShadow=!0;let G=b*.63;Object.assign(P.shadow.camera,{left:-G,right:G,top:G,bottom:-G,near:.1,far:b*3}),P.shadow.camera.updateProjectionMatrix(),P.shadow.mapSize.setScalar(o?2048:k?1024:1536),P.shadow.bias=-23e-5,P.shadow.normalBias=.02,P.shadow.radius=1.2;let N=new _.DirectionalLight(9027583,B?2.15:1.34);if(N.position.set(1,.5,-1.2),x.add(P,P.target,N,new _.HemisphereLight(p.sky||12311039,10187931,B?1.74:p.ambient??1.22)),l||u||d){let D=x.children.find(q=>q.isHemisphereLight);if(d||u){let q=d?15790320:16772562;o||(x.background=new _.Color(q)),o||(x.fog=new _.FogExp2(q,(d?.52:.67)/b)),P.color.set(d?16777215:16769976),D.color.set(d?16777215:14085375),D.groundColor.set(d?11184810:15052204),D.intensity=2.1,N.color.set(d?16777215:16768696),N.intensity=.74}else P.color.set(16766411),N.color.set(7453439),D.color.set(12963583),D.groundColor.set(15696883),D.intensity=1.62,o||(x.fog=new _.FogExp2(6570149,.59/b)),M.shadowMap.type=_.BasicShadowMap}let K=Xn(),re=new Map,pe=new Map((e.animation??[]).map(([D,...q])=>[D,q])),he=new Map,ge=(D,q,H,Q,ne,W)=>{let Z=Q+":"+W;he.has(Z)||he.set(Z,new _.SpriteMaterial({map:K,color:Q,blending:_.AdditiveBlending,opacity:W,depthWrite:!1,fog:!1}));let se=new _.Sprite(he.get(Z));return se.position.set(D,q,H),se.scale.setScalar(ne),x.add(se),se},ye=0;for(let[D,[q,H,Q,ne,W,Z,se,Se,me=0,Pe=0,Re=0]]of e.objects.entries()){let $=e.materials[H],[de,we=0,Ae=1]=typeof $=="string"?[$]:$,tt=e.surfaces?.[H],Ye=w?.skins.get(D),it=Ye?D:q+"|"+we+"|"+Ae+"|"+JSON.stringify(tt);re.has(it)||re.set(it,{shape:q,e:we,o:Ae,surf:tt,skin:Ye,items:[]});let Wo=new _.Color(de),At={x:Q,y:ne,z:W,w:Z,h:se,d:Se,a:me,b:Pe,f:Re,col:Wo,i:D};re.get(it).items.push(At),!(o&&Xe(a))&&we>.35&&ye<(k?55:160)&&Math.max(Z,se,Se)>.145&&(At.halo=ge(Q,ne,W,de,Math.max(.65,Math.min(4,Math.max(Z,se,Se)*3.7)),.29),ye++)}let Y=[],oe=new _.Box3,ie=new Map,ae=new _.Object3D,I=(D,q,{x:H,y:Q,z:ne,w:W,h:Z,d:se,a:Se,b:me,f:Pe},Re=0,$=0)=>{ae.position.set(H,Q+$,ne),ae.rotation.set(Se,me+Re,Pe),ae.scale.set(W,Z,se),ae.updateMatrix(),D.setMatrixAt(q,ae.matrix)};for(let{shape:D,e:q,o:H,surf:Q,skin:ne,items:W}of re.values()){if(!C[D])throw Error("Missing Sculta shape "+D);let Z=ne?.geometry??C[D],se=e.slots?.[D],Se=se?se.map($=>{let de=e.materials[$],[we,Ae=0,tt=1]=typeof de=="string"?[de]:de,Ye=e.surfaces?.[$];return A.material(Ye,!!Z.attributes.color,Ae,tt,!0,!!Z.attributes.uv&&Ye?.uv!==!1,we,Jt(e.style,D,$))}):A.material(Q,!!Z.attributes.color,q,H,!!Z.userData.custom,!!Z.attributes.uv&&(!Q||Q.uv!==!1)),me=new _.InstancedMesh(Z,Se,W.length),Pe=new _.Box3;me.userData.objectIndices=W.map($=>$.i),se||(me.userData.surfaceKind=Q?.kind);let Re=se?Se.every($=>$.transmission>.5):Se.transmission>.5;me.castShadow=H>=1&&q<.5&&!Re,me.receiveShadow=!0;for(let[$,de]of W.entries())if(I(me,$,de),se||me.setColorAt($,de.col),w?.bind(me,$,de),pe.has(de.i)){let we=pe.get(de.i);Y.push([me,$,de,...we]),o||(bt(oe,Z,de,we),bt(Pe,Z,de,we))}if(!Pe.isEmpty()){let $=Pe.getBoundingSphere(new _.Sphere);me.computeBoundingSphere(),me.boundingSphere.union($),me.userData.motionBounds=$,ie.set(me,$)}if(Z.index.count&&x.add(me),Z.userData.edges||!Z.index.count){if(W.length>192)throw Error("Line instance budget exceeded");let $=new _.BufferGeometry;$.setAttribute("position",Z.attributes.position),Z.userData.edges&&$.setIndex(new _.BufferAttribute(Z.userData.edges,1));for(let[de,we]of W.entries()){let Ae=Z.userData.edges?new _.LineSegments($,new _.LineBasicMaterial({color:we.col})):new _.Points($,new _.PointsMaterial({color:we.col,size:.025}));Ae.userData.objectIndex=we.i,me.getMatrixAt(de,Ae.matrix),Ae.matrixAutoUpdate=!1,we.line=Ae,x.add(Ae)}}}w?.addTo(x,A);for(let D of y)x.add(D);let ve=e.lights.map(([D,q,H,Q,ne,W])=>({pos:Mt(D,q,H),hex:Q,i:ne,d:W})),Te=ve.slice(0,o?We.reflections.maxLights:k?3:5).map(()=>new _.PointLight);for(let D of Te)x.add(D);let xe=o?null:Co(x,S,oe,w?.actors),Me=(D=0,q)=>{for(let[H,Q,ne,W,Z,se]of Y)I(H,Q,ne,W==="spin"?D*Z:0,W==="bob"?Math.sin(D*Z)*se:0),H.instanceMatrix.needsUpdate=!0,ne.line&&(H.getMatrixAt(Q,ne.line.matrix),ne.line.matrixWorldNeedsUpdate=!0);w&&(w.update(D,q),M.shadowMap.needsUpdate=!0);for(let[H,Q]of ie)H.boundingSphere||(H.computeBoundingSphere(),H.boundingSphere.union(Q));A.time.value=D,j?.(S.position),o||ve.sort((H,Q)=>H.pos.distanceToSquared(S.position)-Q.pos.distanceToSquared(S.position)),Te.forEach((H,Q)=>{let ne=ve[Q];H.position.copy(ne.pos),H.color.set(ne.hex),H.intensity=ne.i,H.distance=ne.d}),xe?.()},Fe=o&&a===We.reflections.preset?f(x,M,e):null,Ve=(D=0,q,H)=>{Me(D,H),!o&&e.style?.framing&&Ke(S,e.spawn,e.style.framing[1]),Fe?.update(M,S,x,D),M.render(x,S)};o&&(M.setSize(r,r),S.position.set(Math.sin(O)*Math.cos(V),Math.sin(V),Math.cos(O)*Math.cos(V)).multiplyScalar(2*b).add(L),S.lookAt(L));let ze={shapes:g.map(D=>({name:D.name,vertices:D.position.length/3,triangles:D.index.length/3,materials:C[D.name].userData.groups,channels:Object.keys(C[D.name].attributes),edges:(D.edges?.length??0)/2,fuel:D.fuel})),nodes:[]};h?.traverse(D=>ze.nodes.push({name:D.name,parent:D.parent?.name,material:D.material?.name,attributes:D.geometry&&Object.keys(D.geometry.attributes)}));let De=(D,q)=>wt(ce,D,q),ce={s:x,r:M,c:S,draw:Ve,update:Me,details:ze,cast:w,hitAt:De,walkPoint:ko,pick:(D,q)=>zo(ce,e,D,q),reactAt(D,q,H,Q){if(!w?.interactive)return!1;let ne=De(D,q);return ne?w.react(ne,H,Q):!1},dispose(){Fe?.dispose(),x.traverse(D=>{D.geometry?.dispose(),Array.isArray(D.material)?D.material.forEach(q=>q.dispose()):D.material?.dispose(),D.isInstancedMesh&&D.dispose()});for(let D of Object.values(C))D.dispose();A.dispose(),K.dispose(),P.shadow.dispose(),M.dispose(),M.forceContextLoss()}};if(Xe(a)&&Dt(ce,e),a==="cinematic"&&(o?B||(ct(x,M,p,e.style.treatment==="playhouse"),x.fog=null):Bt(ce,e,s)),!B){let D=ce.dispose,q=Wt(ce,e,J);ce.lighting=q;let H;ce.draw=(Q,ne,W=!1,Z)=>W&&!o?(H??=Ut(ce,e),H.draw(Q,Z)):(H&&ce.pickOverride&&(ce.pickOverride=null,delete ce.primary),q.render(Q,ne,Z)),ce.dispose=()=>{H?.dispose(),q.dispose(),o&&x.environment?.dispose(),D()}}if(s)try{let D=await s.prepare(ce,e,t);t?.throwIfAborted();let q=ce.draw;ce.draw=(H,...Q)=>(D(H),q(H,...Q))}catch(D){throw ce.dispose(),D}return o&&ce.draw(n),ce}import{Color as et,InstancedBufferAttribute as Qn,InstancedMesh as Jn,Matrix4 as er,Mesh as tr,NoBlending as or,OrthographicCamera as nr,Scene as rr,ShaderMaterial as ar,SRGBColorSpace as Do,Vector3 as Po,WebGLRenderTarget as sr}from"three";function kt(e){if(!Array.isArray(e)||e.length!==3||![0,1,2].every(t=>Number.isFinite(e[t])))throw TypeError("Expected a projection frame with finite vectors.");return new Po(...e)}function ir(e,t,o){let r=kt(e.center),n=kt(e.right),i=kt(e.up),c=n.clone().cross(i).normalize(),s=n.clone().normalize(),f=c.clone().cross(s),a=n.length(),l=i.dot(f);if(a<1e-6||l<1e-6)throw RangeError("Projection edges must span a plane.");let u=new nr(-a/2,a/2,l/2,-l/2,.002,t+o);u.position.copy(r).addScaledVector(c,t),u.up.copy(f),u.lookAt(r),u.updateMatrixWorld();let d=i.dot(s)/l;return u.projectionMatrix.multiply(new er().set(1,-d,0,0,0,1,0,0,0,0,1,0,0,0,0,1)),u.projectionMatrixInverse.copy(u.projectionMatrix).invert(),u}var cr=`
 uniform bool instanceTint;
 varying vec3 viewPoint;
 varying vec3 tint;
 varying float blocked;
 void main() {
  vec4 point = vec4(position, 1.0);
  tint = vec3(1.0);
  blocked = 0.0;
  #ifdef USE_INSTANCING
   point = instanceMatrix * point;
  #endif
  #ifdef USE_INSTANCING_COLOR
   tint = instanceColor;
   if (tint.r < 0.0) {
    blocked = 1.0;
    tint.r = -tint.r - 1.0;
   }
   if (!instanceTint) tint = vec3(1.0);
  #endif
  vec4 view = modelViewMatrix * point;
  viewPoint = view.xyz;
  gl_Position = projectionMatrix * view;
 }`,lr=`
 uniform vec3 surfaceColor;
 uniform bool allowed;
 uniform vec3 depthWindow;
 varying vec3 viewPoint;
 varying vec3 tint;
 varying float blocked;
 void main() {
  float depth = -viewPoint.z - depthWindow.x;
  vec3 face = normalize(cross(dFdx(viewPoint), dFdy(viewPoint)));
  float relief = .7 + .3 * dot(face, normalize(vec3(-.3, .55, .78)));
  float depthTint = 1.0 - .0275 * clamp(depth, 0.0, 10.0);
  vec3 feature = surfaceColor * tint * relief * depthTint;

  bool receiver = allowed && blocked < .5 && depth >= depthWindow.y
   && depth <= depthWindow.z && face.z > .04;
  gl_FragColor = vec4(feature, receiver ? 1.0 : .5);
 }`;function fr(e,t){let o=new Map;for(let[r,n]of Object.entries(e.materials)){let[i]=typeof n=="string"?[n]:n;o.set(r,{color:new et(i).getRGB(new et,Do),allowed:!t.has(r)})}return o}function dr(e){let t=new Set((e.animation??[]).map(([o])=>o));for(let o of e.characters??[]){for(let[r]of o.attachments??[])t.add(r);for(let{object:r}of o.skins??[])t.add(r)}return t}function ur(e,t,{receiverObjects:o,excludeMaterials:r,depthWindow:n},i,c){let s=fr(t,new Set(r)),f=dr(t),a=o?new Set(o):null,l=m=>!f.has(m)&&(!a||a.has(m)),u=new et(1,1,1),d=new Map;function g(m,h,y,p){let C=h?.color??u,w=p&&h?.allowed!==!1,z=[m?.side,m?.visible,m?.opacity===0,C.r,C.g,C.b,y,w].join(",");if(d.has(z))return d.get(z);let v=new ar({vertexShader:cr,fragmentShader:lr,toneMapped:!1,blending:or,side:m?.side,visible:m?.visible!==!1&&m?.opacity!==0,uniforms:{surfaceColor:{value:C},instanceTint:{value:y},allowed:{value:w},depthWindow:{value:n}}});return d.set(z,v),c.push(v),v}e.updateMatrixWorld(),e.traverseVisible(m=>{if(!m.isMesh||m.isSkinnedMesh||m.userData.sky||m.userData.projectionOverlay||m.userData.characterParts||!m.geometry.attributes.position)return;let h=t.slots?.[m.geometry.userData.name],y;if(m.isInstancedMesh){let p=m.userData.objectIndices;if(!p||!m.count)return;let C=new Float32Array(m.count*3);for(let v=0;v<m.count;v++){let M=p[v],T=s.get(t.objects[M]?.[1]),k=h?u:T?.color??u,x=l(M)&&(h||T?.allowed!==!1);C.set([x?k.r:-1-k.r,k.g,k.b],v*3)}let w=m.material,z=Array.isArray(w)?w.map((v,M)=>g(v,s.get(h?.[M]),!1,!0)):g(w,null,!0,!0);y=new Jn(m.geometry,z,0),y.count=m.count,y.instanceMatrix=m.instanceMatrix.clone(),y.instanceColor=new Qn(C,3),!m.instanceMatrix.version&&m.boundingSphere&&(y.boundingSphere=m.boundingSphere.clone()),c.push(y)}else{let p=C=>g(C,{color:C?.color?.getRGB(new et,Do)??u},!1,l(m.userData.objectIndex));y=new tr(m.geometry,Array.isArray(m.material)?m.material.map(p):p(m.material))}y.matrix.copy(m.matrixWorld),y.matrixAutoUpdate=!1,i.add(y)})}function jo(e,t){let o=document.createElement("canvas");o.width=e,o.height=t;let r=o.getContext("2d");if(!r)throw Error("Could not allocate a projection image.");return{canvas:o,context:r,image:r.createImageData(e,t)}}function pr(e,t,o){let r=jo(t,o),n=jo(t,o);for(let i=0;i<o;i++){let c=(o-1-i)*t*4,s=i*t*4;for(let f=0;f<t;f++,c+=4,s+=4){let a=e[c+3],l=a>192?255:0;r.image.data[s]=e[c],r.image.data[s+1]=e[c+1],r.image.data[s+2]=e[c+2],r.image.data[s+3]=a?255:0,n.image.data[s]=l,n.image.data[s+1]=l,n.image.data[s+2]=l,n.image.data[s+3]=255}}return r.context.putImageData(r.image,0,0),n.context.putImageData(n.image,0,0),{mask:n.canvas,features:r.canvas}}function mr({r:e,s:t},o,{frame:r,width:n,height:i,minDepth:c=-.75,maxDepth:s=1.5,featureDepth:f=Math.max(8,s),frontDistance:a=Math.max(8,1-c),excludeMaterials:l=[],receiverObjects:u}){let d=Math.min(2048,e.capabilities.maxTextureSize);if(![n,i].every(w=>Number.isInteger(w)&&w>=1&&w<=d))throw RangeError("Use whole pixel dimensions between 1 and "+d+".");if(![c,s,f,a].every(Number.isFinite)||c>=s||a<=0||c<=-a||s>f||f<=-a||f>100||a>100)throw RangeError("Use ordered projection depths within 100 metres of the plane.");if(!Array.isArray(l)||!l.every(w=>typeof w=="string")||u!==void 0&&(!Array.isArray(u)||!u.every(w=>Number.isInteger(w)&&w>=0&&w<o.objects.length)))throw TypeError("Expected material names and valid receiver object indices.");if(e.getContext().isContextLost())throw Error("Could not export maps after losing the WebGL context.");let g=ir(r,a,f),m=new rr,h=[],y=new sr(n,i),p={target:e.getRenderTarget(),face:e.getActiveCubeFace(),level:e.getActiveMipmapLevel(),clearColor:e.getClearColor(new et),clearAlpha:e.getClearAlpha()},C=new Uint8Array(n*i*4);try{if(ur(t,o,{receiverObjects:u,excludeMaterials:l,depthWindow:new Po(a,c,s)},m,h),e.setRenderTarget(y),e.setClearColor(0,0),e.clear(!0,!0,!0),e.render(m,g),e.readRenderTargetPixels(y,0,0,n,i,C),e.getContext().isContextLost())throw Error("Could not read the projection render.")}finally{e.setRenderTarget(p.target,p.face,p.level),e.setClearColor(p.clearColor,p.clearAlpha),y.dispose();for(let w of h)w.dispose()}return pr(C,n,i)}function hr(e){if(typeof e!="string"||!/^(?:0|-?[1-9]\d{0,15}),(?:0|-?[1-9]\d{0,15})$/.test(e)||!e.split(",").every(t=>Number.isSafeInteger(Number(t))))throw new TypeError('Use a coordinate like "1,2" or "-1,0".');return e}function gr(e){if(e!==void 0&&(typeof e!="string"||!/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(e)))throw new TypeError("Use a full lowercase hexadecimal revision (40 or 64 characters).")}function vr(e,t){if(t!==void 0&&t!==""&&(typeof t!="string"||!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(t)||Object.hasOwn(Object.prototype,t)||t==="prototype"))throw new TypeError("Invalid "+e+" name.")}function _o(e){if(typeof e!="string"||!/^[a-zA-Z][a-zA-Z0-9._-]{0,127}$/.test(e)||Object.hasOwn(Object.prototype,e)||e==="prototype")throw new TypeError("Invalid anchor or surface name.");return e}function Eo(e,t){let{coord:o,rev:r,recipe:n}=e;if(hr(o),gr(r),!r||n?.coord!==o||!Array.isArray(n.objects))throw new TypeError("Provide a published world with a revision.");if(vr("variant",t),t&&!Object.hasOwn(n.variants??{},t))throw new RangeError("Unknown variant "+t);return{version:1,coord:o,rev:r,variant:t}}function yr(e,t){if(!e||!Object.keys(t).every(o=>e[o]===t[o]))throw new RangeError("Expected the same world, revision and variant. Check placements before switching revisions.")}function wr(e,t){return e.animation?.some(([o])=>o===t)||e.characters?.some(o=>o.attachments?.some(([r])=>r===t)||o.skins?.some(r=>r.object===t))}function xr(e,t){if(!Number.isInteger(t)||!e.recipe.objects[t])throw new RangeError("Unknown object index.");if(wr(e.recipe,t))throw new RangeError("Choose a static surface.");return e.recipe.objects[t]}function zt(e,t="anchor"){if(!Array.isArray(e)||e.length!==3||![0,1,2].every(o=>Number.isFinite(e[o])&&Math.abs(e[o])<=1e6))throw new TypeError("Invalid "+t+" vector.");return e.slice()}var br=(e,t)=>e.map(o=>o*t);function Mr([e,t,o],[r,n,i]){let c=[t*i-o*n,o*r-e*i,e*n-t*r],s=Math.hypot(...c);if(Math.min(Math.hypot(e,t,o),Math.hypot(r,n,i))<1e-6||s<1e-8*Math.hypot(e,t,o)*Math.hypot(r,n,i))throw new RangeError("An anchor needs two non-parallel edges.");return br(c,1/s)}function kr(e,{center:t,right:o,up:r}){let[,,n,i,c,s,f,a,l=0,u=0,d=0]=e,[g,m,h]=[l,u,d].map(Math.sin),[y,p,C]=[l,u,d].map(Math.cos);function w([T,k,x]){let A=s*T*C-f*k*h,j=s*T*h+f*k*C,E=a*x*p-A*m;return[A*p+a*x*m,j*y-E*g,j*g+E*y]}let z=w(t).map((T,k)=>T+[n,i,c][k]),v=w(o),M=w(r);if(![...z,...v,...M].every(T=>Number.isFinite(T)&&Math.abs(T)<=1e7))throw new RangeError("Anchor is outside world bounds.");return{center:z,right:v,up:M,normal:Mr(v,M)}}function Lo(e,{id:t,surface:o=t,objectIndex:r,center:n,right:i,up:c,variant:s=""}){let f={...Eo(e,s),id:_o(t),surface:_o(o),objectIndex:r,center:zt(n),right:zt(i),up:zt(c)};return{anchor:f,frame:kr(xr(e,r),f)}}function zr(e,t){return Lo(e,t).anchor}function Tr(e,t,{variant:o=""}={}){return yr(t,Eo(e,o)),Lo(e,t).frame}var Tt="6815d4a892431ab50b00162285e609bf4a474754",Bo="edb277d6bf55faee8e2ca513f1fe712166a32ce5",Oo=(e,t)=>({point:[0,e,t],normal:[0,0,1],height:0,yaw:0,pitch:0}),St=["night","shadow"],Io=e=>Array.from({length:18},(t,o)=>e+o*2);function Fo(e,t){return{id:"clocktower",coord:e,rev:t,label:"SF-facing clock tower",view:"Clock",camera:Oo(42.5,66),description:"A show on the city-facing clock, stone shaft and upper galleries.",anchor:{id:"clocktower.sf",objectIndex:3,center:[0,7.21,.638],right:[12,0,0],up:[0,56,0]},mapping:{frontDistance:1.5,minDepth:-.025,maxDepth:4.6,featureDepth:6,receiverObjects:[2,3,4,5,6,7,8,9,10,11,12,13,14],excludeMaterials:[...St,"ink"]}}}function Ro(e,t,o,r){return{id:"facade",coord:e,rev:t,label:"Full city-facing fa\xE7ade",view:"Embarcadero",camera:Oo(38.75,139),description:"The complete front elevation from the entrance doors and arcade windows to the clock tower.",anchor:{id:"ferry.front",objectIndex:0,center:[0,39,1.24],right:[205,0,0],up:[0,78.5,0]},mapping:{frontDistance:2.4,minDepth:-.05,maxDepth:5.9,featureDepth:11.5,receiverObjects:[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,...Io(o[0]),...Io(o[1]),...r],excludeMaterials:[...St,"ink"]}}}var Sr=[{id:"arches",coord:"1,2",rev:Tt,label:"Three entrance arches",view:"Detail",description:"A panorama fitted behind the iron lattice across three arched windows.",anchor:{id:"portico.windows",objectIndex:0,center:[0,9.05,-1.19],right:[25.2,0,0],up:[0,6.2,0]},mapping:{frontDistance:3.55,minDepth:-.055,maxDepth:.25,featureDepth:8,receiverObjects:[0],excludeMaterials:[...St,"steel","iron","frame"]}},Fo("1,2",Tt),Fo("1,3",Bo),Ro("1,2",Tt,[18,135],[66,183,187,600]),Ro("1,3",Bo,[17,134],[65,182,186])];function Ar(e,t=""){return t&&(e.coord!=="1,3"||t!=="Daylight")?[]:Sr.filter(o=>o.coord===e.coord&&o.rev===e.rev)}export{$n as composeVisit,zr as createAnchor,mr as exportProjectionMaps,Ar as presetsFor,Tr as resolveAnchor};
