import * as T from 'three'
import {chisel} from './chisel.js'
import {castBronze,halfPearl} from './bronze.js'
import {makePlinth} from './plinth.js'

const hollow={wear:0,ao:.075,tooth:.1}
const edge={wear:.35,ao:.82,green:.06,tooth:.48}
const gold={wear:1,ao:.77,tooth:0}

function faceFrame(left){
 const frame=new T.Matrix4()
 frame.makeRotationFromEuler(new T.Euler(0,left?-.21:-.245,left?-.072:.388,'YXZ'))
 frame.setPosition(left?-.408:-.412,left ? .617:.396,.122)
 return frame
}

function head({frame,loft,oval,sweepPath:stroke},left){
 // The local origin is the bridge of the nose. Turn the nearer cheek out
 // slightly, leaving a clean view of the far whiskers against the sky.
 frame.copy(faceFrame(left))
 // Chin and the cleft separating the whisker pads.
 oval([-.166,-.152,0],[.137,.063,.126],{wear:.19,green:.21,fur:.23},[0,0,.21],28)
 for(const s of [1,-1]){
  const path=(rows,opt=edge,m=8)=>stroke(rows.map(([x,y,z,r])=>[x,y,s*z,r]),(rows.length-1)*5,m,opt)
  oval([-.121,-.058,s*.078],[.141,.099,.113],{wear:.26,tooth:.78,fur:.22},[0,-s*.24,.18],24)
  path([[-.001,-.07,.019,.004],[-.034,-.12,.078,.009],[-.135,-.149,.124,.009],[-.208,-.154,.143,.001]],hollow)
  // Sunken socket, polished inner eye, arched brow and lower lid.
  oval([-.242,.058,s*.211],[.052,.034,.03],hollow,[0,-s*.56,-.19])
  oval([-.232,.059,s*.227],[.039,.031,.028],{wear:0,tooth:.05,ao:.68},[0,-s*.54,-.09])
  oval([-.217,.076,s*.248],[.008,.007,.007],{wear:.85,ao:4,tooth:0},[0,-s*.54,0],10)
  path([[-.38,.117,.234,.001],[-.311,.122,.217,.017],[-.268,.118,.201,.024],[-.224,.107,.187,.019],[-.174,.069,.165,.004]],edge)
  path([[-.316,.053,.253,.002],[-.259,.033,.23,.012],[-.215,.04,.209,.009],[-.185,.059,.176,.002]],edge)
  // The pinna folds back against the skull, with a recessed ear canal.
  oval([-.55,.089,.243*s],[.067,.078,.046],{wear:.1,ao:.72},[s*.37,-s*.29,.34])
  oval([-.54,.096,.268*s],[.042,.053,.03],hollow,[s*.37,-s*.29,.34])
  path([[-.492,.087,.246,.003],[-.503,.145,.246,.016],[-.55,.164,.249,.018],[-.594,.128,.267,.014],[-.586,.078,.276,.007],[-.559,.044,.286,.001]])
  // Fine tapered whiskers emerge at different angles from embossed follicles.
  for(let j=0;j<9;j++){
   const k=(j+.19*Math.sin(4.4*j))/8,a=.021+.095*k
   const x=-.028-.09*k,y=-.097+.086*k+.008*Math.sin(j*8)
   const z=.144+.049*k
   oval([x,y,s*z],[.009,.008,.008],hollow,[0,0,0],8)
   path([[x,y,z,.004],[x-.039,y+.009,.227+.065*k,.0037],
    [x-.088-.151*k,y-.038+.06*k,.282+.12*k,.0036],
    [x-.102-.205*k,y-.233+.205*k,.371+a,.0019]],gold,5)
  }
 }
 // Broad tapered nose with curled nostril edges.
 loft([[-.09,.051,-.09,-.026,.056],[-.032,.061,-.025,-.061,.094],
  [.012,.046,.011,-.052,.087],[.036,.024,.04,-.021,.055],[.044,.006,.044,.003,.002]],
  14,32,{wear:.05,ao:.68,tooth:.31})
 for(const s of [-1,1]){
  oval([.021,.014,s*.06],[.014,.015,.031],hollow,[s*.25,-s*.71,0])
  stroke([[-.006,.013,s*.09,.002],[.017,.029,s*.066,.006],[.033,.026,s*.039,.001]],9,6,edge)
 }
 frame.identity()
}

