// World Never Ends · Lantern Lagoon browser dependency, build 9d0c7ab. See NOTICES.txt.
import*as te from"three";var Dt=`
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
`,Fo=`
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
`,Lo=`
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
`;function Qe(e){return e==="anime"||e==="anime-vivid"}function jt(e,t,a,s,r){let i=r.palette==="monochrome",c=r.preset==="anime-vivid",n=new te.MeshLambertMaterial(e),f=t?.kind==="water";return n.customProgramCacheKey=()=>(f?"cel-lagoon":"cel")+(c?"-vivid":""),c&&(n.defines={...n.defines,VIVID:1}),n.onBeforeCompile=o=>{Object.assign(o.uniforms,{clockTime:s,radiance:{value:a},alloy:{value:t?.metalness??0},polish:{value:1-(t?.roughness??.84)},gray:{value:i?1:0}}),o.vertexShader=`varying vec3 inkPoint;
`+o.vertexShader.replace("#include <project_vertex>",`
   #include <project_vertex>
   inkPoint=(instanceMatrix*vec4(position,1.)).xyz;
  `),o.fragmentShader=`varying vec3 inkPoint;
uniform float clockTime,radiance,alloy,polish,gray;
`+Dt+o.fragmentShader.replace("#include <lights_lambert_fragment>",`
    #include <lights_lambert_fragment>
    material.diffuseColor=vec3(1.);
   `).replace("#include <opaque_fragment>",`
    vec3 lit=reflectedLight.directDiffuse;
    vec3 eye=normalize(cameraPosition-inkPoint);
    vec3 tint=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.82));
    ${f?Fo:Lo}
    outgoingLight+=radiance*tint;
    if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=diffuseColor.rgb;
    outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.276,.63,.094))),gray);
    #include <opaque_fragment>
   `)},n}function Bo(){return new te.ShaderMaterial({side:te.BackSide,depthWrite:!1,vertexShader:`varying vec3 d;
   void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(d,1.);}`,fragmentShader:Dt+`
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
   }`})}var Ro=`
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
`;function Pt(e,t){let{r:a,c:s,s:r,draw:i,dispose:c}=e,n=s.isOrthographicCamera,f=t.style.palette==="monochrome",[o,l]=r.children.filter(b=>b.isDirectionalLight),p=t.mini[3];o.position.copy(o.target.position).addScaledVector(new te.Vector3(.89,1,.59),p),o.color.set(16768961),o.intensity=5.26,l.color.set(10268671),l.intensity=.65,r.fog=null,a.toneMapping=te.NoToneMapping;for(let b of r.children)b.userData.sky&&(b.isPoints&&(b.visible=!1),b.isMesh&&(b.material.dispose(),b.material=Bo()));let d=new te.Scene,x=new te.OrthographicCamera(-1,1,1,-1,.01,2),m=new te.Vector2,h=new te.WebGLRenderTarget(1,1,{type:a.extensions.has("EXT_color_buffer_float")?te.HalfFloatType:te.UnsignedByteType,depthTexture:new te.DepthTexture(1,1)}),w={value:!1},u=new te.ShaderMaterial({defines:t.style.preset==="anime-vivid"?{VIVID:1}:{},depthTest:!1,depthWrite:!1,uniforms:{resolveFour:w,inkColor:{value:h.texture},inkDepth:{value:h.depthTexture},size:{value:m},inv:{value:s.projectionMatrixInverse},basis:{value:s.matrixWorld},span:{value:Math.max(1,p)},mono:{value:f},exposure:{value:1},bloomGain:{value:1},relight:{value:!1},sunDir:{value:new te.Vector3},sunTint:{value:new te.Color},haze:{value:0},horizon:{value:new te.Color},fillTint:{value:new te.Color}},vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:n?Ro:`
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
   }`});e.ink=u.uniforms;let C=new te.Mesh(new te.PlaneGeometry(2,2),u);return C.frustumCulled=!1,d.add(C),e.draw=(b=0,P,y)=>{a.getDrawingBufferSize(m),w.value=n&&m.x<=512,w.value&&m.multiplyScalar(2),h.setSize(m.x,m.y),a.setRenderTarget(h);try{i(b,!1,y),e.primary={draws:a.info.render.calls,triangles:a.info.render.triangles}}finally{a.setRenderTarget(null)}a.render(d,x)},e.dispose=()=>{h.dispose(),u.dispose(),C.geometry.dispose(),c()},e}import*as j from"three";function _t(e,t){let{index:a,faceMaterials:s}=e;if(!t){if(s?.some(o=>o!==0))throw Error("Missing material assignments for "+e.name);return{index:a,groups:[]}}let r=Array(t.length).fill(0);for(let o=0;o<a.length/3;o++){let l=s?.[o]??0;if(!t[l])throw Error("Undefined material slot "+l+" on "+e.name);r[l]+=3}let i=0,c=[],n=r.map((o,l)=>{let p=i;return c.push(i),i+=o,{start:p,count:o,slot:l,material:t[l]}}).filter(o=>o.count),f=new Uint32Array(a.length);for(let o=0;o<a.length;o+=3){let l=s?.[o/3]??0;f.set(a.subarray(o,o+3),c[l]),c[l]+=3}return{index:f,groups:n}}import*as K from"three";import*as ce from"three";import*as ve from"three";function Io(){let t=new Float32Array(65536),a=new Float32Array(256);for(let i=0;i<256;i++)a[i]=Math.sin(i*2*Math.PI/256);for(let i=0;i<40;i++){let c=i*2.39996,n=5+i*11%17,f=Math.round(n*Math.cos(c)),o=Math.round(n*Math.sin(c));for(let l=0,p=0;l<256;l++)for(let d=0;d<256;d++,p++)t[p]+=a[d*f+l*o+73*i*i&255]/n}let s=new Uint8ClampedArray(256*256*4);for(let i=0,c=0;i<256;i++)for(let n=0;n<256;n++,c++){let f=t[i*256+(n-1&255)],o=t[i*256+(n+1&255)],l=t[(i-1&255)*256+n],p=t[(i+1&255)*256+n];s[4*c]=128+260*(f-o),s[4*c+1]=128+260*(l-p),s[4*c+2]=128+1e3*(4*t[c]-f-o-l-p),s[4*c+3]=128+85*t[c]}let r=new ve.DataTexture(new Uint8Array(s.buffer),256,256);return r.wrapS=r.wrapT=ve.RepeatWrapping,r.minFilter=ve.LinearMipmapLinearFilter,r.magFilter=ve.LinearFilter,r.generateMipmaps=!0,r.needsUpdate=!0,r}function Ft(e,t){let a=Array.from({length:4},()=>new ve.Vector3(0,0,-10)),s=0;return{impacts:{value:a},disturb(r){return r?.object!==e||!r.point?!1:(a[s].set(r.point.x,r.point.z,t.value),s=(s+1)%a.length,!0)}}}var ct=`
  uniform vec3 impacts[4];
  vec2 rippleRings(vec2 p,float now){
    vec2 slope=vec2(0.);
    float resolution=1.-smoothstep(.035,.21,length(fwidth(p)));
    for(int i=0;i<4;i++){
      float age=now-impacts[i].z;
      if(age<0. || age>=3.)continue;
      vec2 d=p-impacts[i].xy;
      float radius=length(d);
      float front=radius-1.38*age;
      float amplitude=.29*exp(-front*front*5.8-1.08*age)*(1.-smoothstep(2.,3.,age));
      slope+=d/max(.06,radius)*amplitude*sin(23.*front-5.*age);
    }
    return resolution*slope;
  }
`,qo=ct+`
  uniform sampler2D waveField,underColor,underDepth,mirrorDepth;
  uniform mat4 waterProjection,waterInverse;
  uniform vec2 waterPixels;
  uniform bool hasBed;
  // Axial depth from the actual projection, including camera range changes.
  float distanceAt(sampler2D tex,vec2 uv){
    float z=texture2D(tex,uv).x;
    vec4 v=waterInverse*vec4(uv*2.-1.,2.*z-1.,1.);
    return -v.z/v.w;
  }
  float interior(vec2 uv){
    vec2 edge=min(uv,1.-uv);
    return smoothstep(.0,.045,min(edge.x,edge.y));
  }
  // Unpolarised dielectric reflectance at an air / water boundary.
  float reflectance(float cosine){
    float a=clamp(cosine,0.,1.);
    float b=sqrt(1.-.75*.75*(1.-a*a));
    vec2 c=vec2(a,.75*a),d=vec2(.75*b,b);
    vec2 f=(c-d)/(c+d);
    return .5*dot(f,f);
  }
  vec4 waves(vec2 p,float t){
    vec2 drift=vec2(.069,.19)*t;
    vec4 a=texture2D(waveField,p*vec2(.049,.087)-drift*.052)-.502;
    mat2 turn=mat2(.8,.6,-.6,.8);
    vec2 q=p+vec2(.084,.13)*a.a;
    vec4 b=texture2D(waveField,turn*q*vec2(.187,.28)+drift*.14)-.502;
    vec4 c=texture2D(waveField,q*vec2(.49,.93)-drift*.305)-.502;
    vec2 slope=vec2(.092,.147)*a.rg+(b.rg*turn)*.105+c.rg*.074;
    return vec4(slope,.46*a.b+.82*b.b+.61*c.b,a.a+.42*b.a);
  }
`,Oo=`
  vec4 swell=waves(wPosition.xz,tick);
  vec2 gradient=swell.xy+rippleRings(wPosition.xz,tick);
  vec3 baseNormal=normal*mat3(viewMatrix);
  float topFace=smoothstep(.65,.95,baseNormal.y);
  vec3 waterNormal=normalize(baseNormal+vec3(gradient.x,0.,gradient.y)*topFace);
  normal=mat3(viewMatrix)*waterNormal;
`,Eo=`
  vec4 p=reflected*vec4(wPosition,1.);
  if(p.w>.001 && cameraPosition.y>wPosition.y && topFace>0.){
    vec3 eye=normalize(cameraPosition-wPosition);
    float fresnel=reflectance(dot(eye,waterNormal));
    vec3 reflectedRay=reflect(-eye,waterNormal);
    vec2 st=.5+.5*p.xy/p.w;
    // A piling meeting the water barely moves at the contact. Farther
    // away, its reflection is broken up by the full reflected ray angle.
    float travel=clamp(1.-p.w/max(.001,distanceAt(mirrorDepth,st)),0.,1.);
    vec3 bend=reflectedRay-reflect(-eye,vec3(0.,1.,0.));
    vec4 offset=reflected*vec4(bend,0.);
    vec2 delta=.5*(offset.xy-offset.w*p.xy/p.w);
    vec2 uv=st+clamp(delta*travel,vec2(-.07),vec2(.07));
    vec3 mirror=texture2D(lake,mix(st,uv,interior(uv))).rgb;
    float visibility=getShadowMask();
    vec3 key=directionalLights[0].color*visibility;
    vec3 sun=directionalLights[0].direction*mat3(viewMatrix);
    float sparkle=clamp(dot(reflectedRay,sun),0.,1.);
    vec3 glint=key*(.046*pow(sparkle,82.)+1.1*pow(sparkle,1200.));
    // Keep local lamps, the author's colour and a little broad sky fill.
    vec3 body=totalDiffuse*(.66+.44*swell.w)+.24*totalSpecular;
    if(hasBed){
      vec2 screenUV=gl_FragCoord.xy/waterPixels;
      float gap=distanceAt(underDepth,screenUV)-vViewPosition.z;
      if(gap>0. && gap<7.){
        // Project the refracted ray onto the first visible layer. Reject
        // foreground silhouettes rather than pulling them into the water.
        vec3 ray=refract(-eye,waterNormal,.75);
        float depth=gap*max(.0,eye.y)*length(vViewPosition)/vViewPosition.z;
        float path=depth/max(.25,-ray.y);
        vec4 sampleClip=waterProjection*vec4(-vViewPosition+mat3(viewMatrix)*ray*path,1.);
        vec2 bedUV=.5+.5*sampleClip.xy/max(.001,sampleClip.w);
        float below=distanceAt(underDepth,bedUV)-vViewPosition.z;
        float valid=interior(bedUV)*smoothstep(.005,.095,below)*(1.-smoothstep(.4,1.8,abs(below-gap)));
        vec3 bed=mix(texture2D(underColor,screenUV).rgb,texture2D(underColor,bedUV).rgb,valid);
        // Curvature of the same waves concentrates light on the bed.
        vec2 receiver=wPosition.xz+ray.xz*path;
        vec2 entry=receiver+sun.xz*depth*.88;
        float focus=waves(entry,tick).z;
        float bands=smoothstep(.04,.35,focus)*smoothstep(.01,.28,depth);
        bed*=1.+key*bands*.38;
        vec3 through=exp(-vec3(1.52,.75,.54)*path);
        body=mix(body,bed,through*.81*(1.-smoothstep(3.,7.,gap)));
      }
    }
    float weight=.082+.88*fresnel;
    vec3 water=mix(body,mirror,weight)+glint+totalEmissiveRadiance;
    outgoingLight=mix(outgoingLight,water,topFace);
  }
  #include <opaque_fragment>
`;function Lt(e,t,a,s,r){let i=Io(),c=new ve.WebGLRenderTarget(1,1,{type:s,depthTexture:new ve.DepthTexture(1,1)});t.depthTexture=new ve.DepthTexture(1,1);let n={impacts:a,waveField:{value:i},mirrorDepth:{value:t.depthTexture},underColor:{value:c.texture},underDepth:{value:c.depthTexture},waterPixels:{value:new ve.Vector2},hasBed:{value:!1},waterProjection:{value:new ve.Matrix4},waterInverse:{value:new ve.Matrix4}},f=!0;return e.onBeforeRender=(o,l,p)=>{let d=o.getRenderTarget();if(n.waterProjection.value.copy(p.projectionMatrix),n.waterInverse.value.copy(p.projectionMatrixInverse),n.hasBed.value=!1,p.position.y<=r||e.transparent||!d?.depthTexture||d===t||d.samples)return;let{width:x,height:m}=d;if(!f&&c.width===x&&c.height===m){n.hasBed.value=!0;return}c.setSize(x,m),n.waterPixels.value.set(x,m);try{o.initRenderTarget(c),o.copyTextureToTexture(d.texture,c.texture),o.copyTextureToTexture(d.depthTexture,c.depthTexture),f=!1,n.hasBed.value=!0}finally{o.setRenderTarget(d)}},{invalidate(){f=!0},compile(o){Object.assign(o.uniforms,n),o.fragmentShader=qo+o.fragmentShader.replace("#include <shadowmap_pars_fragment>",`#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>`).replace("#include <opaque_fragment>",Eo)},normals:Oo,dispose(){c.dispose(),i.dispose()}}}function Wo(e,t,a){let s=new ce.Box3,r=new ce.Vector3,i=new ce.Matrix4,c;for(let n of e.children){if(!n.isInstancedMesh)continue;let f=t.slots?.[n.geometry.userData.name];if(!(f?f.length===1&&t.surfaces?.[f[0]]?.kind==="water":n.userData.surfaceKind==="water"))continue;let l=n.geometry;l.boundingBox||l.computeBoundingBox();let p,d=0;for(let x=0;x<n.count;x++){n.getMatrixAt(x,i),s.copy(l.boundingBox).applyMatrix4(i),s.getSize(r);let m=a?i.elements[13]:s.max.y;if(r.y>Math.min(r.x,r.z)*.15||Math.abs(m-(p??m))>.01){d=0;break}p=m,d+=r.x*r.z}d>(c?.area??0)&&(c={water:n,level:p,area:d})}return c}function Uo(e,t,a,s,r){e.customProgramCacheKey=()=>t.customProgramCacheKey()+"/reflection",e.onBeforeCompile=(i,c)=>{t.onBeforeCompile(i,c,r?.normals),i.uniforms.lake={value:a.texture},i.uniforms.reflected={value:s},i.fragmentShader=`uniform sampler2D lake;
uniform mat4 reflected;
`+i.fragmentShader,r?.compile(i)}}function No(e,t,a,s,r,i){let c=r.slice(4).filter(([o])=>Math.abs(o)>6).sort((o,l)=>o[2]-l[2]),n=[...r.slice(0,4),...c.slice(0,2)],f=Array.from({length:6},(o,l)=>new ce.Vector3().fromArray(n[l]??[0,0,0]));return new ce.ShaderMaterial({side:ce.DoubleSide,uniforms:{mirror:{value:e},reflected:{value:t},time:a,impacts:i,glintDir:{value:new ce.Vector3(.45,.57,-1).normalize()},glintColor:{value:new ce.Color(.33,.27,.17)},lamps:{value:f},lampCount:{value:n.length}},vertexShader:`
    uniform mat4 reflected;
    varying vec4 lookup;
    varying vec3 p;
    void main(){
      vec4 world=instanceMatrix*vec4(position,1.);
      p=world.xyz;
      lookup=reflected*world;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,fragmentShader:s+ct+`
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
      vec2 disturbance=rippleRings(q,time);
      dx+=disturbance.x;
      dz+=disturbance.y;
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
    }`})}function Bt(e,t,a,s,r,i=null,c=!1){let n=Wo(e,t,r);if(!n)return null;let{water:f,level:o}=n,l=new ce.WebGLRenderTarget(1,1,{type:s}),p=i?new ce.OrthographicCamera:new ce.PerspectiveCamera,d=new ce.Matrix4,x={value:0},m=f.material,h=Array.isArray(m)?m[0]:m,w=i||c&&!r?null:Ft(f,x),u=f.renderOrder,C,b;i?C=i(h,l.texture,d,a,t):r?C=No(l.texture,d,x,a,t.lights??[],w.impacts):(C=h.clone(),c||(b=Lt(C,l,w.impacts,s,o),C.transparent||(f.renderOrder=11)),Uo(C,h,l,d,b));let P=f.castShadow;f.castShadow=!1,f.material=Array.isArray(m)?[C]:C;let y=new ce.Matrix4().multiplyScalar(0),z=[new ce.Plane(new ce.Vector3(0,1,0),-o)],A=!!(t.animation?.length||t.characters?.length);return{disturb:w?.disturb,invalidate(M,g,T=1){if(y.elements.fill(0),r&&!i){let D=C.uniforms;M?(D.glintDir.value.copy(M),D.glintColor.value.copy(g).multiplyScalar(.33*T)):(D.glintDir.value.set(.45,.57,-1).normalize(),D.glintColor.value.setRGB(.33,.27,.17).multiplyScalar(T))}},update(M,g,T,D){x.value=D,g.updateMatrixWorld();let B=i?Math.min(1024,M.domElement.width):Math.min(1152,Math.max(384,Math.floor(M.domElement.width*.62))),R=i?B:Math.min(1024,Math.max(216,Math.floor(B/g.aspect)));if(p.copy(g),p.position.y=2*o-g.position.y,i){let{x:H,y:q,z:S,w:Y}=g.quaternion;p.quaternion.set(-H,q,-S,Y)}else p.rotation.set(-g.rotation.x,g.rotation.y,0,"YXZ");if(p.updateMatrixWorld(),d.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),!A&&y.equals(d)&&l.width===B&&l.height===R)return;b?.invalidate(),l.setSize(B,R);let F=M.getRenderTarget(),v=M.clippingPlanes,I=f.visible;f.visible=!1;try{(i||!r)&&(M.clippingPlanes=z),M.setRenderTarget(l),M.render(T,p),y.copy(d)}finally{f.visible=I,M.clippingPlanes=v,M.setRenderTarget(F)}},dispose(){b?.dispose(),l.dispose(),C.dispose(),f.renderOrder=u,f.material=m,f.castShadow=P}}}import*as Rt from"three";var Ne={version:1,projection:"orthographic",camera:"mini",time:0,background:"transparent",reflections:{preset:"cinematic",plane:"largest-horizontal-water",maxLights:8},size:1024,format:"image/webp",quality:.97,reviewWidths:[260,156,54]};var nn=Ne.reflections.maxLights;import*as he from"three";var It=`
  vec2 neighbour(vec2 offset){
    return clamp(gl_FragCoord.xy+round(offset),vec2(.5),size-.5)/size;
  }
  vec3 tangentAt(vec3 p,vec2 axis){
    vec3 a=p-pointAt(neighbour(-axis));
    vec3 b=pointAt(neighbour(axis))-p;
    // Prefer the side on the same surface at a railing or silhouette.
    return abs(a.z)<abs(b.z)?a:b;
  }
  // Use the four nearest bloom taps for thin, high-contrast edges too.
  // Limit the correction in linear light so one hot pixel cannot wash
  // out the silhouette next to it. Keep ordinary texture detail intact.
  vec3 softenEdges(vec3 source,out vec3 bloom){
    vec3 average=vec3(0.);
    bloom=vec3(0.);
    vec2 axis=vec2(1.,0.);
    for(int k=0;k<4;k++){
      vec3 sampleColor=texture2D(hdr,neighbour(axis)).rgb;
      bloom+=clamp(sampleColor-.59,0.,4.);
      average+=min(sampleColor,source*2.+.56);
      axis=vec2(-axis.y,axis.x);
    }
    average*=.25;
    vec3 luma=vec3(.213,.715,.072);
    float contrast=abs(dot(luma,average-source))/(dot(luma,source+average)+.055);
    return mix(source,average,.47*smoothstep(.085,.46,contrast));
  }
  vec3 localLight(vec3 source,vec3 p){
    float z=-p.z;
    if(contactGain<=0. || z>=145.)return source;
    vec3 dx=tangentAt(p,vec2(1.,0.)),dy=tangentAt(p,vec2(0.,1.));
    vec3 plane=cross(dx,dy);
    vec3 n=plane/max(length(plane),1.e-10);
    float pixelsPerMetre=proj[1][1]*size.y*.5/max(.001,z);
    float radius=clamp(pixelsPerMetre*1.22,5.,max(5.,.074*size.y));
    // A fixed, interleaved pattern spreads directions across neighbouring
    // pixels without temporal noise or a history buffer.
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    float angle=.785398*jitter;
    vec2 dir=vec2(cos(angle),sin(angle));
    float blocked=0.;
    vec3 reflected=vec3(0.);
    for(int i=0;i<8;i++){
      // A single continuous wall blocks each direction only once. Keep
      // the colour at the highest local horizon in that direction.
      vec2 uv=st;
      float horizon=0.;
      for(int j=0;j<3;j++){
        float spread=fract(jitter+float(i)*.381966);
        float r=j==0?1.55:j==1?2.2+radius*(.09+.24*spread):radius*(.48+.52*spread);
        vec2 at=neighbour(dir*r);
        vec3 delta=pointAt(at)-p;
        float span=length(delta);
        float elevation=dot(delta,n)/max(.00001,span);
        float weight=max(0.,elevation-.085)*(1.-smoothstep(.085,1.53,span));
        if(weight>horizon){horizon=weight;uv=at;}
      }
      blocked+=horizon;
      vec3 incoming=texture2D(hdr,uv).rgb;
      reflected+=horizon*incoming/(.48+incoming);
      dir=mat2(.707107,.707107,-.707107,.707107)*dir;
    }
    // Limit the bounce by both the receiver and the light it sees. Let
    // illuminated signs and hot specular highlights retain their energy.
    float strength=contactGain*(1.-smoothstep(55.,145.,z))*.125;
    float shade=min(.72,1.-exp(-2.75*strength*blocked));
    vec3 diffuse=source/(1.+source*.48);
    vec3 bounce=min(2.5*diffuse,sqrt(diffuse)*.87)*reflected*min(strength,.18);
    return source-diffuse*shade+bounce;
  }
`;function Xe(e,t,a,s,r,i=!1){let c=new he.WebGLRenderTarget(1,1,{type:a,depthTexture:new he.DepthTexture(1,1)}),n=new he.Vector2,f=new he.Scene,o=new he.OrthographicCamera(-1,1,1,-1,.01,2),l=new he.ShaderMaterial({depthTest:!1,depthWrite:!1,defines:{...i?{LOCAL_LIGHT:1}:{},...s?{PLAYHOUSE:1}:{},...r?.[1]?{FOCUS:1}:{}},uniforms:{hdr:{value:c.texture},depth:{value:c.depthTexture},size:{value:n},focalPlane:{value:new he.Vector2(...r??[1,0])},bloomGain:{value:1},contactGain:{value:1},originalBeam:{value:1},shafts:{value:0},sunDir:{value:new he.Vector3},sunTint:{value:new he.Color},proj:{value:e.projectionMatrix},inv:{value:e.projectionMatrixInverse},basis:{value:e.matrixWorld}},vertexShader:`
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
      ${i?It:""}
      void main(){
        vec3 pos=pointAt(st);
        float dist=length(pos);
        vec3 col=texture2D(hdr,st).rgb;
        vec3 bloom=vec3(0.);
        #ifdef LOCAL_LIGHT
        col=softenEdges(col,bloom);
        #else
        float ao=0.;
        vec3 crossN=cross(dFdx(pos),dFdy(pos));
        vec3 n=crossN/max(1e-9,length(crossN));
        #endif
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
        // With local lighting the first four samples are already in bloom.
        for(int i=${i?5:1};i<=16;i++){
          float t=float(i)/16.;
          d=mat2(-.7374,-.6755,.6755,-.7374)*d;
          vec2 off=d/size;
          #ifndef LOCAL_LIGHT
          vec3 v=pointAt(st+off*(1.65+t*t*clamp(250./dist,7.,42.)))-pos;
          float len=length(v)+.0001;
          ao+=max(0.,dot(n,v)/len-.104)*(1.-smoothstep(.012,.65,len));
          #endif
          vec3 bright=texture2D(hdr,st+off*(1.+t*t*size.y*.041)).rgb;
          bloom+=clamp(bright-.59,0.,4.);
        }
        #ifdef LOCAL_LIGHT
        col=localLight(col,pos);
        #else
        if(dist<60.) col*=max(.33,1.-ao*.119*contactGain);
        #endif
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
    `}),p=new he.Mesh(new he.PlaneGeometry(2,2),l);return p.frustumCulled=!1,f.add(p),{uniforms:l.uniforms,begin(d){d.getDrawingBufferSize(n),c.setSize(n.x,n.y),d.setRenderTarget(c)},finish(d){d.setRenderTarget(null),d.render(f,o)},dispose(){p.geometry.dispose(),l.dispose(),c.dispose()}}}var Ue=`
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
`;function Ho(){return new K.ShaderMaterial({side:K.BackSide,depthWrite:!1,vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:Ue+`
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
    }`})}function Go(e){let t=new Float32Array(131072);for(let s=0,r=0;s<128;s++)for(let i=0;i<256;i++){let c=(i/256-.5)*2*Math.PI,n=(s/128-.5)*Math.PI,f=Math.sin(n),o=Math.sin(c)*Math.cos(n),l=Math.cos(c)*Math.cos(n),p=Math.max(0,l*.16+f*.24+o*.957),d=73*p**121+1.5*p**9+8*Math.max(0,l*.829+f*.43-o*.35)**52,x=e?f>.34+.06*Math.sin(15*c)?1.75+1.3*f:.16+.19*Math.sin(6*c)**2+.09*Math.sin(26*c+2*f):f>0?1.2+1.25*f:.34;t[r++]=x+d,t[r++]=x*(f>.4?1.03:.72)+d*.78,t[r++]=x*(f>.4?1.15:.46)+d*.45,t[r++]=1}let a=new K.DataTexture(t,256,128,K.RGBAFormat,K.FloatType);return a.mapping=K.EquirectangularReflectionMapping,a.needsUpdate=!0,a}function Yo(e,t){e.userData.clipBelow=-.82;let s=e.onBeforeCompile,r=e.customProgramCacheKey(),i=t==="marble",c=t==="vermilion",n=["oak","cedar","drift","walnut"].includes(t),f=t==="stucco",o=t==="velvet",l=t==="gilt"||t==="gold",p=l?"gilt":f?"lime":o?"flag":n?"lumber":i?"marble":c?"paint":"grain";e.customProgramCacheKey=()=>r+"/sun/"+p,e.onBeforeCompile=(d,x)=>{s(d,x),d.vertexShader=`varying vec3 here;
`+d.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      here=(instanceMatrix*vec4(position,1.)).xyz;`),d.fragmentShader=`varying vec3 here;
`+Ue+d.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        if(here.y<${-.82})discard;
        ${n?`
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
        `:o?`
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
        #include <opaque_fragment>`)}}function Xo(e,t){let a=new Set;for(let[o,l]of Object.entries(t.slots??{}))l.some(p=>t.surfaces?.[p]?.kind==="glass")&&l.some(p=>{let d=t.materials[p];return Array.isArray(d)&&d[1]>1})&&a.add(o);if(!a.size)return;let s=document.createElement("canvas");s.width=s.height=128;let r=s.getContext("2d"),i=r.createRadialGradient(64,64,0,64,64,64);for(let[o,l]of[[0,1],[.09,.38],[.22,.1],[.45,.035],[1,0]])i.addColorStop(o,"rgba(255,255,255,"+l+")");r.fillStyle=i,r.fillRect(0,0,128,128);let c=new K.CanvasTexture(s),n=new K.SpriteMaterial({map:c,color:new K.Color(2.48,.68,.042),blending:K.AdditiveBlending,depthWrite:!1,fog:!1}),f=0;for(let o of e.children){if(!o.isInstancedMesh||!a.has(o.geometry.userData.name))continue;o.castShadow=!1;let l=o.instanceMatrix.array;for(let p=0;p<o.count&&f<160;p++,f++){let d=p*16,x=Math.hypot(l[d],l[d+1],l[d+2]),m=new K.Sprite(n);m.position.fromArray(l,d+12),m.position.y-=.059*x,m.scale.setScalar(1.28*x),e.add(m)}}return c}function ft(e,t,a,s,r=!1){let[i,c]=e.children.filter(o=>o.isDirectionalLight);s?(i.position.set(32,32,20),i.target.position.set(-1,1,6)):i.position.x=2*i.target.position.x-i.position.x,i.color.set(s?16768942:a.sun??16768942),i.intensity=s?6.05:3.4,c.position.set(-.3,.61,1),c.color.set(16772570),c.intensity=.47;let n=e.children.find(o=>o.isHemisphereLight);n.color.set(s?13032703:a.sky??13032703),n.groundColor.set(15246195),n.intensity=s?.44:a.ambient??.72,t.shadowMap.type=K.PCFShadowMap,i.shadow.mapSize.setScalar(Math.min(s?3072:2048,t.capabilities.maxTextureSize)),i.shadow.normalBias=.012,i.shadow.bias=-9e-5,i.shadow.radius=2,e.fog=new K.FogExp2(13545866,s?.0054:a.haze??e.fog?.density??.0036);let f=t.extensions.has("EXT_color_buffer_float");return f&&!r&&(e.environment=Go(s)),e.environmentIntensity=.275,t.toneMapping=K.ACESFilmicToneMapping,t.toneMappingExposure=s?1.03:a.exposure??1,f?K.HalfFloatType:K.UnsignedByteType}function Je(e,t,a){if(e.updateProjectionMatrix(),!a)return;let[s,,r,i]=t,c=Math.hypot(e.position.x-s,e.position.z-r),n=e.rotation.y-i,f=Math.abs(Math.atan2(Math.sin(n),Math.cos(n))),o=K.MathUtils.clamp((4-c)*.3,0,1)*Math.max(0,1-f*1.8);e.projectionMatrix.elements[8]=-a*o,e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}var qt=new WeakSet;function Ot(e,t,a){if(qt.has(e))return e;let{s,c:r,r:i,update:c,dispose:n}=e,f=t.style?.treatment==="playhouse",o=ft(s,i,t.environment??{},f,e.generalCinematic),l=new Set;for(let u of s.children){if(u.userData.sky&&(u.isPoints&&(u.visible=!1),u.isMesh&&(u.material.dispose(),u.material=Ho())),!f||!u.isInstancedMesh)continue;let C=t.slots?.[u.geometry.userData.name],b=Array.isArray(u.material)?u.material:[u.material];for(let[P,y]of b.entries())l.has(y)||(l.add(y),Yo(y,C?.[P]))}let p=Bt(s,t,Ue,o,f,null,!!a);p?.disturb&&(e.disturb=p.disturb);let d=(a?.lens??Xe)(r,Ue,o,f,t.style.focus,e.generalCinematic),x=f?Xo(s,t):null,m=new K.MeshBasicMaterial({color:1121314,side:K.DoubleSide,fog:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:1.2,polygonOffsetUnits:2}),h=new K.MeshBasicMaterial({color:16766871,side:K.DoubleSide,wireframe:!0,fog:!1,toneMapped:!1,transparent:!0,opacity:.47,depthWrite:!1});e.film=d,e.invalidateReflection=p?.invalidate;function w(){let u=s.children.filter(b=>b.visible&&(b.isSprite||b.userData.sky)),C=i.autoClear;try{for(let b of u)b.visible=!1;s.overrideMaterial=m,i.render(s,r),e.primary={draws:i.info.render.calls,triangles:i.info.render.triangles},i.autoClear=!1,s.overrideMaterial=h,i.render(s,r)}finally{for(let b of u)b.visible=!0;i.autoClear=C,s.overrideMaterial=null}}return e.draw=(u=0,C=!1,b)=>{if(e.pickOverride=C?m:null,Je(r,t.spawn,t.style?.framing?.[1]),c(u,b),C)return w();(!a||a.reflected(r))&&p?.update(i,r,s,u),d.begin(i),i.render(s,r),e.primary={draws:i.info.render.calls,triangles:i.info.render.triangles},d.finish(i)},e.dispose=()=>{m.dispose(),h.dispose(),x?.dispose(),d.dispose(),p?.dispose(),s.environment?.dispose(),n()},qt.add(e),e}import*as Fe from"three";async function Et(e){let t=[],a=e.style?.preset??"classic",s=a==="classic"||a==="cinematic";if(s&&e.fixtures.some(r=>r.type==="area")){let{RectAreaLightUniformsLib:r}=await import("three/addons/lights/RectAreaLightUniformsLib.js");Fe.UniformsLib.LTC_HALF_1||r.init()}for(let r of e.fixtures){let{type:i,color:c,intensity:n,position:f,target:o,width:l,height:p}=r;if(i==="area"&&s){let d=new Fe.RectAreaLight(c,n,l,p);d.position.fromArray(f),f[0]===o[0]&&f[2]===o[2]&&d.up.set(0,0,-1),d.lookAt(...o),t.push(d)}else{let d=i==="spot"?new Fe.SpotLight(c,n,r.distance,Fe.MathUtils.degToRad(r.angle),r.penumbra):new Fe.SpotLight(c,Math.min(1e4,n*l*p),0,Math.PI*.48,1);d.position.fromArray(f),d.target.position.fromArray(o),t.push(d,d.target)}}return t}import*as le from"three";import*as ke from"three";var Ko=`
 varying vec3 ray;
 void main(){
   ray=position;
   vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
   gl_Position=clip.xyww;
 }
`,$o=`
 varying vec3 ray;
 uniform vec3 sunDirection,sunColor,zenith,horizon;
 uniform float clouds,stars,sunPower,moon,haze;
 uniform bool cumulus;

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
   if(cumulus)p*=1.48;
   float footprint=length(fwidth(p));
   mat2 turn=mat2(1.68,1.23,-1.23,1.68);
   if(cumulus){
     // Independent eddies in X and Z keep large banks rounded.
     p+=.43*vec2(noiseAt(.76*p),noiseAt(.76*p+9.3));
   }else p+=.84*noiseAt(.76*p);
   float base=noiseAt(p);
   float density=.5*base+.25*noiseAt(turn*p);
   vec2 q=turn*(turn*p);
   float middle=noiseAt(q);
   density+=.125*middle;
   density+=.125*mix(.68*noiseAt(turn*q)+.32*noiseAt(turn*(turn*q)),
                     .5,smoothstep(.025,.1,footprint));
   float slope=base-noiseAt(p+sunDirection.xz*.34);
   if(cumulus){
     // Resolve the lit rims at two smaller scales. Suppress detail that
     // falls below a pixel, including on the coarser reflection probe.
     vec2 fine=turn*(turn*(turn*q));
     float fringe=noiseAt(fine)-.5;
     float detail=1.-smoothstep(.004,.026,footprint);
     density+=.085*fringe*detail+.044*(noiseAt(turn*fine)-.5)*detail*detail;
     vec2 reach=turn*(turn*(sunDirection.xz*.11));
     slope=.68*slope+.32*(middle-noiseAt(q+reach))+.18*fringe*detail;
   }
   float cutoff=.79-.61*clouds;
   float cover=smoothstep(cutoff-.08,cutoff+.08,density);
   cover*=smoothstep(.01,.18,dir.y)*smoothstep(0.,.09,clouds);
   // The down-sun slope controls self-shadowing within the cloud bank.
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
`;function Wt(){let e=new ke.ShaderMaterial({side:ke.BackSide,depthWrite:!1,vertexShader:Ko,fragmentShader:$o,uniforms:{sunDirection:{value:new ke.Vector3(.6,.5,-.7).normalize()},sunColor:{value:new ke.Color(16773325)},zenith:{value:new ke.Color(4624090)},horizon:{value:new ke.Color(16771012)},cumulus:{value:!1},clouds:{value:.35},stars:{value:0},sunPower:{value:1},moon:{value:0},haze:{value:.2}}}),t=new ke.Mesh(new ke.BoxGeometry(2,2,2),e);return t.userData.sky=!0,t.renderOrder=10,t.frustumCulled=!1,t}var Zo={day:{label:"Daylight",icon:"sun",azimuth:44,elevation:49,key:114,fill:108,shadow:92,tint:"#fff0cd",zenith:"#3984cf",horizon:"#ffebce",clouds:36,haze:15,stars:0,rays:28},golden:{label:"Golden",icon:"sunset",azimuth:333,elevation:16,key:132,fill:73,shadow:100,tint:"#ffb360",zenith:"#596598",horizon:"#ff9b54",clouds:39,haze:29,stars:0,rays:70},dusk:{label:"Dusk",icon:"sunrise",azimuth:24,elevation:6,key:50,fill:55,shadow:84,tint:"#ff919e",zenith:"#242656",horizon:"#de7082",clouds:29,haze:19,stars:55,rays:26},night:{label:"Night",icon:"moonStar",azimuth:336,elevation:27,key:37,fill:46,shadow:95,tint:"#b3dbff",zenith:"#0a1030",horizon:"#385078",clouds:17,haze:11,stars:100,rays:15},cloud:{label:"Cloudy",icon:"cloud",azimuth:65,elevation:36,key:29,fill:152,shadow:46,tint:"#dae6ff",zenith:"#5c7699",horizon:"#c2d0db",clouds:87,haze:44,stars:0,rays:0}};var dt=e=>"#"+e.getHexString(),Ut=le.MathUtils.degToRad,Nt=le.MathUtils.radToDeg,Qo=(e,t)=>new le.Vector3().setFromSphericalCoords(1,Ut(90-t),Ut(180-e));function Vt(e,t,a=!1){let{s,r,c:i,generalCinematic:c}=e,[n,f]=s.children.filter(Q=>Q.isDirectionalLight),o=s.children.find(Q=>Q.isHemisphereLight),l=s.children.filter(Q=>Q.userData.sky&&Q.visible),p=l.find(Q=>Q.isMesh)?.material.uniforms?.skyExposure,d=n.position.clone(),x=d.clone().sub(n.target.position),m=x.clone().normalize(),{background:h,fog:w,environment:u,environmentIntensity:C}=s,{toneMapping:b,toneMappingExposure:P}=r,y={sun:n.color.clone(),key:n.intensity,sky:o.color.clone(),ground:o.groundColor.clone(),fill:o.intensity,rim:f.color.clone(),edge:f.intensity,shadow:n.shadow.intensity,radius:n.shadow.radius},z=!!i.isOrthographicCamera,A=!!e.ink,M=t.mini[3],g=!!e.film||z&&t.style?.preset==="cinematic",D=(t.style?.preset??"classic")==="classic"&&(a||t.lighting&&Object.keys(t.surfaces??{}).length>0)&&r.extensions.has("EXT_color_buffer_float"),B=u||D||c&&r.extensions.has("EXT_color_buffer_float"),R=!g&&!A&&!h,F={azimuth:Math.round((Nt(Math.atan2(m.x,-m.z))+360)%360),elevation:Math.round(Nt(Math.asin(m.y))),key:100,fill:100,shadow:100,softness:100,tint:dt(y.sun),zenith:h?dt(h):R?"#0a1641":"#428cd9",horizon:h?dt(h):R?"#764257":"#ffeacc",clouds:h||R?0:35,stars:R?72:0,haze:Math.min(100,Math.round((w?.density??0)*M*50)),ev:0,bloom:g||A?100:0,contact:g?100:0,rays:0},v=t.style?.treatment==="playhouse",I=t.lighting??{preset:"world"};function H(Q){let{preset:ne,...ee}=Q;return ne==="world"?{...I,...ee}:{...Q}}function q(Q){let{preset:ne,...ee}=H({preset:Q});if(ne==="world")return{...F,...ee};let me={...F,bloom:100,contact:100,...Zo[ne]};return v&&ne==="night"&&Object.assign(me,{azimuth:113,elevation:45,fill:68,haze:22,ev:.4}),{...me,...ee}}let S=new le.FogExp2,Y,L,_,E,W,X=!1,ie,fe=e.draw;function ye(){if(!B||!W||W===E)return;let Q=new le.Scene,ne=Y.clone();ne.visible=!0,Q.add(ne);let ee=new le.PMREMGenerator(r);try{_?.dispose(),_=ee.fromScene(Q),E=W,s.environment=_.texture,e.invalidateReflection?.(Y.material.uniforms.sunDirection.value,n.color,n.intensity/y.key)}finally{ee.dispose()}}function ge(){X=!0}function be(){s.environment=u,_?.dispose(),L?.dispose()}function pe(Q,ne,ee){if(X&&!ne&&(X=!1,ye()),!L)return fe(Q,ne,ee);L.begin(r),fe(Q,ne,ee),e.primary={draws:r.info.render.calls,triangles:r.info.render.triangles},L.finish(r)}function xe(Q,ne=!1){let{preset:ee}=H(Q),me=ee!=="world",U={...q(Q.preset),...Q},Pe=ee==="night"||!me&&R,Ae=me||U.azimuth!==F.azimuth||U.elevation!==F.elevation,Se=Ae||["clouds","stars","zenith","horizon"].some(V=>U[V]!==F[V]),Te=Ae?Qo(U.azimuth,U.elevation):m,qe=Ae?n.target.position.clone().addScaledVector(Te,x.length()):d;n.position.equals(qe)||(n.position.copy(qe),r.shadowMap.needsUpdate=!0);let Oe=new le.Color(U.zenith),Ee=new le.Color(U.horizon),de=Oe.clone().lerp(Ee,.36),k=U.key/100,G=U.fill/100;n.color.copy(y.sun),(me||U.tint!==F.tint)&&n.color.set(U.tint),n.intensity=y.key*k,n.shadow.intensity=y.shadow*U.shadow/100,n.shadow.radius=y.radius*(U.softness/100),o.color.copy(y.sky),o.groundColor.copy(y.ground),f.color.copy(y.rim),Se&&(o.color.lerp(de,.73),o.groundColor.lerp(Ee,.77),f.color.lerp(de,.72)),o.intensity=y.fill*G,f.intensity=y.edge*G;let N=c||Se,J=N||D&&a;s.environmentIntensity=(D?.275:C)*G*(J?Pe?4:1.65:1),s.environment=J&&_?_.texture:u,s.background=N?null:h;for(let V of l)V.visible=!N;if(W=null,J){Y||(Y=Wt(),s.add(Y));let V=Y.material.uniforms;V.sunDirection.value.copy(Te),V.sunColor.value.copy(n.color),V.zenith.value.copy(Oe),V.horizon.value.copy(Ee),V.sunPower.value=Math.min(2,k*(Pe?2.3:1)),V.clouds.value=U.clouds/100,V.stars.value=U.stars/100,V.haze.value=U.haze/100,V.moon.value=+Pe,V.cumulus.value=!!c&&!me,W=[Te.x,Te.y,Te.z,U.key,U.tint,U.zenith,U.horizon,U.clouds,U.haze,U.stars,Pe,V.cumulus.value].join(","),X=!ne}Y&&(Y.visible=N&&!z),S.color.copy(N?Ee:w?.color??Ee),S.density=me||U.haze!==F.haze?U.haze*.02/M:w?.density??0;let ae=N||U.haze!==F.haze?S:w,re=2**U.ev;if(A){let V=e.ink;V.exposure.value=re,V.bloomGain.value=U.bloom/100,V.haze.value=ae?.density??0,V.horizon.value.copy(S.color),V.sunDir.value.copy(Te),V.sunTint.value.copy(n.color).multiplyScalar(k),V.fillTint.value.setRGB(1,1,1),Se&&V.fillTint.value.lerp(de,.38),V.fillTint.value.multiplyScalar(.58+.42*G),V.relight.value=Se||U.key!==100||U.tint!==F.tint}else{s.fog=z?null:ae;let V=!z&&(U.bloom||U.contact||U.rays);p&&(p.value=V?1:re),!g&&V&&!L&&(L=Xe(i,Ue,r.extensions.has("EXT_color_buffer_float")?le.HalfFloatType:le.UnsignedByteType,!1)),!V&&L&&(L.dispose(),L=null,delete e.primary),r.toneMapping=me&&!g?le.ACESFilmicToneMapping:U.ev&&b===le.NoToneMapping?le.LinearToneMapping:b,r.toneMappingExposure=P*re;let ze=e.film??L;if(ze){let se=ze.uniforms;se.bloomGain.value=U.bloom/100,se.contactGain.value=U.contact/100,se.shafts.value=U.rays/100,se.sunDir.value.copy(Te),se.sunTint.value.copy(n.color).multiplyScalar(k),se.originalBeam.value=Se?0:k}}let Z=[N?W:"world",U.tint,U.key,U.fill,U.haze,U.shadow,U.softness].join("/");ie!==Z&&(e.invalidateReflection?.(N?Te:null,n.color,k),ie=Z)}return(c||t.lighting||D)&&xe({preset:"world"}),{settings:H,defaults:q,apply:xe,render:pe,anime:A,softShadows:r.shadowMap.type===le.PCFShadowMap,commit:ge,dispose:be}}import*as De from"three";function Ht(e,t){let{s:a,c:s,r,update:i}=e,c=new De.ShaderMaterial({side:De.DoubleSide,vertexShader:`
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
   }`});c.defaultAttributeValues.normal=[0,0,1];let n=new De.Color(9474192),f=Xe(s,Ue,De.UnsignedByteType,!1);f.uniforms.bloomGain.value=0,f.uniforms.contactGain.value=1.45;function o(l,p){i(l,p),t.style?.framing&&Je(s,t.spawn,t.style.framing[1]);let d=a.children.filter(u=>u.visible&&(u.userData.sky||u.isSprite)),{overrideMaterial:x,background:m}=a,{toneMapping:h}=r,w=r.getRenderTarget();try{for(let u of d)u.visible=!1;a.background=n,a.overrideMaterial=c,r.toneMapping=De.NoToneMapping,f.begin(r),r.render(a,s),e.primary={draws:r.info.render.calls,triangles:r.info.render.triangles},e.pickOverride=c,f.finish(r)}finally{r.setRenderTarget(w),r.toneMapping=h,a.background=m,a.overrideMaterial=x;for(let u of d)u.visible=!0}}return{draw:o,dispose(){c.dispose(),f.dispose()}}}var Gt={original:{label:"Original",colors:[]},arcade:{label:"Arcade",colors:["#100b24","#302264","#4046bd","#dc285e","#ce41c7","#f46a36","#9a8ff8","#00ce91","#20dcf8","#ffd335","#caff78","#fff6ef"]},"renaissance-gold":{label:"Renaissance gold",colors:["#110d0c","#291b17","#48251e","#113e3b","#8e2b21","#835135","#428471","#b57748","#d39537","#ecb96b","#f8d99c","#fff4dc"]},watercolour:{label:"Watercolour",colors:["#202c43","#45466c","#76587a","#a76670","#548baf","#82a892","#dfa09a","#96c6d8","#f7c78a","#b7dfce","#fde4b5","#fff8e8"]},monochrome:{label:"Monochrome",colors:["#101010","#262626","#3c3c3c","#525252","#686868","#7e7e7e","#949494","#a9a9a9","#bebebe","#d3d3d3","#e8e8e8","#fdfdfd"]}};var Yt=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),et=e=>"#"+e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join(""),ut=(e,t,a)=>e.map((s,r)=>s+(t[r]-s)*a),Xt=([e,t,a])=>.24*e+.68*t+.08*a;function pt(e){let t=Gt[e].colors.map(Yt);return t.length?a=>{let s=Yt(a),r=Xt(s);if(e==="monochrome")return et(t[Math.min(11,Math.round(r/22))]);if(e==="arcade"){let[n,f,o]=s;if(f-n>30&&o-n>24)return et(t[f>o+32?7:8]);if(n-f>55&&f<75)return et(ut(t[1],t[3],Math.min(1,r/96)));if(r<142&&n>o+15)return et(ut(t[1],t[5],Math.floor(r/24)/7))}let i,c=1/0;for(let n of t){let f=n.reduce((o,l,p)=>o+(s[p]-l)**2,0)+2*(r-Xt(n))**2;f<c&&(i=n,c=f)}return et(ut(s,i,{"renaissance-gold":.17,arcade:1,watercolour:.82}[e]))}:a=>a}function Kt(e){if(!e.style)return e;let{preset:t,palette:a}=e.style,s=pt(a),r=Object.fromEntries(Object.entries(e.materials).map(([o,l])=>[o,typeof l=="string"?s(l):[s(l[0]),...l.slice(1)]])),i=e.lights.map(([o,l,p,d,...x])=>[o,l,p,s(d),...x]),c=["retro-90s","storybook","minimal"].includes(t),n=t==="retro-90s"?Object.fromEntries(Object.entries(e.surfaces??{}).filter(([,o])=>o.kind==="water")):{},f={...e,materials:r,lights:i,...c?{surfaces:n}:{}};return e.fixtures&&(f.fixtures=e.fixtures.map(o=>({...o,color:s(o.color)}))),!c&&e.surfaces&&a!=="original"&&(f.surfaces=Object.fromEntries(Object.entries(e.surfaces).map(([o,l])=>[o,l.layer?{...l,layer:{...l.layer,color:s(l.layer.color)}}:l]))),f}import*as je from"three";import{DataTexture as xt,RedFormat as Jo,RepeatWrapping as ea,LinearFilter as ta,LinearMipmapLinearFilter as oa,SRGBColorSpace as aa}from"three";var O=512,Ve=O-1,ot=2*Math.PI,na=e=>Math.max(0,Math.min(1,e)),vt=e=>e*e*(3-2*e),oe=e=>vt(na(e)),mt=e=>e-O*Math.floor(e/O);function Me(e,t){let a=Math.imul(e,2654435761)^Math.imul(t,2246822507);return a=Math.imul(a^a>>>16,2146121005),a=Math.imul(a^a>>>15,2221713035),((a^a>>>16)>>>0)/4294967296}function Ke(e,t,a){let s=new Float32Array(e*t),r=new Float32Array(O*O);for(let n=0;n<s.length;n++)s[n]=2*Me(n,a)-1;let i=O/e,c=O/t;for(let n=0;n<O;n++){let f=Math.floor(n/c),o=f*e,l=(f+1)%t*e,p=vt(n/c-f),d=s[o]*(1-p)+s[l]*p;for(let x=0;x<e;x++){let m=(x+1)%e,h=s[o+m]*(1-p)+s[l+m]*p;for(let w=0;w<i;w++)r[n*O+x*i+w]=d+(h-d)*vt(w/i);d=h}}return r}var ht,tt;function yt(){return ht||(ht=[4,8,16,32,64,128,256,512].map(e=>Ke(e,e,e+1723))),ht}function gt(e,t,a){let s=[];for(let r=0;r<e;r++){let i=[];for(let c=0;c<t;c++){let n=a+r*97+c;i.push({start:(Me(n,412)-.5)*.42,shade:Me(n,33)-.5,tilt:Me(n,17)-.5,wear:Me(n,697),knot:Me(n,83)})}s.push({shift:r%2*.5+Me(r,a)*.34,cells:i})}return s}function nt(e,t,a,s){let r=e[t],i=r.cells,c=i.length,n=a*c/O+r.shift+c,f=Math.floor(n),o=f%c,l=n-f;return l<i[o].start?(o=(o+c-1)%c,l++):l>1+i[(o+1)%c].start&&(o=(o+1)%c,l--),s.left=(l-i[o].start)*O/c,s.right=(1+i[(o+1)%c].start-l)*O/c,i[o]}function ra(e){let t=new Float32Array(2048);for(let a=0;a<1024;a++)t[2*a]=.1+.8*Me(a,e),t[2*a+1]=.1+.8*Me(a,e+1);return t}function ia(e,t,a){let s=Math.floor(e),r=Math.floor(t),i=2,c=2;for(let f=r-1;f<=r+1;f++)for(let o=s-1;o<=s+1;o++){let l=(o&31)+32*(f&31),p=e-o-a[2*l],d=t-f-a[2*l+1],x=p*p+d*d;x<i?(c=i,i=x):x<c&&(c=x)}let n=Math.max(0,.15+i-c);return Math.min(.8,i-n*n/.6)}var sa=["timber","bronze","limewash","masonry","shingles","fabric","glass","stone","brass"];function la(e,t){let a=sa.indexOf(e);if(a<0)throw Error("Unknown surface");let[s,r,i,c,n,f,o,l]=yt();a===0&&!tt&&(tt=[Ke(4,128,9),Ke(16,256,17),Ke(32,512,123)]);let p=a===0?gt(12,2,t):a===3?gt(9,5,t):gt(12,10,t),d=Me(t+12,a+2)*O|0,x=Me(t+78,a+14)*O|0,m=new Uint8ClampedArray(O*O*4),h=new Uint8ClampedArray(O*O*4),w=new Uint8ClampedArray(O*O*4),u={left:0,right:0},C=a===1?ra(t+347):null;for(let b=0;b<O;b++)for(let P=0;P<O;P++){let y=(b+x&Ve)*O+(P+d&Ve),z=s[y],A=r[y],M=i[y],g=c[y],T=n[y],D=f[y],B=o[y],R=l[y],F=z*.54+A*.38+M*.29+g*.18+T*.12+D*.075+B*.05,v=T*.46+D*.42+B*.37+R*.34,I=225,H=.5,q=.9,S=5,Y=0;switch(a){case 0:{let _=mt(b+.55*g+.26*B)*12/O,E=Math.floor(_),W=(_-E)*O/12,X=nt(p,E,P+.7*T+.25*R,u),ie=Math.min(W,O/12-W),fe=Math.min(ie,Math.min(u.left,u.right)*1.4),ye=oe((1.85-fe+.4*v)/1.65),ge=oe((3.8-fe+.65*v)/3.4),be=u.left-(u.left+u.right)*(.26+.47*X.knot),pe=W-21-17*X.tilt-(.14+X.shade*.35)*be+1.55*M+.34*T,xe=Math.sqrt((.24+.35*X.knot)*be*be+pe*pe)*(1+X.shade*.48),Q=oe((27-xe)/20)*oe((X.wear-.52)*5)*oe(ie/4),ne=Q*oe((10-xe+.7*v)/6),ee=b+5.5*z+2.8*A+1.2*M+.42*T+.18*B+X.shade*47+X.tilt*(u.left-120)*.073-pe*Q*.57,me=(Math.floor(ee)&Ve)*O+P,U=tt[0][me]*.63+tt[1][me]*.45+tt[2][me]*.29,Pe=Math.sin(ee*(68*ot/O)+U*.73+3*z),Ae=oe((Pe-.25)*1.52),Se=oe((U-.68+.17*g)*5),Te=Math.sin(1.68*xe+1.9*g+.51*v),qe=oe((v+.44*A-.62)*4),Oe=oe((1.95-Math.sqrt((Math.min(u.left,u.right)-6)**2+(ie-8)**2))/.9);I=231+X.shade*42+F*25-30*Ae+U*23-64*Se+R*9-114*ye-19*ge-82*ne+27*Te*Q+28*qe-86*Oe,H=.61+X.tilt*.1+.045*U-.035*Ae-.14*Se-.33*ye-.13*ge+.025*R-.08*ne-.13*Oe,S=12+Ae*8-qe*12+12*ne,q=.83+.13*v+.15*ge-.13*Ae+.1*qe;break}case 1:case 8:{let _=a===8,E=_?.24:ia(P/16+.06*T,b/16+.06*D,C),W=oe((F+.29*v+.07*R-(_?.27:.09))*4.2),X=oe((v+.2*R-.55)*5),ie=oe(1-Math.abs(9*M+2*g+T+.28*D))*oe(2*A);I=238+20*F+15*v-61*W-42*X+ie*17+(E-.2)*36,S=10+10*A-47*W,Y=W*27,H=.48+E*.34+.052*F+.034*v-.075*X+.082*W-.035*ie,q=(_?.54:.68)+.31*W+.14*v+.07*B-.23*ie;break}case 2:{let _=oe((F+.18*g+.07*v+.14)*12),E=oe((.5*z+A+.32*M+.14*v-.35)*3),W=oe((v+.31*M-.48)*5);I=212+14*_+16*E+12*F+11*v-32*W,H=.42+.09*_+.07*F+.068*v-.11*W+.03*R,q=.95+.05*v-.08*E,S=7-4*_+W*9;break}case 3:{let _=mt(b+3*A+1.8*M+1.3*g+.9*v)*9/O,E=Math.floor(_),W=nt(p,E,P+3*M+2*g+1.3*v,u),X=(_-E)*O/9,ie=Math.min(u.left,u.right),fe=Math.min(X,O/9-X),ye=Math.max(0,8-ie),ge=Math.max(0,8-fe),be=Math.min(ie,fe,8-Math.sqrt(ye*ye+ge*ge)),pe=oe((v+.21*g-.56)*5),xe=be+1.55*D+.4*R-3*pe,Q=oe((xe-.65)/2.6),ne=oe((xe-1)/8),ee=oe((F+.25*v-.18)*5),me=F*34+T*15+v*19+R*10-45*pe;I=147+me*.59+Q*(76+W.shade*53+me*.41+20*ne-28*ee)-21*(1-ne),H=.18+.09*v+.075*F+Q*(.27+W.tilt*.13+.18*ne+.04*T)-.11*pe,S=5+W.tilt*11+ee*8,q=.95+.06*R-.07*ee;break}case 4:{let _=mt(b+1.2*A+.42*D+.27*B)*12/O,E=Math.floor(_),W=(_-E)*O/12,X=nt(p,E,P+.36*T,u),ie=()=>X.wear*4+Math.max(0,6-Math.min(u.left,u.right))*.72+2*oe((v-.58)*5),fe=W-ie();fe<0&&(E=(E+11)%12,X=nt(p,E,P+.36*T,u),W+=O/12,fe=W-ie());let ye=oe((2.25-Math.min(u.left,u.right)+.38*R)/2.15),ge=oe((2.8-fe)/2.1),be=oe((W-32)/14),pe=oe((F+.35*v-.22)*5),xe=Math.sin(68*ot*P/O+.8*M+X.tilt*5+.32*B);I=232+X.shade*59+F*18+v*15+xe*7-78*ye+41*ge-94*be+21*pe,H=.75-.008*W+.062*X.tilt-.08*ge-.14*ye+.024*v+.018*xe+.027*pe,S=X.tilt*18+6*pe,Y=pe*6,q=.87+.12*v+.05*pe;break}case 5:{let _=Math.sin((P+b)*ot/4+.28*D)*Math.cos(b*ot/8+.42*B),E=oe((F+.22*T)*3);I=213+22*E+17*v+_*14+10*R,H=.49+.067*_+.044*R+.054*F+.039*B,q=.86+.12*v-.1*E,S=6+4*E;break}case 6:{let _=oe((B+.35*D+.27*R-1.1)*7);I=247+F*9+6*v-29*_,H=.5+.08*z+.035*A+.016*M+.009*g+.004*v-.043*_,q=.49+.19*F+.13*v+.39*_,S=-2;break}case 7:{let _=Math.abs(A+.37*M+.18*g+.09*T+.05*D+.023*B),E=oe((.09-_)*14)*oe((z+.32)*2.5),W=oe((.05-_)*24)*oe((-z-.12)*4),X=oe((v+.19*M-.54)*5);I=223+36*F+14*g+19*v+10*R+36*E-46*W-27*X,H=.48+.22*F+.071*g+.08*v-.09*X+.03*E-.13*W,q=.89+.1*v-.21*E,S=4+11*A}}let L=(b*O+P)*4;m[L]=I+S*.44,m[L+1]=I+Y,m[L+2]=I-S,h[L]=h[L+1]=h[L+2]=255*H,w[L]=w[L+1]=w[L+2]=255*q,m[L+3]=h[L+3]=w[L+3]=255}return[m,h,w]}function wt(e){return e.wrapS=e.wrapT=ea,e.magFilter=ta,e.minFilter=oa,e.generateMipmaps=!0,e.needsUpdate=!0,e}async function $t(e,t=0){let[a,s,r]=la(e,t|0).map(i=>wt(new xt(new Uint8Array(i.buffer),O,O)));return a.colorSpace=aa,{map:a,bumpMap:s,roughnessMap:r}}function Zt(e=0){let[t,a,s,r,i,c,n,f]=yt(),o=Ke(128,8,e+101),l=Ke(512,16,e+127),p=Me(e,301)*O|0,d=Me(e,309)*O|0,x=new Uint8ClampedArray(O*O*4);for(let m=0,h=0;m<O;m++)for(let w=0;w<O;w++){let u=(m+d&Ve)*O+(w+p&Ve);x[h++]=128+80*t[u]+50*a[u]+32*s[u]+24*r[u]+12*i[u],x[h++]=128+66*r[u]+48*i[u]+36*c[u]+23*n[u]+14*f[u],x[h++]=128+82*o[u]+51*l[u]+25*c[u],x[h++]=128+86*f[u]+54*n[u]+34*c[u]}return wt(new xt(new Uint8Array(x.buffer),O,O))}function ca(e,t){let[a,s,r,i,c,n,f,o]=yt(),l=Me(t,31)*O|0,p=Me(t,59)*O|0,d=new Uint16Array(O*O),x=new Uint32Array(4096);for(let w=0,u=0;w<O;w++)for(let C=0;C<O;C++,u++){let b=(w+p&Ve)*O+(C+l&Ve),P=a[b],y=s[b],z=r[b],A=i[b],M=c[b],g=n[b],T=f[b],D;switch(e){case"noise":D=.52*P+.31*y+.22*z+.15*A+.11*M+.07*g+.04*T;break;case"veins":D=Math.abs(y+.38*z+.18*A+.08*M+.04*g+.02*T);break;case"strata":D=Math.sin(12*ot*w/O+3*P+1.5*y+.7*z+.26*A)+.12*M+.08*g;break;case"speckle":D=.13*y+.24*M+.36*g+.6*T+.21*o[b];break;default:throw Error("Unknown layer mask")}let B=Math.floor((D+2)*1024);d[u]=B,x[B]++}let m=new Uint8Array(x.length);for(let w=0,u=0;w<x.length;w++)m[w]=Math.floor((u+x[w]/2)*256/d.length),u+=x[w];let h=new Uint8Array(d.length);for(let w=0;w<h.length;w++)h[w]=m[d[w]];return h}function Qt(e,t={}){let a=({mask:f,coverage:o,softness:l})=>[f,o,l].join("/"),r=new Set(Object.values(t).filter(f=>f.layer).map(f=>a(f.layer))).size<=40?O:O/2,i=new Map,c=new Map;function n(f){let{mask:o,coverage:l,softness:p}=f,d=a(f);if(!c.has(d)){i.has(o)||i.set(o,ca(o,e));let x=Math.min(l,1-l)*p,m=new Uint8Array(256);for(let u=0;u<256;u++){let C=x?oe(.5+(l-(u+.5)/256)/(2*x)):l;m[u]=Math.round(255*C)}let h=i.get(o),w=new Uint8Array(r*r);if(r===O)for(let u=0;u<w.length;u++)w[u]=m[h[u]];else for(let u=0,C=0;u<O;u+=2)for(let b=0;b<O;b+=2){let P=u*O+b;w[C++]=Math.round((m[h[P]]+m[h[P+1]]+m[h[P+O]]+m[h[P+O+1]])/4)}c.set(d,wt(new xt(w,r,r,Jo)))}return c.get(d)}return{get:n,dispose(){for(let f of c.values())f.dispose();i.clear(),c.clear()}}}var fa=`
  vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec3 local=position*span;
  finishPoint=local+fract(float(gl_InstanceID)*vec3(.23607,.41421,.61803))*19.;
  #ifdef BOX_FINISH
    // The stock box is a metre wide with a separate normal on each face.
    // Retain signed distances in the face plane for a rounded edge normal.
    vec3 halfBox=.5*span;
    finishFace=abs(normal.x)>.5?vec4(local.zy,halfBox.zy):
      abs(normal.y)>.5?vec4(local.xz,halfBox.xz):vec4(local.xy,halfBox.xy);
    edgeRadius=min(.026,.16*min(span.x,min(span.y,span.z)));
  #endif
`,da=`
  // Two oblique projections at different scales break up repetition on
  // long walls. The streak channel follows gravity on upright faces.
  vec3 p=finishPoint;
  vec2 broad=vec2(.84*p.x-.61*p.z,p.y+.47*p.x+.62*p.z);
  vec2 fine=vec2(.68*p.x+.93*p.z,.8*p.y-.79*p.x+.39*p.z);
  vec4 fieldA=texture2D(finishMap,broad*.051)-.5;
  vec4 fieldB=texture2D(finishMap,fine*.286)-.5;
  vec4 runs=texture2D(finishMap,vec2(p.x-.89*p.z+.09*fieldA.g,p.y)*.106)-.5;
  float side=1.-smoothstep(.32,.88,abs((nonPerturbedNormal*mat3(viewMatrix)).y));
  float grain=fieldB.g+.62*fieldB.a+.42*fieldA.a;
  float patchiness=fieldA.r+.52*fieldA.g+.52*fieldB.r;
  float wash=smoothstep(.14,.52,runs.b+.55*patchiness+.24*grain)*side;
  float metal=smoothstep(.15,.54,metalness);
  float amount=mix(.27,.79,smoothstep(.33,.83,roughness));
  #ifdef USE_MAP
    // Retain the original grain, mortar joints and patina on mapped surfaces.
    amount=mix(.24,.58,amount);
  #endif
  float exposed=0.;
  float deposit=wash;
  float relief=.0012*amount*(grain+.73*fieldB.r+.35*runs.b*side);
  vec2 dh=vec2(dFdx(relief),dFdy(relief));
  #ifdef BOX_FINISH
    vec2 edge=max(vec2(0.),finishFace.zw-abs(finishFace.xy));
    vec2 footprint=max(fwidth(finishFace.xy),vec2(.00001));
    float bevel=edgeRadius*(1.+.32*grain);
    vec2 bend=1.-smoothstep(vec2(0.),vec2(bevel)+.52*footprint,edge);
    bend*=min(vec2(1.),bevel/footprint);
    exposed=max(bend.x,bend.y);
    // Edge wear smooths the finish. Use a signed slope, including at
    // corners, so the highlight moves with the camera and light.
    vec2 slope=.94*sign(finishFace.xy)*bend;
    dh-=vec2(dot(slope,dFdx(finishFace.xy)),dot(slope,dFdy(finishFace.xy)));
    float foot=1.-smoothstep(.015,.34+.16*patchiness,finishFace.y+finishFace.w);
    deposit+=side*foot*(.3+wash)*smoothstep(.2,.9,finishFace.w);
  #endif
  vec3 across=cross(dFdy(-vViewPosition),nonPerturbedNormal);
  vec3 along=cross(nonPerturbedNormal,dFdx(-vViewPosition));
  float det=dot(dFdx(-vViewPosition),across);
  vec3 gradient=(across*dh.x+along*dh.y)*sign(det)/max(abs(det),1.e-10);
  normal=normalize(normal-gradient*inversesqrt(1.+.35*dot(gradient,gradient)));
  float mottling=.36*patchiness+.37*grain;
  vec3 stain=mix(vec3(.31,.33,.35),vec3(.46,.29,.23),metal);
  diffuseColor.rgb*=max(vec3(.35),1.+amount*(mottling-stain*deposit)+.12*exposed);
  roughnessFactor=clamp(roughnessFactor*(1.+amount*(.21*deposit-.23*grain-.19*patchiness)
                        -(.17+.18*metal)*exposed),0.,1.);
  metalnessFactor*=1.-.38*amount*deposit;
`;function Jt(e,t,a){let s=`
  varying vec3 finishPoint;
  #ifdef BOX_FINISH
    varying vec4 finishFace;
    varying float edgeRadius;
  #endif
 `;a&&(e.defines={...e.defines,BOX_FINISH:1}),e.uniforms.finishMap={value:t},e.vertexShader=s+e.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
`+fa),e.fragmentShader=s+`uniform sampler2D finishMap;
`+e.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{`+da+`}
`)}import{Color as ua}from"three";var pa=`
 vec3 layerSize=max(vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),
                         length(instanceMatrix[2].xyz)),vec3(1.e-6));
 layerCoord=(position*layerSize+vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z))/layerScale;
 layerAxis=normalize(normal/layerSize);
`,ma=`
 vec3 weights=layerAxis*layerAxis;
 weights*=weights;
 weights/=max(dot(weights,vec3(1.)),1.e-6);
 float layerAmount=dot(weights,vec3(
   texture2D(layerMap,layerCoord.zy).r,
   texture2D(layerMap,layerCoord.xz).r,
   texture2D(layerMap,layerCoord.xy).r));
`,ha=`
 vec3 layerDx=dFdx(-vViewPosition),layerDy=dFdy(-vViewPosition);
 vec3 across=cross(layerDy,nonPerturbedNormal),along=cross(nonPerturbedNormal,layerDx);
 float layerDet=dot(layerDx,across);
 vec3 slope=(across*dFdx(layerAmount)+along*dFdy(layerAmount))*
    (.005*layerRelief*sign(layerDet)/max(abs(layerDet),1.e-10));
 normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)));
`;function eo(e,t,a,s){let r=s?`varying vec2 layerCoord;
`:`varying vec3 layerCoord,layerAxis;
`;Object.assign(e.uniforms,{layerMap:{value:a},layerScale:{value:t.scale},layerTint:{value:new ua(t.color)},layerRoughness:{value:t.roughness},layerMetalness:{value:t.metalness},layerRelief:{value:t.relief}}),e.vertexShader=r+`uniform float layerScale;
`+e.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
`+(s?"layerCoord=uv/layerScale;":pa)),e.fragmentShader=r+`
 uniform sampler2D layerMap;
 uniform vec3 layerTint;
 uniform float layerRoughness,layerMetalness,layerRelief;
 `+e.fragmentShader.replace("#include <metalnessmap_fragment>",`
  #include <metalnessmap_fragment>
  ${s?"float layerAmount=texture2D(layerMap,layerCoord).r;":ma}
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
`+ha)}function oo(e,t,a){if(e?.treatment!=="playhouse"||a!=="thatch")return null;switch(t){case"galleryHouse":return"hip";case"heavens":return"gable";case"sheaf":return"awning";default:return null}}var ga={hip:`float run=abs(p.z+1.22);
      float along=p.x*14.83/max(1.,13.61-p.z);
      float drop=run/(p.z < -1.22?2.28:2.15);`,gable:`float run=abs(p.x);
        float along=p.z;
        float drop=run/8.25;`,awning:`float run=abs(p.z-.64);
         float along=reedWorld.x;
         float drop=run/(p.z<.64?6.75:2.7);`},to=`varying vec3 reedLocal,reedWorld;
`,va=`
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
`;function ao(e,t){e.vertexShader=to+e.vertexShader.replace("#include <project_vertex>",`
   #include <project_vertex>
   reedLocal=position;
   reedWorld=(instanceMatrix*vec4(position,1.)).xyz;`),e.fragmentShader=to+va+e.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec3 p=reedLocal;
   ${ga[t]}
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
   diffuseColor.rgb*=straw*max(.12,value);`)}function xa(e,t){let a=new je.MeshPhysicalMaterial(e);for(let s of["clearcoat","clearcoatRoughness","ior","specularIntensity","sheen","sheenRoughness","transmission","thickness","attenuationDistance"])Object.hasOwn(t,s)&&(a[s]=t[s]);a.specularColor.set(t.specularColor??16777215),a.sheenColor.set(t.sheenColor??16777215),a.attenuationColor.set(t.attenuationColor??16777215);for(let s of["r","g","b"])a.attenuationColor[s]=Math.max(1e-6,a.attenuationColor[s]);return a}function ya(e){return`
    vec2 hz=wPosition.xz;
    float j=sin(4.1*hz.x+1.75*hz.y+tick*.6)*.065+sin(hz.x*8.3+hz.y*2.9-tick*1.13)*.032;
    float k=cos(3.9*hz.y+hz.x*.9-tick*.44)*.086+sin(hz.y*11.6-hz.x*1.7+tick)*.047;
    normal=normalize(normal+mat3(viewMatrix)*vec3(j,0.,k));
    float fres=1.-max(0.,dot(normal,normalize(vViewPosition)));
    float sheen=pow(max(fres,0.),3.);
    vec3 eye=normalize(cameraPosition-wPosition);
    totalEmissiveRadiance+=vec3(.052,.15,.21)*sheen+vec3(.008,.03,.045);
    ${e?`float strip=sin(dot(hz,vec2(.87,14.))+k*19.+j*38.);
    totalEmissiveRadiance+=diffuseColor.rgb*(.09+.33*step(.68,strip)+.52*step(.96,strip));`:""}
    float glint=pow(max(0.,1.-abs(eye.x+j*2.3+.28*eye.z)),32.);
    totalEmissiveRadiance+=vec3(.32,.17,.075)*glint*(.22+sheen);`}function wa(e,t,a){return!t||!e||e.layer||e.physical||["water","glass","fabric"].includes(e.kind)||e.kind==="plain"&&e.roughness<.45?null:t==="box"&&!a?"box":"surface"}async function no(e,t,a,s=!1){let r=new Map,i=new Map,c,n=Qt(e.seed,e.surfaces),f={value:0},o=e.style?.preset,l=Qe(o),p=(!o||o==="classic"||o==="cinematic")&&e.fixtures?.some(m=>m.type==="area"),d=async m=>(r.has(m)||r.set(m,await $t(m,e.seed)),r.get(m));if(!l)for(let m of new Set(Object.values(e.surfaces??{}).map(h=>h.kind)))["plain","water"].includes(m)||await d(m);function x(m,h,w,u,C,b,P=16777215,y=null,z=null){let A=m?.kind==="water",M=y?null:r.get(m?.kind),g=s&&!y&&!w&&u===1?wa(m,z,C):null,T=JSON.stringify([m,h,w,u,C,b,P,y,g]);if(i.has(T))return i.get(T);let D={color:P,vertexColors:h,transparent:u<1,opacity:u,depthWrite:u>=1,side:u<1||C?je.DoubleSide:je.FrontSide};if(l){let v=jt(D,m,w,f,e.style);return i.set(T,v),v}m&&Object.assign(D,M,{roughness:m.roughness,metalness:m.metalness,bumpScale:m.bump});let B=m?.physical?xa(D,m.physical):m||p?new je.MeshStandardMaterial(D):new je.MeshLambertMaterial(D),R=m?.layer,F=e.style?.preset==="retro-90s";return F&&(B.flatShading=!0),B.customProgramCacheKey=()=>[!!M,A,b,y,!!R].join("/")+(g?"/"+g:""),B.onBeforeCompile=(v,I,H)=>{v.uniforms.lumen={value:w},v.uniforms.tick=f,v.uniforms.domain={value:m?.scale??1},v.fragmentShader=`uniform float lumen;
uniform float tick;
`+v.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 totalEmissiveRadiance+=lumen*diffuseColor.rgb;`),y&&ao(v,y),M&&!b&&(v.vertexShader=`uniform float domain;
`+v.vertexShader.replace("#include <uv_vertex>",`
    #include <uv_vertex>
    vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 pt=position*extent;
    vec3 an=abs(normal);
    vec2 uvLocal=an.y>an.x&&an.y>an.z?pt.xz:an.x>an.z?pt.zy:pt.xy;
    if(an.y>max(an.x,an.z)?extent.z>extent.x:extent.y>max(extent.z,extent.x))uvLocal=uvLocal.yx;
    vec2 st=(uvLocal+instanceMatrix[3].xz+instanceMatrix[3].y*.15)/domain;
    vMapUv=st;
    vBumpMapUv=st;
    vRoughnessMapUv=st;`)),R&&eo(v,R,n.get(R),b),g&&Jt(v,c??=Zt(e.seed),g==="box"),A&&(v.vertexShader=`varying vec3 wPosition;
`+v.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 wPosition=(instanceMatrix*vec4(position,1.0)).xyz;`),v.fragmentShader=`varying vec3 wPosition;
`+v.fragmentShader.replace("#include <normal_fragment_maps>",`
    #include <normal_fragment_maps>
    ${H??ya(F)}`))},i.set(T,B),B}return{material:x,time:f,dispose(){c?.dispose(),n.dispose();for(let m of r.values())for(let h of Object.values(m))h.dispose()}}}import{Color as Ra,InstancedMesh as Ia,MathUtils as zt,Matrix4 as wo,Object3D as qa,Quaternion as bo,Vector3 as Mo}from"three";import{Bone as ba,Group as Ma,Quaternion as za}from"three";var{PI:He,sin:Le,cos:Be,hypot:ro,atan2:io,acos:so,sqrt:ka}=Math,lo=2*He,rt=e=>e<=0?0:e>=1?1:e*e*(3-2*e),it=Object.freeze({idle:4,walk:1.1,run:.72,wave:2.4,sit:4,jump:1.65}),co={walk:{travel:.49,stance:.57},run:{travel:.44,stance:.36}};function Ta({build:e=1,legs:t=1}={}){let a=.38*t,s=.085,r=s+2*a,i=1.32,c=i-r;return{build:e,legs:t,segment:a,ankleY:s,hipY:r,hipX:.111*e,armX:.26*e,armY:i,upperArm:.28,forearm:.25,shoulderY:1.35,neckY:1.395,headY:1.44,spine:r+.23*c,spine1:r+.5*c,spine2:r+.83*c}}function fo(e={}){let t=Ta(e),a=new Ma,s={};function r(h,w,u,C,b=0){let P=new ba;return P.name=h,P.position.set(u,C,b),w.add(P),s[h]=P,P}let i=r("Hips",a,0,t.hipY),c=r("Spine",i,0,t.spine-t.hipY),n=r("Spine1",c,0,t.spine1-t.spine),f=r("Spine2",n,0,t.spine2-t.spine1),o=r("Neck",f,0,t.neckY-t.spine2),l=r("Head",o,0,t.headY-t.neckY),p=[1,-1].map(h=>{let w=h>0?"Left":"Right",u=r(w+"Shoulder",f,h*.085*t.build,t.shoulderY-t.spine2),C=r(w+"Arm",u,h*(t.armX-.085*t.build),t.armY-t.shoulderY),b=r(w+"ForeArm",C,0,-t.upperArm),P=r(w+"Hand",b,0,-t.forearm),y=r(w+"UpLeg",i,h*t.hipX,0),z=r(w+"Leg",y,0,-t.segment),A=r(w+"Foot",z,0,-t.segment);return r(w+"ToeBase",A,0,.038-t.ankleY,.135),{s:h,shoulder:u,arm:C,forearm:b,hand:P,thigh:y,knee:z,foot:A}}),d=new za;function x({s:h,thigh:w,knee:u,foot:C},b,P,y){let z=i.rotation.y,A=h*t.hipX*(1-Be(z))-i.position.x,M=i.position.y-t.ankleY-P,g=ro(A,M),T=io(A,M),D=ka(Math.max(0,(2*t.segment)**2-g**2)),B=Math.max(-D,Math.min(D,b-i.position.z+h*t.hipX*Le(z))),R=so(Math.min(1,ro(g,B)/(2*t.segment))),F=io(B,g)+R;w.rotation.set(-F,0,T,"ZXY"),w.quaternion.premultiply(d),u.rotation.x=2*R,C.rotation.set(F-2*R,0,-T),C.rotateX(y)}function m(h="idle",w=0){let u=w/it[h],C=u-Math.floor(u),b=lo*C,P=Le(b),y=h==="run",z=y||h==="walk",A=h==="sit",M=.009*P*t.build,g=t.hipY-(.004-.002*P)*t.legs,T=0,D=.024*P,B=.017+.012*P,R=-.04*P,F=0,v=0,I=0,H=0,q=0,S=co[h]?.stance;if(z)M=(y?.013:.024)*t.build*Le(b-He*S+He/2),g=t.hipY-t.legs*(y?.078+.048*Be(2*b-lo*S):.055-.041*P**2),D=-(y?.14:.1)*Be(b),R=-2*D,B=y?.21:.06;else if(A)M=D=0,g=t.ankleY+t.segment,B+=.09;else if(h==="jump"){let L=C*it.jump-.51,_=Math.max(-L,L-.56);F=Math.max(0,4.905*L*(.56-L)),v=_<0?Le(He*L/.56)**2:0,q=.21*(1-rt(_/.08)),I=_<0?0:_<.14?1-(1-_/.14)**2:1-rt((_-.14)/.34),H=1-rt(_/.21),M=D=R=0,g=t.hipY-.004+F-2.4525*.56*.14*I,T=-.16*t.legs*I,B=.02+.45*I+.1*v}i.position.set(M,g,T),i.rotation.y=D,d.copy(i.quaternion).invert(),c.rotation.set(B*.55,R*.35,0),n.rotation.set(B*.25,R*.35,0),f.rotation.set(B*.2,R*.3,-M*.8),o.rotation.set(-B*.38,0,0),l.rotation.set(-B*.36+.02*P,-.72*(D+R)+.055*P,M*1.1);for(let Y of p){let{s:L,shoulder:_,arm:E,forearm:W,hand:X}=Y,ie=0,fe=F,ye=0,ge=.1+.04*P,be=.23,pe=L*.11;if(_.rotation.z=0,X.rotation.set(0,0,0),z){let xe=(C+(L<0?.5:0))%1,Q=co[h].travel*.5*t.legs;if(xe<=S)ie=Q*(1-2*xe/S);else{let ee=(xe-S)/(1-S),me=Le(He*ee)**2;ie=Q*(2*rt(ee)-1-2*ee*(1-ee)*(1-2*ee)*(1-S)/S),fe=(y?.355:.13)*t.legs*me*(1+.45*Be(He*ee)),ye=(y?.91:.46)*me*(.66+Be(He*ee))}let ne=L*Be(b-.18);ge=y?.36+.81*ne:.115+.42*ne,be=y?1.38-.23*ne:.32-.12*ne,X.rotation.x=-.08}else A?(ie=t.segment,ge=-.23,be=so((t.armY-t.hipY-.164-t.upperArm*Be(.23-B))/(t.forearm+.046))-.23+B,pe=-L*.06):h==="jump"&&(fe+=.178*Le(q)-t.ankleY*(1-Be(q))+.13*v*t.legs,ie=.178*(1-Be(q))-t.ankleY*Le(q)-.12*v*t.legs,ye=q+.35*v,ge=.12+.92*I-2.56*H-.25*v,pe=L*(.11+.22*H));x(Y,ie,fe,ye),h==="wave"&&L<0?(_.rotation.z=-.09,E.rotation.set(-.13,-1.31,-1.38+.035*P,"ZXY"),W.rotation.x=-1.58+.38*Le(3*b),X.rotation.x=.21*Le(3*b-.6)):(E.rotation.set(ge,A?-L*.34:0,pe,"YXZ"),W.rotation.x=-be)}}return{root:a,joints:s,dimensions:t,pose:m}}import{BufferGeometry as Sa,CatmullRomCurve3 as uo,Color as po,Float32BufferAttribute as Aa,SphereGeometry as mo,TorusGeometry as Ca,TubeGeometry as ho,Vector3 as go}from"three";function Ge(e,t=12,a=!1){let s=[],r=[],i=f=>a?Math.sign(f)*Math.sqrt(Math.abs(f)):f,c;for(let[f,o,l=o,p=0]of e){let d=[];for(let x=0;x<t;x++){let m=x*Math.PI*2/t;if(d.push(s.length/3),s.push(o*i(Math.sin(m)),f,p+l*i(Math.cos(m))),!o)break}if(c)for(let x=0;x<t;x++){let m=(x+1)%t,h=c[x]??c[0],w=c[m]??c[0],u=d[x]??d[0],C=d[m]??d[0];h!==w&&r.push(h,w,u),u!==C&&r.push(u,w,C)}c=d}let n=new Sa;return n.setAttribute("position",new Aa(s,3)),n.setIndex(r),n.computeVertexNormals(),n}function vo(e){switch(e){case"bead":return new mo(.5,8,6);case"oval":return new mo(.5,16,10);case"frame":return new Ca(.46,.04,6,24);case"smile":return new ho(new uo([[-.038,.092,.14],[-.019,.083,.142],[0,.081,.143],[.019,.083,.142],[.038,.092,.14]].map(t=>new go(...t))),12,.004,6);case"strap":return new ho(new uo([[0,.27,.15],[0,.37,.336],[0,.64,.405],[0,.82,.37],[0,.944,.22],[0,.955,0],[0,.937,-.265],[0,.831,-.583]].map(t=>new go(...t))),20,.042,8);case"face":return Ge([[0,0,0,.04],[.009,.05,.069,.038],[.029,.092,.102,.021],[.07,.133,.133,.008],[.115,.151,.15,.003],[.158,.157,.155],[.208,.157,.154],[.249,.15,.148],[.297,.126,.124],[.335,.085,.082],[.352,.052,.05],[.36,0]],24);case"band":return Ge([[-.5,0],[-.5,.43],[-.39,.5],[.39,.5],[.5,.43],[.5,0]],16);case"patch":return Ge([[-.5,0],[-.5,.37],[-.39,.5],[.39,.5],[.5,.37],[.5,0]],12,!0);case"limb":return Ge([[-.5,0],[-.485,.24],[-.446,.367],[-.37,.398],[.2,.5],[.354,.49],[.44,.406],[.485,.217],[.5,0]]);case"waist":return Ge([[-.137,0],[-.118,.289,.311],[-.066,.437,.437],[.011,.486,.461],[.046,.46,.444],[.089,.435,.406],[.123,.378,.318],[.128,0]],16,!0);case"shirt":return Ge([[0,0],[.012,.38,.42],[.044,.45,.48],[.22,.437,.466],[.41,.41,.45],[.7,.477,.5],[.805,.5,.469],[.87,.484,.422],[.92,.405,.356],[.98,.255,.31],[1,0]],16);case"shoe":return Ge([[0,0],[.006,.41,.464],[.027,.491,.496],[.063,.493,.49],[.082,.461,.443,-.024],[.11,.432,.34,-.117],[.147,.394,.277,-.175],[.152,0,0,-.175]],16,!0);default:throw Error("Unknown humanoid part")}}var $e=(e,t,a)=>"#"+new po(e).lerp(new po(t),a).getHexString(),Re="#231c2e",bt="#fff2d6",Da={skin:"#e9a575",hair:"#42283b",top:"#197372",pants:"#333553",shoes:"#733e31",accent:"#ffb23c"};function xo(e,t){let{outfit:a="jacket",hair:s="crop",accessories:r=[]}=e,{skin:i,hair:c,top:n,pants:f,shoes:o,accent:l}={...Da,...e.colors},{build:p,hipY:d,segment:x,upperArm:m,forearm:h,neckY:w,spine1:u,ankleY:C}=t.dimensions,b=[];function P(S,Y,L,_,E,W){b.push({joint:S,geometry:Y,color:L,position:_,scale:E,...W?{rotation:W}:{}})}let y=$e(n,Re,.46),z=$e(o,Re,.58),A=$e(f,Re,.43),M=$e(i,"#da5c4e",.45),g=$e(c,Re,.43),T=r.includes("cap"),D=r.includes("glasses"),B=r.includes("scarf"),R=r.includes("backpack"),F=[-1,1],v=(...S)=>P("Head",...S);v("face",i,[0,0,0],[1,1,1]),v("bead",i,[0,.132,.156],[.035,.038,.037]),v("smile",$e(Re,i,.047),[0,0,0],[1,1,1]);for(let S of F)s!=="bob"&&(v("oval",i,[S*.155,.146,-.001],[.059,.087,.055]),v("bead",M,[S*.165,.146,.017],[.027,.052,.02])),v("oval",Re,[S*.061,.171,.143],[.041,.06,.021],[0,S*.37,0]),v("bead","#fffdf5",[S*.061-.004,.182,.154],[.012,.012,.008]),v("bead",g,[S*.065,.219,.141],[.069,.015,.014],[0,S*.4,-S*.1]),v("bead",M,[S*.096,.124,.118],[.048,.021,.011],[0,S*.69,0]),D&&(v("frame",Re,[S*.066,.17,.167],[.117,.104,.133],[0,S*.18,0]),v("patch",Re,[S*.141,.178,.08],[.011,.011,.162],[0,-S*.22,0]),v("bead",l,[S*.123,.177,.157],[.014,.014,.014]));if(D&&v("bead",Re,[0,.174,.177],[.037,.011,.011]),s!=="bald"){let S=s==="bob";v("oval",c,[0,S?.14:.193,-.064],[.354,S?.423:.332,.285]),v("oval",c,[0,.267,-.017],[.354,.225,.356]);for(let Y of F)v("oval",c,[Y*(T?.142:.148),S?.145:.232,S||T?.01:.04],[S?.081:.051,S?.3:.151,.166],[.12,0,Y*.056]);T||(v("oval",c,[-.041,.291,.1],[.272,.11,.139],[0,-.26,.365]),v("oval",c,[.103,.277,.091],[.151,.095,.114],[0,.54,-.47])),s==="bun"?(v("oval",l,[0,T?.133:.322,-.133],[.146,.126,.125]),v("oval",c,[0,T?.139:.369,-.176],[.19,.175,.182])):s==="crop"&&!T&&v("oval",c,[.042,.345,.04],[.207,.076,.153],[0,.18,-.28])}T&&(v("oval",n,[0,.295,-.011],[.392,.235,.393]),v("band",y,[0,.265,-.011],[.392,.047,.397]),v("oval",n,[0,.251,.176],[.316,.029,.238],[.093,0,0]),v("bead",l,[0,.411,-.011],[.044,.024,.044]),v("patch",l,[0,.319,.178],[.053,.053,.013],[-.38,0,.785]));let I=d+.081,H=w-I+.022,q=(S,Y,L,_,E,W,X,ie,fe)=>P("Spine1",S,Y,[L*p,I+_*H-u,E],[W*p,X*H,ie],fe);if(P("Neck","band",i,[0,.012,0],[.151,.178,.144]),P("Hips","waist",f,[0,0,0],[.447*p,1,.255]),q("shirt",n,0,0,0,.449,1,.258),q("band",y,0,.038,0,.414,.079,.254),q("band",a==="tee"?l:y,0,.965,0,.239,.1,.202),a==="jacket"){q("patch",y,0,.467,.119,.032,.868,.026),B||q("patch",l,0,.845,.133,.017,.067,.015);for(let S of F)q("patch",y,S*.12,.235,.092,.104,.06,.025,[0,S*.42,S*.43]),B||q("patch",y,S*.063,.876,.099,.073,.203,.043,[-.22,S*.22,-S*.56])}else a==="tunic"&&(q("band",o,0,.282,0,.406,.113,.253),q("patch",l,0,.282,.129,.093,.09,.022),q("patch",o,0,.282,.139,.065,.057,.016),q("band",l,0,.102,0,.413,.029,.254));if(B)P("Neck","band",l,[0,-.006,0],[R?.255*p:.329,.111,.311],[.04,0,-.064]),P("Neck","oval",l,[.064*p,-.043,.123],[.114,.113,.107]),q("patch",l,.08,.741,.135,.081,.335,.037,[-.05,.28,.2]);else{let S=a==="jacket"?.078:0;q("patch",l,S,.673,S?.119:.131,.055,.099,.013,[0,S?.31:0,.785]),q("bead",bt,S,.673,S?.124:.138,.027,.049,.011)}if(R){q("patch",o,0,.58,-.172,.353,.779,.166),q("patch",z,0,.717,-.253,.36,.303,.058),q("patch",l,0,.576,-.284,.06,.098,.019);for(let S of F)q("strap",o,S*.139,0,0,.57,1,.26),q("patch",l,S*.139,.563,.111,.055,.052,.019)}for(let S of F){let Y=S===1?"Left":"Right",L=(E,...W)=>P(Y+E,...W),_=a==="tee";_?(L("Arm","limb",i,[0,-m/2,0],[.146*p,m+.109,.154]),L("Arm","limb",n,[0,-.051,0],[.176*p,.226,.183]),L("Arm","band",y,[0,-.141,0],[.163*p,.047,.174])):L("Arm","limb",n,[0,-.136,0],[.176*p,m+.119,.183]),L("ForeArm","limb",_?i:n,[0,-h/2+.024,0],[.142*p,h+.063,.146]),_||(L("ForeArm","band",y,[0,-h+.036,0],[.137*p,.078,.142]),L("ForeArm","band",l,[0,-h+.059,0],[.14*p,.016,.145])),L("Hand","oval",i,[0,-.046,0],[.098*p,.172,.119]),L("Hand","bead",i,[-S*.021,-.04,.053],[.057,.082,.05],[-.31,0,0]),L("UpLeg","limb",f,[0,-x/2-.012,0],[.219*p,x+.136,.236]),L("Leg","limb",f,[0,-x/2+.065,0],[.179*p,x+.015,.196]),L("Leg","band",A,[0,-x+.093,0],[.164*p,.078,.182]),L("Leg","band",l,[0,-x+.071,0],[.169*p,.016,.185]),L("Foot","band",o,[0,.023,0],[.133*p,.094,.145]),L("Foot","shoe",o,[0,-C,.045],[.164*p,1,.26]),L("Foot","patch",z,[0,-C+.02,.045],[.17*p,.04,.265]),L("Foot","patch",bt,[0,-C+.034,.045],[.171*p,.018,.266]);for(let[E,W]of[[.082,.051],[.106,.026],[.131,.012]])L("Foot","bead",bt,[0,W,E],[.104*p,.016,.019],[.57,0,0])}return b}import{Box3 as ja,DynamicDrawUsage as Pa,Matrix4 as Mt,Sphere as _a,Vector3 as Ie}from"three";function Ye(e,t){if(!e)throw Error("Invalid character skin: "+t)}function Fa({position:e,author_joints:t,author_weights:a},s){for(let n of[t,a])Ye(n?.itemSize===4&&n.count===e.count,"provide four joint indices and weights per vertex");let r=new Uint8Array(t.array.length),i=new Map,c=(n,f,o)=>{let l=i.get(n);l?l.count++:i.set(n,{code:n,count:1,vertex:Math.floor(f/4),influence:f%4,index:o})};for(let n=0;n<t.array.length;n+=4){let f=0;for(let o=n;o<n+4;o++){let l=t.array[o],p=a.array[o];Ye(p>=0&&p<=1,"weights must be in [0,1]"),Ye(Number.isInteger(l),"joint index must be an integer at vertex "+n/4+" influence "+(o-n)),l<0||l>=s?(p===0?c("unused_joint_index_remapped",o,l):s===1&&l>=0?c("single_joint_index_remapped",o,l):Ye(!1,"joint index "+l+" outside the palette of "+s+" at vertex "+n/4+" influence "+(o-n)),r[o]=0):r[o]=l,f+=p}Ye(Math.abs(f-1)<1e-5,"weights must sum to one")}return{indices:r,weights:a.array,warnings:[...i.values()]}}function La(e,t,a){let s=Uint32Array.from({length:e.count},(n,f)=>f);function r(n){for(;s[n]!==n;)s[n]=s[s[n]],n=s[n];return n}for(let n=0;n<t.count;n+=3){let f=r(t.array[n]);s[r(t.array[n+1])]=f,s[r(t.array[n+2])]=f}let i=new Uint8Array(e.count),c=a.armY-a.upperArm-a.forearm;for(let n=0;n<e.count;n++){let f=Math.abs(e.getX(n)),o=e.getY(n);(f<=.6*a.armX||o<c-.18)&&(i[r(n)]|=1),f>=a.armX*.95&&o<=a.armY&&o>=c-.18&&(i[r(n)]|=2)}return n=>i[r(n)]}function Ba({attributes:{position:e},index:t},a,s,r,i){let c=s.dimensions,n=i&&t?La(e,t,c):()=>0,f=h=>new Ie().setFromMatrixPosition(h.matrixWorld).applyMatrix4(r),o=a.map(h=>{let{name:w}=h,u=w.startsWith("Left"),C=w.startsWith("Right"),b=u?"Right"+w.slice(4):"Left"+w.slice(5),P=(u||C)&&a.includes(s.joints[b])?u?1:-1:0,y=h.children.find(R=>R.isBone),z=f(h),A=y&&f(y);w==="Hips"&&(z=f(s.joints.RightUpLeg),A=f(s.joints.LeftUpLeg)),w==="Spine"&&(z=f(s.joints.Hips)),w==="Head"&&(A=z.clone().add(new Ie(0,.34,0))),w.endsWith("Hand")&&(A=z.clone().add(new Ie(0,-.13,0))),w.endsWith("ToeBase")&&(A=z.clone().add(new Ie(0,0,.04)));let M=A.clone().sub(z),g=w.startsWith("Spine")?c.hipX:0,T=[];a.forEach((R,F)=>{(R.parent===h||h.parent===R)&&T.push(F)});let B=w.endsWith("Arm")||w.endsWith("Hand")?1:w.endsWith("Shoulder")?-1:2;return{start:z,axis:M,length2:M.lengthSq(),side:P,width:g,neighbors:T,exclude:B}}),l=new Uint8Array(e.count*4),p=new Float32Array(e.count*4),d=new Ie,x=new Ie,m=new Float64Array(a.length);for(let h=0;h<e.count;h++){d.fromBufferAttribute(e,h);let w=n(h),u=0;for(let z=0;z<o.length;z++){let{start:A,axis:M,length2:g,side:T,width:D,exclude:B}=o[z];if(T*d.x<0||B===w){m[z]=1/0;continue}x.subVectors(d,A),D&&(x.x-=Math.max(-D,Math.min(D,x.x)));let R=Math.max(0,Math.min(1,x.dot(M)/g));m[z]=x.addScaledVector(M,-R).lengthSq(),m[z]<m[u]&&(u=z)}let C=u,b=.095**2;for(let z of o[u].neighbors){let A=m[z]-m[u];A<b&&(C=z,b=A)}let P=.5*(1-b/.095**2),y=P*P*(3-2*P);l[h*4]=u,l[h*4+1]=C,p[h*4]=1-y,p[h*4+1]=y}return{indices:l,weights:p}}function yo(e,t,a,s){let{root:r}=e,i=s!==void 0,{author_joints:c,author_weights:n}=t.attributes,f=!!c||!!n;f&&Ye(i&&c&&n,"authored weights require a joint palette and both attr(joints,...) and attr(weights,...)"),i&&Ye(Array.isArray(s)&&s.length>0&&new Set(s).size===s.length&&s.every(v=>Object.hasOwn(e.joints,v)),"unknown or duplicate joint");let o=i?s.map(v=>e.joints[v]):Object.values(e.joints);r.updateMatrixWorld(!0);let l=r.matrixWorld.clone().invert(),p=o.map(v=>new Mt().multiplyMatrices(l,v.matrixWorld)),d=t.clone().applyMatrix4(a);d.attributes.normal||d.computeVertexNormals();let{position:x,normal:m,tangent:h}=d.attributes,{indices:w,weights:u,warnings:C=[]}=f?Fa(d.attributes,o.length):Ba(d,o,e,l,!i),b=p.map(v=>v.invert()),P=o.map(()=>new Mt),y=x.array.slice(),z=m.array.slice(),A=h?.array.slice();for(let v of[x,m,h])v?.setUsage(Pa);let M=new Float64Array(o.length);function g({face:v,barycoord:I}){if(!v||!I)return;M.fill(0);for(let[q,S]of[v.a,v.b,v.c].entries()){let Y=I.getComponent(q),L=S*4;for(let _=L;_<L+4;_++)M[w[_]]+=Y*u[_]}let H=0;for(let q=1;q<o.length;q++)M[q]>M[H]&&(H=q);return o[H].name}let T=new Mt,D=new Ie,B=new Ie,R=new Ie;function F(){l.copy(r.matrixWorld).invert();for(let I=0;I<o.length;I++)P[I].multiplyMatrices(l,o[I].matrixWorld).multiply(b[I]);let v=d.boundingBox??=new ja;v.makeEmpty();for(let I=0;I<x.count;I++){let H=I*4,q=P[w[H]];if(u[H+1]||u[H+2]||u[H+3]){let S=q.elements,Y=P[w[H+1]].elements,L=T.elements;for(let _=0;_<16;_++)L[_]=u[H]*S[_]+u[H+1]*Y[_];for(let _=H+2;_<H+4;_++)if(u[_]){let E=P[w[_]].elements;for(let W=0;W<16;W++)L[W]+=u[_]*E[W]}q=T}D.fromArray(y,I*3).applyMatrix4(q).toArray(x.array,I*3),v.expandByPoint(D.fromBufferAttribute(x,I)),B.fromArray(z,I*3).transformDirection(q).toArray(m.array,I*3),h&&(R.fromArray(A,H).transformDirection(q),R.addScaledVector(B,-B.dot(R)).normalize().toArray(h.array,H))}x.needsUpdate=m.needsUpdate=!0,h&&(h.needsUpdate=!0),v.getBoundingSphere(d.boundingSphere??=new _a)}return{geometry:d,update:F,jointAt:g,warnings:C}}function Oa(e,t,a,s,r){let{joints:i}=e,c=t==="jump",n=c?Object.values(i).map(l=>({bone:l,source:l,sample:new bo})):["Shoulder","Arm","ForeArm","Hand"].map(l=>({bone:i[(a?"Left":"Right")+l],source:i["Right"+l],sample:new bo})),f=r?.4:it[t],o=r?c?.28:.24:null;return{clip:t,start:s,duration:f,elapsed:0,rotations:n,left:a,hips:c?new Mo:null,hold:o}}function Ea(e,t,a,s){if(!s)return e.pose(t,a);let{clip:r,duration:i,elapsed:c,hold:n,hips:f,left:o,rotations:l,from:p}=s,d=n===null?Math.min(zt.smoothstep(c,0,.2),zt.smoothstep(i-c,0,.24)):f?.35:.48,{position:x}=e.joints.Hips;if(d){e.pose(r,n??c),f?.copy(x);for(let{source:m,sample:h}of l)h.copy(m.quaternion),o&&(h.y=-h.y,h.z=-h.z)}if(e.pose(t,a),d){f&&x.lerp(f,d);for(let{bone:m,sample:h}of l)m.quaternion.slerp(h,d)}if(p){let m=1-zt.smoothstep(c,0,.14);if(m){x.lerp(p.hips,m);for(let{bone:h,sample:w}of p.rotations)h.quaternion.slerp(w,m)}else s.from=null}}function zo(e,t){let a=[],s=new Map,r=new Map,i=new wo,c=pt(e.style?.palette??"original"),n=new qa,f=new Map,o=new Map,l=new Map,p=0,d=0,x;for(let y of e.characters){let z=fo(y),A={spec:y,rig:z};a.push(A),y.player&&(x=A),z.root.scale.setScalar((y.height??1.8)/1.8);for(let[M,g]of y.attachments??[])r.set(M,{actor:A,joint:z.joints[g]});for(let{object:M,joints:g}of y.skins??[]){let[T,,D,B,R,F,v,I,H=0,q=0,S=0]=e.objects[M],Y=t[T];if(!Y.index.count)throw Error("A character skin needs indexed triangles.");if(d+=Y.attributes.position.count,d>65536)throw Error("Character skins exceed 65,536 vertices.");n.position.set(D,B,R),n.scale.set(F,v,I),n.rotation.set(H,q,S),n.updateMatrix();let L=yo(z,Y,n.matrix,g);f.set(M,{...L,actor:A,root:z.root})}if(!(y.body===!1||y.skins&&y.body!==!0))for(let{joint:M,geometry:g,color:T,position:D,scale:B,rotation:R}of xo(y,z)){if(!s.has(g)){let I=vo(g);I.userData.name="humanoid:"+g,s.set(g,{g:I,items:[]})}let{items:F,g:v}=s.get(g);n.position.fromArray(D),n.scale.fromArray(B),n.rotation.set(...R??[0,0,0]),n.updateMatrix(),F.push({actor:A,joint:z.joints[M],label:y.id+" \xB7 "+M,color:new Ra(c(T)),offset:n.matrix.clone()}),p+=(v.index??v.attributes.position).count/3}}let m=new Set;function h(y,z){for(let A of s.values()){let{items:M,g}=A,T=A.mesh=new Ia(g,z.material(null,!1,0,1,!1,!1),M.length);T.name=g.userData.name,T.castShadow=T.receiveShadow=!0,T.userData.characterParts=M.map(D=>D.label),M.forEach((D,B)=>T.setColorAt(B,D.color)),m.add(T),o.set(T,M),y.add(T)}}function w(y,z,A){let M=f.get(A.i),g=r.get(A.i),T=M??g;T&&(g&&(g.offset=new wo,y.getMatrixAt(z,g.offset)),Object.assign(T,{mesh:y,n:z,item:A}),m.add(y),o.has(y)||o.set(y,[]),o.get(y)[z]=T)}function u({object:y,instanceId:z}){let A=o.get(y)?.[z];if(!A&&(y.isLine||y.isPoints)){let M=y.userData.objectIndex,g=f.get(M)??r.get(M);g?.item?.line===y&&(A=g)}return A}let C=new Mo;function b(y,z,A){let M=y&&u(y);if(!M)return!1;let{actor:g}=M,{rig:T}=g,D=M.joint?.name??M.jointAt?.(y);if(!D){T.root.worldToLocal(C.copy(y.point));let{armX:H,hipY:q,neckY:S}=T.dimensions;Math.abs(C.x)<H*.8&&C.y>=q-.12&&C.y<S?D="Hips":C.y>=q-.18&&C.y<S&&(D=C.x>0?"LeftArm":"RightArm")}let B=D==="Hips"||D?.startsWith("Spine")?"jump":"wave",R=/^Left(Shoulder|Arm|ForeArm|Hand)$/.test(D),F=l.get(g),v=F&&z-F.start<F.duration*1e3;if(v&&F.clip===B&&F.left===R)return!0;let I=Oa(T,B,R,z,A);return v&&!A&&(I.from={hips:T.joints.Hips.position.clone(),rotations:Object.values(T.joints).map(H=>({bone:H,sample:H.quaternion.clone()}))}),l.set(g,I),!0}function P(y,z){for(let A of a){let{spec:M,rig:g,drive:T}=A,{position:D,yaw:B=0,motion:R="idle"}=T??M,F=l.get(A);F&&z!==void 0&&(F.elapsed=Math.max(F.elapsed,(z-F.start)*.001),F.elapsed>=F.duration&&(l.delete(A),F=void 0)),g.root.position.fromArray(D),g.root.rotation.y=B,Ea(g,R,T?.time??y*(M.speed??1)+(M.phase??0),F),g.root.updateMatrixWorld(!0)}for(let{mesh:A,items:M}of s.values())for(let g=0;g<M.length;g++){let{joint:T,offset:D}=M[g];A.setMatrixAt(g,i.multiplyMatrices(T.matrixWorld,D))}for(let{mesh:A,n:M,item:g,root:T,update:D}of f.values())D(),A.setMatrixAt(M,T.matrixWorld),g.line&&(g.line.matrix.copy(T.matrixWorld),g.line.matrixWorldNeedsUpdate=!0,g.line.geometry.boundingSphere=null),g.halo?.position.copy(A.geometry.boundingSphere.center).applyMatrix4(T.matrixWorld);for(let{mesh:A,n:M,item:g,joint:T,offset:D}of r.values())i.multiplyMatrices(T.matrixWorld,D),A.setMatrixAt(M,i),g.line&&(g.line.matrix.copy(i),g.line.matrixWorldNeedsUpdate=!0),g.halo?.position.setFromMatrixPosition(i);for(let A of m)A.instanceMatrix.needsUpdate=!0,A.boundingSphere=null}return{actors:a,player:x,skins:f,triangles:p,groups:s.size,addTo:h,bind:w,update:P,react:b,actorAt:y=>y&&u(y)?.actor,get interactive(){return o.size>0},get reacting(){return l.size>0}}}import{Color as Wa,Matrix3 as Ua,Matrix4 as Na,Raycaster as Va,Vector3 as To}from"three";var ko=(e,t)=>e.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,256)||t;function kt({s:e,c:t,pickOverride:a},s,r,{meshesOnly:i=!1}={}){if(!Number.isFinite(s)||!Number.isFinite(r)||Math.abs(s)>1||Math.abs(r)>1)return null;let c=new Va,n=[];c.setFromCamera({x:s,y:r},t);let f=c.ray.direction.dot(t.getWorldDirection(new To));c.near=t.near/f,c.far=t.far/f,c.params.Line.threshold=c.params.Points.threshold=.025,e.traverseVisible(o=>{if(o.userData.sky||!o.isMesh&&(i||!(o.isLine||o.isPoints)))return;if(o.isInstancedMesh&&o.instanceMatrix.version&&(o.computeBoundingSphere(),o.userData.motionBounds&&o.boundingSphere.union(o.userData.motionBounds)),!a||!o.isMesh)return o.raycast(c,n);let l=o.material;o.material=Array.isArray(l)?l.map(()=>a):a;try{o.raycast(c,n)}finally{o.material=l}});for(let o of n.sort((l,p)=>l.distance-p.distance)){let{object:l,face:p,point:d}=o,x=Array.isArray(l.material)?l.material[p?.materialIndex]:l.material;if(!(!a&&(!x.visible||x.opacity===0||d.y<x.userData.clipBelow)))return o}return null}function Ha({object:e,face:t,instanceId:a}){if(!e.isMesh||!t)return null;let s=e.matrixWorld;if(e.isInstancedMesh){let r=new Na;e.getMatrixAt(a,r),s=r.premultiply(s)}return new To().copy(t.normal).applyNormalMatrix(new Ua().getNormalMatrix(s))}function So(e){return Ha(e)?.y>=.25?e.point.toArray():null}function Ao(e,t,a,s){let r=kt(e,a,s);if(!r)return null;let{object:i,face:c,instanceId:n,point:f,index:o}=r,l=c?.materialIndex,p=Array.isArray(i.material)?i.material[l]:i.material;i.isPoints&&f.fromBufferAttribute(i.geometry.attributes.position,o).applyMatrix4(i.matrixWorld);let d=i.userData.objectIndices?.[n]??i.userData.objectIndex??null;if(d===null){let h=i.userData.characterParts?.[n];if(h){let w=new Wa;return i.getColorAt(n,w),{point:f.toArray(),objectIndex:d,shape:h,material:"#"+w.getHexString()}}return{point:f.toArray(),objectIndex:d,shape:ko(i.name,"node"),material:ko(p.name,"default")}}let[x,m]=t.objects[d];return{point:f.toArray(),objectIndex:d,shape:x,material:t.slots?.[x]?.[l]??m}}function Co(){throw Error("Offline scene only")}function Do(){throw Error("Requires prebuilt geometry")}import{Box3 as Tt,Sphere as jo,Vector3 as st}from"three";function St(e,t,a,s){t.boundingSphere||t.computeBoundingSphere();let{x:r,y:i,z:c,w:n,h:f,d:o}=a,l=(t.boundingSphere.center.length()+t.boundingSphere.radius)*Math.max(Math.abs(n),Math.abs(f),Math.abs(o))+(s[0]==="bob"?Math.abs(s[2]):0);e.expandByPoint(new st(r-l,i-l,c-l)),e.expandByPoint(new st(r+l,i+l,c+l))}function Po(e,t,a=new Tt,s=[]){let r=new Tt,i=new jo,c=new jo,n=new st,f=!1,o;return()=>{if(!f){let p=function(d){if(!d.userData.sky){if(d.isMesh||d.isLine||d.isPoints){let x=d.geometry;d.isInstancedMesh?(d.boundingSphere||d.computeBoundingSphere(),c.copy(d.boundingSphere).applyMatrix4(d.matrixWorld)):x&&(x.boundingSphere||x.computeBoundingSphere(),c.copy(x.boundingSphere).applyMatrix4(d.matrixWorld)),x&&!c.isEmpty()&&r.union(c.getBoundingBox(new Tt))}for(let x of d.children)p(x)}};e.updateMatrixWorld(!0),p(e),r.union(a),r.isEmpty()?i.set(new st,0):r.getBoundingSphere(i),o=s.map(d=>(d.rig.root.getWorldPosition(n),{actor:d,radius:2*(i.radius+n.distanceTo(i.center))})),f=!0}let l=Math.max(500,t.position.distanceTo(i.center)+i.radius+1);for(let{actor:p,radius:d}of o)p.rig.root.getWorldPosition(n),l=Math.max(l,t.position.distanceTo(n)+d+1);l>500&&(l=Math.ceil(l/64)*64),t.far!==l&&(t.far=l,t.updateProjectionMatrix())}}var At=(...e)=>new j.Vector3(...e),Ga=Math.PI*2;function Ya(){let e=document.createElement("canvas");e.width=e.height=128;let t=e.getContext("2d"),a=t.createRadialGradient(64,64,0,64,64,64);for(let[s,r]of[[0,1],[.09,.63],[.3,.25],[.58,.08],[1,0]])a.addColorStop(s,"rgba(255,255,255,"+r+")");return t.fillStyle=a,t.fillRect(0,0,128,128),new j.CanvasTexture(e)}function Xa(e,t){let a=new j.Mesh(new j.SphereGeometry(330,44,32),new j.ShaderMaterial({side:j.BackSide,depthWrite:!1,vertexShader:"varying vec3 ray;void main(){ray=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",uniforms:{skyExposure:{value:1}},fragmentShader:`varying vec3 ray;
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
 }`}));a.userData.sky=!0,e.add(a);let s=()=>(t=Math.imul(1664525,t)+1013904223>>>0)/4294967296,r=[];for(let c=0;c<1800;++c){let n=s()*Ga,f=s()*.94+.06,o=Math.sqrt(1-f*f);r.push(Math.sin(n)*o*230,f*230,Math.cos(n)*o*230)}let i=new j.Points(new j.BufferGeometry().setAttribute("position",new j.Float32BufferAttribute(r,3)),new j.PointsMaterial({size:1.35,sizeAttenuation:!1,fog:!1,color:12379903,transparent:!0,opacity:.72}));return i.userData.sky=!0,e.add(i),c=>{a.position.copy(c),i.position.copy(c)}}function Ka(e,{signal:t,canvas:a,buildGeometry:s,experience:r}={}){return $a(e,{signal:t,canvas:a,buildGeometry:s,experience:r})}async function $a(e,{signal:t,mini:a=!1,size:s=Ne.size,miniTime:r=Ne.time,canvas:i,buildGeometry:c=Do,experience:n},f){e=Kt(e);let o=e.style?.preset,l=o==="retro-90s",p=o==="storybook",d=o==="minimal",{parts:x,graph:m}=await c(e.sources[e.entry],{signal:t,programs:e.programs,seed:e.seed,scene:e.sources["scene.pipe"],sceneHash:e.hashes["scene.pipe"],all:!0}),h=m?await Co(m):null,w=e.fixtures?.length?await Et(e):[],u=e.environment??{};t?.throwIfAborted();let C=Object.create(null);for(let k of x){let{name:G,position:N,normal:J,uv:ae,color:re,tangent:Z,edges:V,custom:ze,attributes:se}=k,{index:_e,groups:We}=_t(k,e.slots?.[G]),$=new j.BufferGeometry;$.setAttribute("position",new j.BufferAttribute(N,3)),$.setAttribute("normal",new j.BufferAttribute(J,3)),$.setIndex(new j.BufferAttribute(_e,1)),ae&&$.setAttribute("uv",new j.BufferAttribute(ae,2)),Z&&$.setAttribute("tangent",new j.BufferAttribute(Z,4)),re&&$.setAttribute("color",new j.BufferAttribute(re,re.length/(N.length/3)));for(let[ue,we]of Object.entries(se??{}))$.setAttribute("author_"+ue,new j.BufferAttribute(we.array,we.size));for(let ue of We)$.addGroup(ue.start,ue.count,ue.slot);$.userData={name:G,custom:ze,edges:V,groups:We},C[G]=$}let b=e.characters?.length?zo(e,C):null,P=0,y=new Set;for(let[k,[G,N]]of e.objects.entries())y.add(b?.skins.has(k)?k:G+"|"+N),P+=C[G].index.count/3+(C[G].userData.edges?.length??0)/2+(C[G].index.count?0:C[G].attributes.position.count);if(P+(b?.triangles??0)>14e5||y.size+(b?.groups??0)>320)throw Error("This world exceeds the geometry or drawing budget.");let z;try{z=new j.WebGLRenderer({antialias:a||!l&&navigator.hardwareConcurrency>4,alpha:!0,canvas:i,preserveDrawingBuffer:a,powerPreference:"high-performance"})}catch{throw Error("WebGL 2 is unavailable. Enable hardware acceleration or try another device.")}let A=z.getContext(),M=!a&&/swiftshader|llvmpipe/i.test(A.getParameter(A.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL??7937)),g=new j.Scene,T=!a&&o==="cinematic"&&!n&&e.style.treatment!=="playhouse",D=await no(e,a,M,T);h&&(h.traverse(k=>{k.isMesh&&(k.receiveShadow=k.castShadow=!0)}),g.add(h)),e.environment&&(z.toneMapping=j.NeutralToneMapping,z.toneMappingExposure=u.exposure);let B=a||d||p||T?null:Xa(g,e.seed);l&&!a&&(z.domElement.style.imageRendering="pixelated");let[R,F,v,I,H,q]=e.mini,S=At(R,F,v),Y=a?new j.OrthographicCamera(-I/2,I/2,I/2,-I/2,.01,5*I):new j.PerspectiveCamera(72,1,.045,500);a||(g.fog=new j.FogExp2(4477820,u.haze??.28/I)),z.shadowMap.enabled=!0,z.shadowMap.type=M?j.BasicShadowMap:j.PCFShadowMap,z.shadowMap.autoUpdate=!1,z.shadowMap.needsUpdate=!0;let L=Object.values(e.surfaces??{}).some(k=>k.physical||k.layer),_=a&&!e.lighting&&!L&&!w.length,E=new j.DirectionalLight(u.sun||16769211,_?2.38:1.93);E.position.copy(S).add(At(-.65,1,.44).multiplyScalar(I)),E.target.position.copy(S),E.castShadow=!0;let W=I*.63;Object.assign(E.shadow.camera,{left:-W,right:W,top:W,bottom:-W,near:.1,far:I*3}),E.shadow.camera.updateProjectionMatrix(),E.shadow.mapSize.setScalar(a?2048:M?1024:1536),E.shadow.bias=-23e-5,E.shadow.normalBias=.02,E.shadow.radius=1.2;let X=new j.DirectionalLight(9027583,_?2.15:1.34);if(X.position.set(1,.5,-1.2),g.add(E,E.target,X,new j.HemisphereLight(u.sky||12311039,10187931,_?1.74:u.ambient??1.22)),l||p||d){let k=g.children.find(G=>G.isHemisphereLight);if(d||p){let G=d?15790320:16772562;a||(g.background=new j.Color(G)),a||(g.fog=new j.FogExp2(G,(d?.52:.67)/I)),E.color.set(d?16777215:16769976),k.color.set(d?16777215:14085375),k.groundColor.set(d?11184810:15052204),k.intensity=2.1,X.color.set(d?16777215:16768696),X.intensity=.74}else E.color.set(16766411),X.color.set(7453439),k.color.set(12963583),k.groundColor.set(15696883),k.intensity=1.62,a||(g.fog=new j.FogExp2(6570149,.59/I)),z.shadowMap.type=j.BasicShadowMap}let ie=Ya(),fe=new Map,ye=new Map((e.animation??[]).map(([k,...G])=>[k,G])),ge=new Map,be=(k,G,N,J,ae,re)=>{let Z=J+":"+re;ge.has(Z)||ge.set(Z,new j.SpriteMaterial({map:ie,color:J,blending:j.AdditiveBlending,opacity:re,depthWrite:!1,fog:!1}));let V=new j.Sprite(ge.get(Z));return V.position.set(k,G,N),V.scale.setScalar(ae),g.add(V),V},pe=0;for(let[k,[G,N,J,ae,re,Z,V,ze,se=0,_e=0,We=0]]of e.objects.entries()){let $=e.materials[N],[ue,we=0,Ce=1]=typeof $=="string"?[$]:$,at=e.surfaces?.[N],Ze=b?.skins.get(k),lt=Ze?k:G+"|"+we+"|"+Ce+"|"+JSON.stringify(at);fe.has(lt)||fe.set(lt,{shape:G,e:we,o:Ce,surf:at,skin:Ze,items:[]});let _o=new j.Color(ue),Ct={x:J,y:ae,z:re,w:Z,h:V,d:ze,a:se,b:_e,f:We,col:_o,i:k};fe.get(lt).items.push(Ct),!(a&&Qe(o))&&we>.35&&pe<(M?55:160)&&Math.max(Z,V,ze)>.145&&(Ct.halo=be(J,ae,re,ue,Math.max(.65,Math.min(4,Math.max(Z,V,ze)*3.7)),.29),pe++)}let xe=[],Q=new j.Box3,ne=new Map,ee=new j.Object3D,me=(k,G,{x:N,y:J,z:ae,w:re,h:Z,d:V,a:ze,b:se,f:_e},We=0,$=0)=>{ee.position.set(N,J+$,ae),ee.rotation.set(ze,se+We,_e),ee.scale.set(re,Z,V),ee.updateMatrix(),k.setMatrixAt(G,ee.matrix)};for(let{shape:k,e:G,o:N,surf:J,skin:ae,items:re}of fe.values()){if(!C[k])throw Error("Missing Sculta shape "+k);let Z=ae?.geometry??C[k],V=e.slots?.[k],ze=V?V.map($=>{let ue=e.materials[$],[we,Ce=0,at=1]=typeof ue=="string"?[ue]:ue,Ze=e.surfaces?.[$];return D.material(Ze,!!Z.attributes.color,Ce,at,!0,!!Z.attributes.uv&&Ze?.uv!==!1,we,oo(e.style,k,$),ae?null:k)}):D.material(J,!!Z.attributes.color,G,N,!!Z.userData.custom,!!Z.attributes.uv&&(!J||J.uv!==!1),16777215,null,ae?null:k),se=new j.InstancedMesh(Z,ze,re.length),_e=new j.Box3;se.userData.objectIndices=re.map($=>$.i),V||(se.userData.surfaceKind=J?.kind);let We=V?ze.every($=>$.transmission>.5):ze.transmission>.5;se.castShadow=N>=1&&G<.5&&!We,se.receiveShadow=!0;for(let[$,ue]of re.entries())if(me(se,$,ue),V||se.setColorAt($,ue.col),b?.bind(se,$,ue),ye.has(ue.i)){let we=ye.get(ue.i);xe.push([se,$,ue,...we]),a||(St(Q,Z,ue,we),St(_e,Z,ue,we))}if(!_e.isEmpty()){let $=_e.getBoundingSphere(new j.Sphere);se.computeBoundingSphere(),se.boundingSphere.union($),se.userData.motionBounds=$,ne.set(se,$)}if(Z.index.count&&g.add(se),Z.userData.edges||!Z.index.count){if(re.length>192)throw Error("Line instance budget exceeded");let $=new j.BufferGeometry;$.setAttribute("position",Z.attributes.position),Z.userData.edges&&$.setIndex(new j.BufferAttribute(Z.userData.edges,1));for(let[ue,we]of re.entries()){let Ce=Z.userData.edges?new j.LineSegments($,new j.LineBasicMaterial({color:we.col})):new j.Points($,new j.PointsMaterial({color:we.col,size:.025}));Ce.userData.objectIndex=we.i,se.getMatrixAt(ue,Ce.matrix),Ce.matrixAutoUpdate=!1,we.line=Ce,g.add(Ce)}}}b?.addTo(g,D);for(let k of w)g.add(k);let U=e.lights.map(([k,G,N,J,ae,re])=>({pos:At(k,G,N),hex:J,i:ae,d:re})),Pe=U.slice(0,a?Ne.reflections.maxLights:M?3:5).map(()=>new j.PointLight);for(let k of Pe)g.add(k);let Ae=a?null:Po(g,Y,Q,b?.actors),Se=(k=0,G)=>{for(let[N,J,ae,re,Z,V]of xe)me(N,J,ae,re==="spin"?k*Z:0,re==="bob"?Math.sin(k*Z)*V:0),N.instanceMatrix.needsUpdate=!0,ae.line&&(N.getMatrixAt(J,ae.line.matrix),ae.line.matrixWorldNeedsUpdate=!0);b&&(b.update(k,G),z.shadowMap.needsUpdate=!0);for(let[N,J]of ne)N.boundingSphere||(N.computeBoundingSphere(),N.boundingSphere.union(J));D.time.value=k,B?.(Y.position),a||U.sort((N,J)=>N.pos.distanceToSquared(Y.position)-J.pos.distanceToSquared(Y.position)),Pe.forEach((N,J)=>{let ae=U[J];N.position.copy(ae.pos),N.color.set(ae.hex),N.intensity=ae.i,N.distance=ae.d}),Ae?.()},Te=a&&o===Ne.reflections.preset?f(g,z,e):null,qe=(k=0,G,N)=>{Se(k,N),!a&&e.style?.framing&&Je(Y,e.spawn,e.style.framing[1]),Te?.update(z,Y,g,k),z.render(g,Y)};a&&(z.setSize(s,s),Y.position.set(Math.sin(H)*Math.cos(q),Math.sin(q),Math.cos(H)*Math.cos(q)).multiplyScalar(2*I).add(S),Y.lookAt(S));let Oe={shapes:x.map(k=>({name:k.name,vertices:k.position.length/3,triangles:k.index.length/3,materials:C[k.name].userData.groups,channels:Object.keys(C[k.name].attributes),edges:(k.edges?.length??0)/2,fuel:k.fuel})),nodes:[]};h?.traverse(k=>Oe.nodes.push({name:k.name,parent:k.parent?.name,material:k.material?.name,attributes:k.geometry&&Object.keys(k.geometry.attributes)}));let Ee=(k,G)=>kt(de,k,G),de={s:g,r:z,c:Y,generalCinematic:T,draw:qe,update:Se,details:Oe,cast:b,hitAt:Ee,walkPoint:So,pick:(k,G)=>Ao(de,e,k,G),reactAt(k,G,N,J){if(!b?.interactive)return!1;let ae=Ee(k,G);return ae?b.react(ae,N,J):!1},dispose(){Te?.dispose(),g.traverse(k=>{k.geometry?.dispose(),Array.isArray(k.material)?k.material.forEach(G=>G.dispose()):k.material?.dispose(),k.isInstancedMesh&&k.dispose()});for(let k of Object.values(C))k.dispose();D.dispose(),ie.dispose(),E.shadow.dispose(),z.dispose(),z.forceContextLoss()}};if(Qe(o)&&Pt(de,e),o==="cinematic"&&(a?_||(ft(g,z,u,e.style.treatment==="playhouse"),g.fog=null):Ot(de,e,n)),!_){let k=de.dispose,G=Vt(de,e,L);de.lighting=G;let N;de.draw=(J,ae,re=!1,Z)=>re&&!a?(N??=Ht(de,e),N.draw(J,Z)):(N&&de.pickOverride&&(de.pickOverride=null,delete de.primary),G.render(J,ae,Z)),de.dispose=()=>{N?.dispose(),G.dispose(),a&&g.environment?.dispose(),k()}}if(n)try{let k=await n.prepare(de,e,t);t?.throwIfAborted();let G=de.draw;de.draw=(N,...J)=>(k(N),G(N,...J))}catch(k){throw de.dispose(),k}return a&&de.draw(r),de}export{Ka as composeVisit};
