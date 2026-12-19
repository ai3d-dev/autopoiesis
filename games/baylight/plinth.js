import * as T from 'three'
import {sample} from './chisel.js'

const {PI,cos,sin,pow}=Math
const tau=2*PI

// A repeating mipmapped field keeps both the flecked stone and the incised
// lines on the castings attached to them as the camera moves.
function casting(){
 const bytes=new Uint8Array(128*128*4)
 let state=34187
 for(let i=0;i<bytes.length;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  bytes[i]=state>>>24
 }
 const grain=new T.DataTexture(bytes,128,128)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter
 grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=true
 grain.needsUpdate=true
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{grain:{value:grain}},
  vertexShader:`
    attribute vec3 finish;
    varying vec3 stone, n, eye, f;
    varying vec2 st;
    void main(){
      stone=position;
      st=uv;
      f=finish;
      n=(normalMatrix*normal)*mat3(viewMatrix);
      eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D grain;
    varying vec3 stone, n, eye, f;
    varying vec2 st;

    float gleam(vec3 ray, vec3 source, float focus){
      return pow(max(0.,dot(ray,normalize(source))),focus);
    }
    void main(){
      vec2 p=f.x<.5 ? st : stone.xy+stone.z*vec2(.58,-.73);
      vec4 cloud=texture2D(grain,p*.086);
      vec4 flake=texture2D(grain,p*.39+cloud.rg*.014);
      vec4 pit=texture2D(grain,p*1.32);
      float micro=dot(pit.rg-.5,vec2(.63,.37));
      float age=.45*cloud.b+.24*flake.g+.31*pit.b;
      float wear=f.y+.49*(flake.a-.5)+.44*micro;
      float light=f.z;
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
      vec3 E=normalize(eye);
      vec3 tint;
      float gloss;
      if(f.x<.5){
        // Flecks of mica and broad patches of warm stone in the cut basalt.
        float mica=smoothstep(.54,.85,.58*pit.r+.29*flake.r+.13*cloud.r);
        tint=vec3(.044,.045,.063)*(.34+.56*cloud.a+.9*age+.38*flake.a)+vec3(.193,.129,.089)*mica;
        tint+=f.y*vec3(.094,.072,.059);
        N=normalize(N+.17*(pit.rgb-.5));
        gloss=.015+.16*mica+.043*f.y;
      }else{
        bool wave=f.x<1.5;
        float verdigris=0.;
        if(f.x<2.5){
          // UVs run along the flow of the bronze and up the stems of the kelp.
          vec4 stria=texture2D(grain,st+cloud.ba*.009);
          wear+=.5*(stria.b-.5);
          N=normalize(N+.19*(stria.rgb-.5));
          verdigris=smoothstep(.31,.69,.9*age+.41*(1.-wear)+(wave ? .014 : -.31));
          light*=.56+.78*stria.g;
        }
        wear=clamp(wear,0.,1.);
        vec3 bronze=mix(vec3(.056,.032,.025),vec3(.53,.285,.083),wear*wear);
        tint=mix(bronze,vec3(.032,.12,.1)*(.61+age),verdigris);
        N=normalize(N+.23*(pit.rgb-.5));
        float chips=smoothstep(.62,.84,.48*pit.r+.36*flake.g+.16*cloud.r);
        tint+=vec3(.59,.29,.066)*chips*wear;
        gloss=(.25+.78*wear)*(.64+.56*flake.g+.61*chips);
      }
      vec3 R=reflect(-E,N);
      float rim=pow(max(0.,1.-abs(dot(N,E))),3.);
      float sky=smoothstep(-.03,.93,R.y);
      vec3 key=vec3(-.8,.34,-.74);
      vec3 reflection=vec3(.22,.28,.38)*sky;
      reflection+=vec3(1.6,1.28,1.03)*(gleam(R,key,17.)+3.6*gleam(R,key,80.));
      reflection+=vec3(.8,.89,1.15)*gleam(R,vec3(.28,.72,-.37),13.);
      reflection+=vec3(1.,.56,.28)*gleam(R,vec3(.58,.22,.31),21.);
      reflection+=vec3(.16,.09,.041)*gleam(R,vec3(.88,-.25,.04),8.);
      reflection+=vec3(.61,.47,.35)*gleam(R,vec3(-.49,.61,.34),23.);
      reflection+=vec3(.81,.56,.35)*gleam(R,vec3(.69,-.11,-.51),19.);
      vec3 col=tint*(vec3(.22,.23,.29)+max(0.,N.y)*vec3(.24,.32,.41));
      col+=gloss*(vec3(.129)+1.29*tint+rim*.62)*reflection;
      col+=rim*gloss*vec3(.14,.17,.23);
      gl_FragColor=vec4(col*light,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
}

let finish
export function makePlinth(left){
 const root=new T.Group()
 root.name='Kelp and breaking swells'
 root.position.set(-1.39,left?-1.78:-1.90,0)
 // Batch all surfaces per pillar. The finish channel selects the cut stone
 // (0), wave (1), kelp (2) or inlay (3), followed by wear and occlusion.
 const positions=[],uv=[],surface=[],indices=[],seams=[]
 function point(x,y,z,kind,wear,ao,u=0,v=0){
  positions.push(x,y,z)
  surface.push(kind,wear,ao)
  uv.push(u,v)
 }
 function grid(rows,cols,buildRow,closed=true){
  for(let i=0;i<=rows;i++){
   const start=positions.length/3
   if(closed)seams.push([start,start+cols])
   const row=buildRow(i/rows,i)
   for(let j=0;j<=cols;j++){
    row(j/cols)
    if(i&&j){
     const k=start+j
     indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
    }
   }
  }
 }

 // Recessed bands and small bevels catch the light above and below the frieze.
 // Run the shaft below street level even on the taller portrait crop.
 const drum=[
  [.798,-23.7,0,.73],[.798,-.324,0,.82],[.798,-.289,.07,.39],[.853,-.284,.16,.5],
  [.862,-.274,.48,1],[.862,-.131,0,1],[.875,-.13,.26,.65],[.883,-.124,.5,1],
  [.883,-.077,.08,1],[.874,-.069,.88,1],[.819,-.069,.33,.85],[.812,-.057,.35,.77],
  [.812,-.018,0,.67],[.802,0,.35,.7],[.65,0,.22,.44],[.001,0,.04,.18]
 ]
 function cylinder(a,y,r,...args){point(sin(a)*r,y,cos(a)*r,...args)}
 grid(drum.length-1,96,(_,i)=>{
  const [r,y,wear,ao]=drum[i]
  return v=>cylinder(tau*v-PI,y,r,0,wear,ao,5*v,y-r)
 })
 const edge=[[-.012,.861,.5],[-.007,.868,.97],[.007,.868,.82],[.012,.861,.79]]
 grid(3,144,(_,i)=>v=>{
  const a=tau*v,[dy,r,wear]=edge[i]
  const y=-.203+.038*sin(a*4-.7)+.011*sin(a*7+1.7)
  cylinder(a,y+dy,r,3,wear,1)
 })

 // Each row defines both shores of a horizontal slice, the centre depth and
 // half-width. Folding the top sections down turns the crest over the trough.
 function breaker(sections,rows,cols,phase){
  grid(rows,cols,u=>{
   const [x0,y0,x1,y1,z,r,ao]=sample(sections,u)
   return v=>{
    const a=v*tau,b=a+.12*sin(u*8+phase+a*3)+u*.35
    const ridge=cos(b*14+phase)+.43*cos(b*26+u*7)
    const scale=1+.046*ridge+.09*sin(5*b+3*u)+.044*sin(b*8-4*u)
    const t=.5+.5*cos(a)*scale
    const fold=sin(u*PI)*sin(a*3.0+phase)
    const x=x0+(x1-x0)*t+.023*fold
    const y=y0+(y1-y0)*t+.023*fold+.036*u**4*sin(4*b+phase)
    const wear=.27+.41*ridge+.37*u+.4*u**4
    point(x,y,z+r*sin(a)*scale,1,wear,ao,u*.17,b*2/tau)
   }
  })
 }
 const roll=left ? 0 : -.075
 breaker([
  [-.59,-.05,.721,-.07,-.07,.44,.25],
  [-.51,.28,.651,.127,-.062,.51,.51],
  [-.31,.5,.544,.32,-.033,.483,.63],
  [.008,.758,.528,.47,-.025,.368,.68],
  [.318,.921+roll,.563,.639+roll,-.023,.309,.82],
  [.577,.991+roll,.66,.725+roll,-.028,.258,.93],
  [.786,.963+roll,.756,.751+roll,-.048,.189,1],
  [.896,.887+roll,.792,.763+roll,-.064,.102,1],
  [.91,.764+roll,.829,.731+roll,-.06,.054,.91],
  [.857,.704+roll,.828,.715+roll,-.073,.024,.88],
  [.816,.713+roll,.816,.714+roll,-.077,.001,.81]
 ],40,56,left?1:2)
 breaker([
  [-.49,-.054,.482,-.07,.29,.327,.29],
  [-.41,.172,.463,.106,.264,.36,.51],
  [-.214,.361,.397,.241,.298,.297,.69],
  [.042,.636,.412,.386,.293,.236,.79],
  [.347,.798,.447,.494,.243,.198,.93],
  [.566,.79,.519,.529,.257,.181,1],
  [.718,.739,.608,.534,.267,.118,1],
  [.76,.607,.671,.537,.272,.064,1],
  [.717,.503,.669,.509,.257,.042,.89],
  [.664,.526,.662,.527,.246,.001,.77]
 ],34,46,left?2:3)
 breaker([
  [-.327,-.04,.453,-.05,.437,.218,.29],
  [-.173,.158,.279,.055,.452,.185,.53],
  [.015,.411,.22,.131,.449,.173,.76],
  [.261,.412,.244,.199,.43,.126,.95],
  [.452,.337,.324,.193,.413,.103,1],
  [.449,.21,.376,.16,.41,.057,.85],
  [.391,.141,.369,.156,.4,.023,.76],
  [.348,.157,.348,.157,.395,.001,.74]
 ],21,26,1)

 breaker([
  [-.37,.112,.33,.086,.344,.139,.47],
  [-.114,.325,.219,.244,.431,.103,.75],
  [.109,.593,.252,.366,.468,.085,.88],
  [.282,.644,.302,.528,.436,.076,.95],
  [.49,.62,.395,.471,.421,.08,1],
  [.478,.488,.408,.439,.395,.057,.9],
  [.395,.434,.377,.452,.377,.022,.76],
  [.37,.46,.37,.46,.371,.001,.73]
 ],25,28,left?1:2)

 // Receding water wraps around the hollow of the leading wave.
 breaker([
  [.168,-.029,.735,-.018,.198,.207,.46],
  [.173,.151,.708,.068,.202,.215,.67],
  [.269,.317,.553,.122,.219,.189,.76],
  [.308,.478,.467,.243,.241,.137,.58],
  [.375,.57,.468,.396,.264,.109,.53],
  [.514,.573,.525,.514,.277,.069,.49]
 ],16,32,2)

 // The back feet press into a lower pair of swells. These continue all
 // the way to the stone, supporting the weight even in profile.
 for(const side of [-1,1]){
  breaker([
   [-.585,-.036,.198,-.034,.33*side,.237,.29],
   [-.524,.14,.11,.057,.383*side,.19,.49],
   [-.392,.33,.073,.116,.424*side,.166,.62],
   [-.194,.426,.125,.243,.424*side,.158,.59],
   [.066,.458,.161,.289,.451*side,.132,.57],
   [.24,.402,.193,.275,.467*side,.102,.76],
   [.264,.291,.209,.246,.46*side,.065,.79],
   [.204,.237,.198,.25,.443*side,.003,.69]
  ],23,28,side)
 }
 // Roll the molten tips of the cast and give each finger its own drip.
 function strand(rows,steps,sides,kind,bright){
  const axis=new T.Vector3(0,0,1),tangent=new T.Vector3(),binormal=new T.Vector3(),p=new T.Vector3()
  grid(steps,sides,u=>{
   const [x,y,z,r]=sample(rows,u)
   tangent.fromArray(sample(rows,Math.min(1,u+.001))).sub(p.fromArray(sample(rows,Math.max(0,u-.001)))).normalize()
   binormal.crossVectors(tangent,axis).normalize()
   axis.crossVectors(binormal,tangent)
   return v=>{
    p.set(x,y,z).addScaledVector(axis,r*cos(v*tau)).addScaledVector(binormal,r*sin(v*tau))
    point(p.x,p.y,p.z,kind,bright+.19*sin(3*tau*v),.8+.18*u,.26*u,v)
   }
  })
 }
 for(const [x,y,z,k] of [
  [.888,.824+roll,-.007,1],[.787,.858+roll,.061,.79],[.725,.61,.312,.77],
  [.55,.719,.359,.58],[.458,.246,.444,.65],[.427,.547,.46,.51]
 ]){
  const tip=rows=>rows.map(([a,b,c,r])=>[x+k*a,y+k*b,z+k*c,k*r])
  strand(tip([[-.364,.021,.05,.001],[-.269,.097,.068,.022],[-.137,.129,.069,.024],[-.059,.077,.073,.034],[.012,-.009,.06,.023],[.02,-.079,.037,.018],[.007,-.099,.035,.024],[-.018,-.107,.035,.001]]),20,9,1,.85)
  strand(tip([[-.227,.06,-.044,.001],[-.159,.124,-.03,.023],[-.062,.121,-.055,.018],[.018,.086,-.069,.031],[.058,.033,-.072,.023],[.066,.003,-.057,.012],[.054,-.03,-.061,.023],[.038,-.044,-.061,.001]]),17,9,1,.75)
 }

 // Kelp grows around the shaft in cylindrical coordinates. The midrib lifts
 // clear of the ruffled edges. The line along it is a separate raised casting.
 const direction=left ? .34 : .13
 function polar(a,y,h){
  return [sin(a+direction)*(.8+h),y,cos(a+direction)*(.8+h)]
 }
 function stalk(rows,w){
  strand(rows.map(([a,y,h,r])=>[...polar(a,y,h),r]),23,8,2,w)
 }
 stalk([[-1.03,-1.9,.007,.005],[-.88,-1.38,.013,.04],[-.61,-.87,.028,.03],[-.279,-.614,.047,.024],[.006,-.486,.04,.015],[.24,-.398,.061,.004]],.64)
 stalk([[-.56,-.814,.026,.018],[-.234,-.705,.022,.017],[.125,-.578,.035,.011],[.45,-.468,.024,.003]],.49)
 stalk([[-.84,-1.23,.024,.022],[-.61,-.683,.018,.02],[-.527,-.45,.021,.011],[-.34,-.287,.064,.004]],.51)
 function blade(rows,width,phase){
  const rib=[]
  grid(32,10,(u,i)=>{
   const [a,y,h]=sample(rows,u)
   const [a0,y0]=sample(rows,Math.max(0,u-.003))
   const [a1,y1]=sample(rows,Math.min(1,u+.003))
   const dir=Math.atan2(y1-y0,.83*(a1-a0))
   const breadth=width*pow(Math.max(.004,sin(u*PI)),.83)
   const ruffle=sin(5*PI*u+phase)
   if(i%2===0)rib.push([...polar(a,y,h+.22*breadth),.001+.005*sin(PI*u)])
   return v=>{
    const offset=v*2-1,edge=Math.abs(offset)
    const w=offset*breadth*(1+.21*ruffle*offset)
    const lift=h+breadth*(.2*(1-edge)+offset*ruffle*.44+.16*edge*edge)
    const p=polar(a-w*sin(dir)/.83,y+w*cos(dir),lift)
    const wear=.38+.38*edge**5+.37*cos(PI*8*offset)**8
    point(...p,2,wear,.69+.27*edge,u*.094,v*.46)
   }
  },false)
  strand(rib,19,6,3,.82)
 }
 blade([[-.224,-.583,.05],[.105,-.4,.069],[.52,-.337,.088],[.84,-.234,.077]],.089,1)
 blade([[-.284,-.722,.043],[.105,-.6,.063],[.35,-.494,.047],[.801,-.448,.043]],.059,3)
 blade([[.313,-.369,.069],[.633,-.539,.076],[.821,-.653,.074],[1.12,-.943,.034]],.068,2)
 blade([[-.584,-.752,.033],[-.468,-.472,.038],[-.322,-.294,.075],[-.183,-.213,.083]],.052,3)
 blade([[-.719,-1.13,.043],[-.788,-.813,.068],[-.682,-.678,.071],[-.59,-.494,.046]],.064,1)
 blade([[-.618,-.918,.031],[-.302,-.869,.046],[-.08,-.722,.068],[.153,-.665,.054]],.062,3)
 blade([[-.851,-1.607,.03],[-.616,-1.299,.049],[-.184,-1.107,.061],[.125,-.899,.027]],.077,2)
 for(const [a,y] of [[-.186,-.551],[-.482,-.792],[-.668,-1.007]]){
  stalk([[a-.099,y-.105,.033,.001],[a-.037,y-.046,.048,.014],[a,y,.056,.046],[a+.041,y+.038,.063,.037],[a+.069,y+.057,.063,.001]],.7)
 }

 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 mesh.setAttribute('finish',new T.Float32BufferAttribute(surface,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(indices)
 mesh.computeVertexNormals()
 const n=mesh.getAttribute('normal'),sum=new T.Vector3(),last=new T.Vector3()
 for(const [i,j] of seams){
  sum.fromBufferAttribute(n,i).add(last.fromBufferAttribute(n,j)).normalize()
  n.setXYZ(i,sum.x,sum.y,sum.z)
  n.setXYZ(j,sum.x,sum.y,sum.z)
 }
 finish??=casting()
 root.add(new T.Mesh(mesh,finish))
 return root
}
