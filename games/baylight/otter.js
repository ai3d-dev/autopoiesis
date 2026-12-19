import * as T from 'three'

// The sawn plane through the pearl is the registration point. Reflect the
// complete statuette in X to make the matching right-hand casting.
export function makeOtter() {
  const root = new T.Group()
  root.name = 'Pearl keeper'
  const bronze = (color, metalness = .38, roughness = .32) =>
    new T.MeshStandardMaterial({color, metalness, roughness, emissive:color, emissiveIntensity:.11})
  const fur = bronze(0x95512e)
  const dark = bronze(0x67301f)
  const gold = bronze(0xe9b660, .52, .24)
  const cream = bronze(0xf3dbb2, .23)
  const green = bronze(0x108882, .34)
  const deep = bronze(0x07404a)
  const ink = bronze(0x160d15, .07, .16)
  const star = new T.MeshBasicMaterial({color:0xfff9d3})
  const glow = new T.MeshBasicMaterial({color:0x70fff7})
  const vector = (...p) => new T.Vector3(...p)
  const shapes = new Map()
  let frame = new T.Matrix4()
  function add(geo, mat, at, rot = [0,0,0]) {
    const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).setPosition(...at)
    geo.applyMatrix4(local.premultiply(frame))
    if (!shapes.has(mat)) shapes.set(mat, [])
    shapes.get(mat).push(geo)
  }
  function oval(mat, at, axes, rot) {
    const n = Math.max(...axes) > .46 ? 48 : Math.max(...axes) > .15 ? 28 : 14
    add(new T.SphereGeometry(1,n,n/2).scale(...axes), mat, at, rot)
  }
  function line(mat, radius, ...points) {
    const path = new T.CatmullRomCurve3(points.map(p => vector(...p)))
    add(new T.TubeGeometry(path, 4 * points.length, radius, 7, false), mat, [0,0,0])
  }
  function ring(mat, radius, tube, at, rot) {
    add(new T.TorusGeometry(radius,tube,8,40),mat,at,rot)
  }

  // Fluted oval base with a miniature tidal sun dial on the front.
  const base = -.97
  function tier(y, h, top, bottom, mat) {
    add(new T.CylinderGeometry(top,bottom,h,48).scale(1,1,.79),mat,[base,y,0])
  }
  tier(-1.368,.064,.743,.754,deep)
  tier(-1.326,.035,.714,.748,gold)
  tier(-1.237,.145,.68,.69,green)
  tier(-1.164,.035,.72,.71,gold)
  tier(-1.131,.044,.687,.72,deep)
  tier(-1.106,.015,.67,.68,gold)
  for (let i = 0; i < 42; i++) {
    const a = i * Math.PI/21
    oval(i%3 === 0 ? gold : deep,
      [base+.685*Math.sin(a),-1.241,.541*Math.cos(a)],[.01,.063,.008],[0,a,0])
  }
  oval(deep,[base,-1.23,.548],[.175,.149,.035])
  ring(gold,.122,.012,[base,-1.23,.577])
  for (let i=0;i<8;i++) {
    const a = i*Math.PI/4
    oval(gold,[base+.071*Math.cos(a),-1.23+.071*Math.sin(a),.584],[.034,.012,.009],[0,0,a])
  }
  oval(glow,[base,-1.23,.58],[.035,.035,.02])

  // Broad tail, haunches, feet and a bib of light fur.
  line(dark,.12,[-1.16,-.62,-.16],[-1.42,-.77,-.18],[-1.56,-.959,.04],[-1.51,-1.008,.27])
  oval(fur,[-1.48,-1.01,.305],[.096,.1,.15],[0,.53,0])
  oval(fur,[-1.025,-.395,0],[.462,.764,.395],[0,0,-.151])
  oval(cream,[-.895,-.375,.157],[.388,.627,.29],[0,.4,-.18])
  for (const side of [-1,1]) {
    const x = -.986 + side*.284
    oval(fur,[x,-.794,.087],[.232,.312,.291],[0,0,-.24*side])
    oval(dark,[x+.022,-1.004,.262],[.181,.097,.252],[0,.12+.24*side,0])
    for (let j=-1;j<=1;j++)
      oval(fur,[x+.047+.064*j,-.987,.445-.022*j*j],[.049,.064,.089],[0,.07*j,0])
  }

  // Two curved forearms cradle the back and underside of the lantern.
  line(dark,.126,[-.715,-.082,-.143],[-.484,-.16,-.216],[-.235,-.031,-.108])
  oval(dark,[-.22,-.023,-.108],[.133,.113,.117])
  line(fur,.14,[-1.221,-.173,.23],[-1.093,-.355,.366],[-.805,-.376,.412],
    [-.496,-.285,.347],[-.256,-.111,.131])
  oval(fur,[-1.186,-.206,.229],[.182,.221,.166],[0,-.3,.42])
  const cuff = [-2.35,.95,0]
  ring(green,.148,.037,[-.496,-.285,.347],cuff)
  ring(gold,.157,.014,[-.53,-.303,.364],cuff)
  ring(gold,.157,.014,[-.462,-.267,.33],cuff)
  oval(dark,[-.227,-.106,.114],[.161,.107,.136],[0,.47,.34])
  for(let i=0;i<3;i++)
    oval(fur,[-.178-.039*i,-.127+.06*i,.102+.042*i],[.091,.039,.063],[0,.22,.19])
  // A narrow patinated collar with twin gold bands.
  for (const [y,major,r,m] of [[.10,.405,.061,green],[.056,.45,.011,gold],[.144,.45,.011,gold]]) {
    add(new T.TorusGeometry(major,r,12,48).scale(1,.904,1),m,[-.939,y,0],[Math.PI/2,0,.06])
  }

  // Slight inquisitive tilt toward the pearl, in the otter's own frame.
  frame.makeRotationFromEuler(new T.Euler(.095,.49,-.14,'YXZ')).setPosition(-.898,.548,.053)
  oval(fur,[0,0,0],[.545,.477,.457])
  oval(cream,[0,-.147,.072],[.529,.34,.416])
  for(const s of [-1,1]) {
    oval(dark,[s*.479,.173,-.028],[.13,.14,.09],[0,.3*s,-.23*s])
    oval(fur,[s*.483,.169,.017],[.118,.127,.082],[0,.3*s,0])
    oval(dark,[s*.492,.169,.065],[.075,.083,.052],[0,.3*s,0])
    oval(gold,[s*.263,.037,.385],[.105,.117,.055],[0,s*.48,0])
    oval(ink,[s*.263,.041,.407],[.093,.104,.067],[0,s*.48,0])
    oval(star,[s*.263-.023,.078,.468],[.025,.025,.018])
    oval(glow,[s*.263+.022,.014,.47],[.011,.011,.009])
    oval(cream,[s*.264,.207,.36],[.068,.021,.021],[0,s*.48,-.18*s])
    oval(cream,[s*.119,-.115,.444],[.188,.135,.126])
    for (let i=-1;i<2;i++) {
      oval(dark,[s*(.195+.029*(i%2)), -.107+i*.043,.55],[.012,.012,.011])
      line(gold,.007,[s*.223,-.104+i*.04,.515],[s*.41,-.1+i*.067,.487],
        [s*(.633-.052*i*i),-.142+i*.115,.41])
    }
    line(dark,.011,[0,-.149,.547],[s*.059,-.19,.542],[s*.135,-.194,.54],[s*.163,-.17,.55])
  }
  oval(ink,[0,-.071,.559],[.116,.074,.058])
  oval(ink,[0,-.106,.554],[.062,.052,.056])
  oval(star,[-.038,-.046,.612],[.025,.009,.006])
  frame.identity()

  const gem = new T.Mesh(
    new T.SphereGeometry(.144,36,18,0,Math.PI*2,0,Math.PI/2).rotateZ(Math.PI/2),
    new T.MeshStandardMaterial({color:0x96fff2,emissive:0x11e4ce,emissiveIntensity:1.1,roughness:.17,side:T.DoubleSide})
  )
  gem.name = 'Half pearl'
  root.add(gem)
  ring(gold,.112,.016,[-.097,0,0],[0,Math.PI/2,0])
  ring(gold,.147,.009,[-.021,0,0],[0,Math.PI/2,0])
  ring(star,.146,.005,[-.005,0,0],[0,Math.PI/2,0])

  // A draw per finish rather than per whisker. All primitives above are indexed.
  for (const [material, parts] of shapes) {
    const positions = [], normals = [], indices = []
    for (const part of parts) {
      const offset = positions.length/3
      positions.push(...part.attributes.position.array)
      normals.push(...part.attributes.normal.array)
      for (const i of part.index.array) indices.push(i+offset)
      part.dispose()
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geo.setIndex(indices)
    root.add(new T.Mesh(geo,material))
  }
  return {root,gem}
}