function torso({loft,sweepPath:stroke},left){
 // Rump to nape. Each station describes the dorsal and ventral profiles,
 // the lateral half-width and the shift of the spine towards the viewer.
 const back=left?[
  [-1.83,-1.61,-1.79,-1.6,.05,0],
  [-2.03,-1.47,-1.41,-1.48,.316,0],
  [-2.02,-1.16,-1.095,-1.25,.429,0],
  [-1.845,-.72,-.896,-.91,.443,.008],
  [-1.47,-.46,-.72,-.57,.381,.022],
  [-1.38,-.26,-.672,-.295,.374,.025],
  [-1.436,.018,-.743,.001,.412,.025],
  [-1.491,.265,-.821,.112,.365,.015],
  [-1.418,.565,-.845,.168,.334,.007],
  [-1.264,.737,-.839,.244,.322,.002]
 ]:[
  [-1.824,-1.8,-1.815,-1.798,.018,0],
  [-2.078,-1.668,-1.448,-1.598,.28,0],
  [-2.074,-1.235,-1.17,-1.392,.406,0],
  [-1.888,-.801,-.929,-1.153,.441,.015],
  [-1.631,-.531,-.745,-.97,.436,.023],
  [-1.43,-.43,-.64,-.726,.425,.026],
  [-1.333,-.28,-.712,-.49,.38,.015],
  [-1.242,-.083,-.785,-.387,.335,.005],
  [-1.147,.064,-.853,-.25,.29,.002]
 ]
 // Continue the spine all the way through the cheek without a neck seam.
 const frame=faceFrame(left)
 const skull=[
  [-.61,.172,left?-.387:-.536,-.338,.311],[-.455,.217,left?-.341:-.391,-.286,.311],
  [-.315,.194,-.315,-.238,.28],[-.216,.125,-.212,-.197,.224],
  [-.139,.075,-.111,-.153,.174],[-.067,.062,-.045,-.098,.13],
  [-.013,.018,-.013,-.038,.043],[-.006,0,-.006,-.002,.002]
 ]
 const body=back.map(row=>[...row,0,0])
 for(const [x,y,X,Y,r] of skull){
  const a=new T.Vector3(x,y,0).applyMatrix4(frame)
  const b=new T.Vector3(X,Y,0).applyMatrix4(frame)
  const side=new T.Vector3(0,0,r).applyMatrix4(frame).sub(new T.Vector3().setFromMatrixPosition(frame))
  body.push([a.x,a.y,b.x,b.y,side.z,(a.z+b.z)/2,(a.z-b.z)/2,side.x])
 }
 loft(body,116,96,{fur:.81,flow:.43,coatEnd:.68,ao:(t,u)=>.63+.35*Math.min(1,t*3)+.05*u,green:.18})
 const y=left?-1.78:-1.90
 // A muscular tail leaves the sacrum, curves around the outside of the
 // pedestal and rests along the front lip. Flatten the underside at contact.
 stroke([
  [-1.76,y+.726,-.073,.187,.167],[-1.957,y+.576,-.021,.229,.198],
  [-2.126,y+.357,.134,.204,.198],[-2.154,y+.194,.324,.176,.169],
  [-2.01,y+.153,.542,.157,.151],[-1.691,y+.121,.688,.126,.137],
  [-1.37,y+.092,.733,.095,.104],[-1.09,y+.066,.672,.067,.088],
  [-.874,y+.037,.532,.038,.046],[-.827,y+.022,.461,.003,.002]
 ],54,44,{fur:.67,flow:.18,ao:(t,u)=>.78+.21*u,green:.16})
 for(const s of [1,-1]){
  // The folded thigh carries weight onto the long webbed foot.
  const low=left?0:-.135
  stroke([
   [-1.855,-1.515+low,.23*s,.07,.09],[-1.819,-1.323+low,.25*s,.245,.26],
   [-1.707,-1.109+low,.286*s,.306,.321],[-1.536,-.937+low,.306*s,.296,.303],
   [-1.368,-.859+low,.316*s,.243,.253],[-1.26,-.823+low,.277*s,.176,.189],
   [-1.16,-.816+low,.201*s,.025,.025]
  ],34,56,{fur:.86,flow:.34,ao:(t,u)=>.65+.31*t+.08*u})
  stroke([
   [-1.892,y+.375,.301*s,.02,.035],[-1.695,y+.419,.374*s,.127,.137],
   [-1.476,y+.499,.419*s,.126,.17],[-1.304,y+.537,.449*s,.106,.175],
   [-1.168,y+.498,.427*s,.037,.124],[-1.147,y+.47,.421*s,.003,.003]
  ],24,32,{fur:.43,ao:.76,green:.2})
  for(let j=-2;j<=2;j++){
   const z=s*(.431+.065*j),x=-1.075-.024*j*j
   stroke([[-1.357,y+.536,z,.034],[-1.246,y+.559,z,.054],
    [x-.048,y+.492,z,.043],[x,y+.454,z,.006]],12,10,{wear:.085,green:.36,ao:.71,tooth:.64})
  }
 }
}

