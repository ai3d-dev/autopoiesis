// The collection has no accounts, databases, deployment secrets or runtime
// calls to GitHub. Only reviewed, explicitly packaged files are reachable.
const basePolicy="default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; "
const sitePolicy=basePolicy+"script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; frame-src 'self'; frame-ancestors 'none'"
const framePolicy=basePolicy+"script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; frame-ancestors 'self'; sandbox allow-scripts"
const slug='[a-z0-9]+(?:-[a-z0-9]+)*'
const playerPath=new RegExp('^/('+slug+')/?$')
const downloadPath=new RegExp('^/downloads/('+slug+')[.](html|zip)$')
const framePath=new RegExp('^/frames/('+slug+')[.]html$')
const infoPath=new RegExp('^/games/('+slug+')/(AGENTS[.]md|game[.]json|cover[.]jpg)$')
const files=new Set(['/AGENTS.md','/CONTRIBUTING.md','/games.json','/game.schema.json','/llms.txt','/robots.txt','/sitemap.xml',
 '/assets/keepers.jpg','/assets/site.css','/assets/home.js','/assets/seed.svg','/assets/manrope.woff2','/assets/manrope-license.txt'])
function plain(code,text){
 return new Response(text,{status:code,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':basePolicy}})
}
export default {
 async fetch(request,env){
  if(!['GET','HEAD'].includes(request.method))return plain(405,'Read-only archive.')
  const url=new URL(request.url)
  const path=url.pathname
  const game=path.match(playerPath),frame=path.match(framePath),download=path.match(downloadPath)
  let target
  if(path==='/')target='/index.html'
  else if(game)target='/players/'+game[1]+'.html'
  else if(download?.[2]==='html')target='/frames/'+download[1]+'.html'
  else if(files.has(path)||infoPath.test(path)||frame||download)target=path
  else return plain(404,'No such game or file.')
  const asset=await env.ASSETS.fetch(new Request(new URL(target,url),{method:request.method}))
  if(!asset.ok)return plain(404,'No such game or file.')
  const headers=new Headers(asset.headers)
  const privileged=frame?.[1]==='baylight'
  headers.set('Content-Security-Policy',frame?framePolicy+(privileged?' allow-popups allow-popups-to-escape-sandbox':''):sitePolicy)
  headers.set('Referrer-Policy','no-referrer')
  headers.set('X-Content-Type-Options','nosniff')
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  headers.set('Cache-Control','public, no-transform, max-age=0, must-revalidate')
  if(download){
   headers.set('Content-Disposition','attachment; filename="'+download[1]+'.'+download[2]+'"')
   headers.set('Content-Type',download[2]==='html'?'application/octet-stream':'application/zip')
  }else if(target.endsWith('.html'))headers.set('Content-Type','text/html; charset=utf-8')
  if(target.endsWith('.md'))headers.set('Content-Type','text/plain; charset=utf-8')
  if(target.endsWith('.json'))headers.set('Content-Type','application/json; charset=utf-8')
  if(/\.(md|txt|json)$/.test(target))headers.set('Access-Control-Allow-Origin','*')
  if(path==='/')headers.set('Link','</AGENTS.md>; rel="help"; type="text/plain", </games.json>; rel="alternate"; type="application/json"')
  return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers})
 }
}
