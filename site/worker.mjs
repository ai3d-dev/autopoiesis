// The collection has no accounts, databases, deployment secrets or runtime
// calls to GitHub. Only reviewed, explicitly packaged files are reachable.
import {starterArchive,starterFiles} from './create.mjs'
import {demoFiles} from './demo.mjs'
import {filmPages,previewImages} from './previews.mjs'
const artwork=new Set(previewImages.values())
const screenings=new Map()
for(const [slug,path] of filmPages){
 const target='/watch/'+slug+'.html'
 screenings.set(path,target)
 screenings.set(path.slice(0,-1),target)
}
const basePolicy="default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; "
const sitePolicy=basePolicy+"script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; frame-src 'self'; frame-ancestors 'none'"
const gamePolicy=basePolicy+"script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; "
const framePolicy=gamePolicy+"frame-ancestors 'self'; sandbox allow-scripts"
// Only reviewed games can appear in a chat host. Keep the ordinary player
// same-site and omit its popup and download privileges from the embed.
const embeds=new Map([['/embed/baylight.html','/frames/baylight.html']])
const embedPolicy=gamePolicy+"frame-ancestors 'self' https://worldneverends.com https://chatgpt.com https://*.chatgpt.com https://*.oaiusercontent.com https://claude.ai https://*.claude.ai https://*.claudeusercontent.com https://*.claudemcpcontent.com; sandbox allow-scripts"
const slug='[a-z0-9]+(?:-[a-z0-9]+)*'
const playerPath=new RegExp('^/('+slug+')/?$')
const downloadPath=new RegExp('^/downloads/('+slug+')[.](html|zip)$')
const framePath=new RegExp('^/frames/('+slug+')[.]html$')
const infoPath=new RegExp('^/games/('+slug+')/(AGENTS[.]md|game[.]json|cover[.]jpg)$')
const starterPaths=new Set(starterFiles.map(name=>'/create/'+name))
const files=new Set(['/AGENTS.md','/CONTRIBUTING.md','/games.json','/game.schema.json','/llms.txt','/robots.txt','/sitemap.xml',
 '/assets/keepers.jpg','/assets/site.css','/assets/home.js','/assets/seed.svg','/assets/manrope.woff2','/assets/manrope-license.txt'])
function plain(code,text){
 return new Response(text,{status:code,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':basePolicy}})
}
// Stop reading as soon as the requested bytes arrive. In particular, a
// browser's initial two-byte probe must not buffer the entire movie.
async function readBytes(body,start,end){
 const reader=body.getReader()
 const bytes=new Uint8Array(end-start+1)
 let offset=0
 try{
  while(offset<=end){
   const {done,value}=await reader.read()
   if(done)throw Error('Incomplete video asset')
   if(offset+value.byteLength>start){
    bytes.set(value.subarray(Math.max(start-offset,0),end-offset+1),Math.max(offset-start,0))
   }
   offset+=value.byteLength
  }
 }finally{await reader.cancel()}
 return bytes
}
// Some static asset bindings ignore Range. Handle the single byte ranges
// used by video players, keeping the normal bytes=0- request streaming.
async function sliceMovie(asset,range){
 const headers=new Headers(asset.headers)
 const blob=headers.has('Content-Length')?null:await asset.blob()
 const size=blob?.size??Number(headers.get('Content-Length'))
 const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
 const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1
 if(start>end){
  if(!blob)await asset.body.cancel()
  headers.set('Content-Range','bytes */'+size)
  headers.set('Content-Length','0')
  return new Response(null,{status:416,headers})
 }
 let body=asset.body
 if(blob)body=blob.slice(start,end+1)
 else if(start!==0||end!==size-1)body=await readBytes(asset.body,start,end)
 headers.set('Content-Range',`bytes ${start}-${end}/${size}`)
 headers.set('Content-Length',String(end-start+1))
 return new Response(body,{status:206,headers})
}
export default {
 async fetch(request,env){
  if(!['GET','HEAD'].includes(request.method))return plain(405,'Read-only archive.')
  const url=new URL(request.url)
  const path=url.pathname
  const game=path.match(playerPath),frame=path.match(framePath),download=path.match(downloadPath)
  const embed=embeds.get(path)
  let target
  if(path==='/')target='/index.html'
  else if(screenings.has(path))target=screenings.get(path)
  else if(artwork.has(path))target=path
  else if(embed)target=embed
  else if(game)target='/players/'+game[1]+'.html'
  else if(download?.[2]==='html')target='/frames/'+download[1]+'.html'
  else if(files.has(path)||demoFiles.has(path)||infoPath.test(path)||frame||download||starterPaths.has(path)||path===starterArchive)target=path
  else return plain(404,'No such game or file.')
  const upstream=new Request(new URL(target,url),{method:request.method})
  const validator=request.headers.get('If-Range')
  const mediaType=artwork.has(path)?'image/jpeg':demoFiles.get(path)
  const range=mediaType==='video/mp4'&&request.method==='GET'&&
   request.headers.get('Range')?.match(/^bytes=(?!-$)(\d*)-(\d*)$/i)
  if(range&&!validator)upstream.headers.set('Range',range[0])
  let asset=await env.ASSETS.fetch(upstream)
  if(!asset.ok&&!(range&&asset.status===416))return plain(404,'No such game or file.')
  if(range&&asset.status===200&&(!validator||validator===asset.headers.get('Last-Modified')||
   (validator.startsWith('"')&&validator===asset.headers.get('ETag'))))asset=await sliceMovie(asset,range)
  const headers=new Headers(asset.headers)
  const privileged=frame?.[1]==='baylight'
  const policy=frame?framePolicy+(privileged?' allow-popups allow-popups-to-escape-sandbox allow-downloads':''):sitePolicy
  headers.set('Content-Security-Policy',embed?embedPolicy:policy)
  headers.set('Referrer-Policy','no-referrer')
  headers.set('X-Content-Type-Options','nosniff')
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  headers.set('Cache-Control','public, no-transform, max-age=0, must-revalidate')
  if(mediaType){
   headers.set('Content-Type',mediaType)
   if(mediaType==='video/mp4')headers.set('Accept-Ranges','bytes')
  }else if(download||path===starterArchive){
   headers.set('Content-Disposition','attachment; filename="'+path.split('/').at(-1)+'"')
   headers.set('Content-Type',path.endsWith('.html')?'application/octet-stream':'application/zip')
  }else if(starterPaths.has(path)){
   headers.set('Content-Type',path.endsWith('.jpg')?'image/jpeg':path.endsWith('.gz')?'application/octet-stream':'text/plain; charset=utf-8')
  }else if(target.endsWith('.html'))headers.set('Content-Type','text/html; charset=utf-8')
  if(target.endsWith('.md'))headers.set('Content-Type','text/plain; charset=utf-8')
  if(target.endsWith('.json'))headers.set('Content-Type','application/json; charset=utf-8')
  if(/\.(md|txt|json)$/.test(target)||starterPaths.has(path)||path===starterArchive)headers.set('Access-Control-Allow-Origin','*')
  if(path==='/')headers.set('Link','</AGENTS.md>; rel="help"; type="text/plain", </games.json>; rel="alternate"; type="application/json"')
  return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers})
 }
}