function reach({sweepPath:stroke},left){
 for(const s of [-1,1]){
  const front=s===1
  const lift=front?0:.12
  const shoulder=left?[
   [-1.4,.249,.128*s,.044,.043],[-1.249,.087,.184*s,.21,.192],
   [-1.04,-.103,.288*s,.24,.212],[-.916,-.259,.329*s,.212,.181],
   [-.764,-.328,.337*s,.202,.173]
  ]:[
   [-1.303,-.502,.084*s,.042,.063],[-1.07,-.543,.114*s,.201,.207],
   [-.926,-.635,.247*s,.223,.2],[-.728,-.664,.29*s,.212,.173],
   [-.546,-.578,.29*s,.18,.16]
  ]
  const forearm=left?[
   [-.563,-.309,.297*s,.166,.158],[-.393,-.252,.245*s,.126,.131]
  ]:[
   [-.456,-.475,.278*s,.156,.139],[-.349,-.334,.213*s,.123,.126]
  ]
  if(!front)for(const station of forearm)station[1]+=.09
  stroke([...shoulder,...forearm,[-.274,-.212+lift,.172*s,.113,.111],
    [-.193,-.165+lift,.139*s,.109,.111],[-.132,-.153+lift,.112*s,.067,.086],
    [-.121,-.126+lift,.11*s,.002,.002]],48,44,
    {fur:.76,flow:.43,ao:t=>(front?1:.61)*(.58+.42*Math.min(1,t*3))})
  // The uppermost digit braces each side. The others curl under the globe.
  for(let i=0;i<5;i++){
   const a=.02+.265*i+lift*5
   const y=-.263*Math.cos(a),z=.263*Math.sin(a)*s
   const x=-.019-.01*Math.abs(i-2)**1.65-(i===4 ? .024 : 0)
   stroke([[-.289,-.191+lift,.158*s,.022],[-.207,-.107+y*.41,.072*s+z*.41,.049],
    [-.128,y*.853,z*.855,.048],[(x-.127)*.5,y*.968,z*.968,.037],
    [x,y,z,.022],[x+.016,y*.991,z*.992,.001]],20,12,
    {wear:.25,green:.096,ao:front ? .86:.57,tooth:.61})
  }
 }
}

function makeOtter(left,light){
 const root=new T.Group()
 root.name=left?'Pearl keeper • offer':'Pearl keeper • receive'
 const sculpt=chisel()
 torso(sculpt,left)
 reach(sculpt,left)
 head(sculpt,left)
 const body=new T.Mesh(sculpt.geometry(),castBronze(left,light))
 body.name='Cast bronze'
 const gem=halfPearl(left,light)
 root.add(makePlinth(left),body,gem)
 return {root,gem}
}

export function makeKeepers(pearlLight){
 const guardians=new T.Group()
 const pearlParts=[]
 // A common axis above the clock keeps the split clear against the sky.
 const line=new T.Vector3(.089,.371,-1).normalize()
 const eye=new T.Vector3(0,14,131)
 const midpoint=eye.clone().addScaledVector(line,2/(1/5+1/11))
 for(const side of [1,-1]){
  const {root,gem}=makeOtter(side===1,pearlLight)
  const d=side===1?5:11
  root.position.copy(eye).addScaledVector(line,d)
  root.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),line)
  root.scale.set(side*d/5,d/5,d/5)
  guardians.add(root)
  pearlParts.push(gem)
 }
 return {guardians,pearlParts,eye,midpoint}
}
