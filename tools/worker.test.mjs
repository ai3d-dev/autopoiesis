import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../site/worker.mjs'
import {starterArchive,starterFiles} from '../site/create.mjs'
import {readFileSync} from 'node:fs'
const request=(path,method='GET')=>worker.fetch(new Request('https://autopoiesis.worldneverends.com'+path,{method}),{
 ASSETS:{fetch:async req=>new Response(new URL(req.url).pathname)}
})
test('game and guide routes, downloads and missing paths',async()=>{
 assert.equal(await (await request('/baylight')).text(),'/players/baylight.html')
 assert.equal(await (await request('/baylight/')).text(),'/players/baylight.html')
 assert.match((await request('/games/baylight/AGENTS.md')).headers.get('content-type'),/^text\/plain/)
 assert.match((await request('/downloads/baylight.html')).headers.get('content-disposition'),/attachment/)
 for(const bad of ['/index.html','/players/baylight.html','/games/baylight/main.js','/frames/%2ebad.html'])assert.equal((await request(bad)).status,404)
 assert.equal((await request('/','POST')).status,405)
})
test('a frame cannot inherit the archive origin or open arbitrary windows',async()=>{
 const site=(await request('/')).headers.get('content-security-policy')
 const frame=(await request('/frames/other.html')).headers.get('content-security-policy')
 assert.match(site,/frame-ancestors 'none'/)
 assert.match(frame,/sandbox allow-scripts/)
 assert.doesNotMatch(frame,/allow-same-origin|allow-top-navigation|allow-popups|allow-downloads/)
 const baylight=(await request('/frames/baylight.html')).headers.get('content-security-policy')
 assert.doesNotMatch(baylight,/allow-same-origin|allow-top-navigation/)
 assert.match(baylight,/allow-downloads/)
})
test('only the approved app embed can appear inside a chat host',async()=>{
 const res=await request('/embed/baylight.html')
 assert.equal(await res.text(),'/frames/baylight.html')
 const csp=res.headers.get('content-security-policy')
 assert.ok(csp.includes('https://chatgpt.com'))
 assert.match(csp,/default-src 'none'/)
 assert.match(csp,/sandbox allow-scripts/)
 assert.doesNotMatch(csp,/allow-popups|allow-same-origin|allow-forms|allow-downloads|allow-top-navigation/)
 assert.equal((await request('/embed/other.html')).status,404)
 assert.equal((await request('/embed/baylight.html','POST')).status,405)
 assert.doesNotMatch((await request('/frames/baylight.html')).headers.get('content-security-policy'),/chatgpt/)
})
test('only reviewed Create files are reachable and all source is inert',async()=>{
 for(const file of starterFiles){
  const path='/create/'+file
  const res=await request(path)
  assert.equal(await res.text(),path)
  assert.equal(res.headers.get('access-control-allow-origin'),'*')
  assert.equal(res.headers.get('x-content-type-options'),'nosniff')
  const media={'Embarcadero.jpg':'image/jpeg','vendor/sf.json.gz':'application/octet-stream'}
  assert.equal(res.headers.get('content-type'),media[file]||'text/plain; charset=utf-8')
  if(!file.endsWith('.md'))continue
  const guide=readFileSync(new URL('..'+path,import.meta.url),'utf8')
  for(const [,link] of guide.matchAll(/\]\(([^)]+)\)/g)){
   const url=new URL(link,'https://autopoiesis.worldneverends.com'+path)
   if(url.host==='autopoiesis.worldneverends.com')assert.equal((await request(url.pathname)).status,200,link)
  }
 }
 for(const path of ['/create/NEXT.md','/create/steps/secret.md','/create/private.zip'])assert.equal((await request(path)).status,404)
 const zip=await request(starterArchive)
 assert.equal(zip.headers.get('content-type'),'application/zip')
 assert.match(zip.headers.get('content-disposition'),/^attachment; filename="baylight-create.zip"$/)
 assert.equal((await request(starterArchive,'HEAD')).body,null)
 assert.equal((await request(starterArchive,'POST')).status,405)
})
test('the edge must preserve the reviewed HTML bytes',async()=>{
 for(const path of ['/','/baylight/','/frames/baylight.html','/downloads/baylight.html']) {
  assert.match((await request(path)).headers.get('cache-control'),/no-transform/)
 }
})
test('watch pages and preview artwork are public through their exact routes',async()=>{
 for(const slug of ['pass-the-brush','pride-lights']){
  for(const path of ['/watch/'+slug,'/watch/'+slug+'/']){
   const res=await request(path)
   assert.equal(await res.text(),'/watch/'+slug+'.html')
   assert.match(res.headers.get('content-type'),/^text\/html/)
   assert.match(res.headers.get('content-security-policy'),/media-src 'self'/)
   assert.equal((await request(path,'HEAD')).body,null)
  }
 }
 for(const slug of ['autopoiesis','baylight','pass-the-brush','pride-lights']){
  const path='/assets/share/'+slug+'.jpg'
  const res=await request(path)
  assert.equal(await res.text(),path)
  assert.equal(res.headers.get('content-type'),'image/jpeg')
  assert.equal((await request(path,'HEAD')).body,null)
 }
 for(const path of ['/assets/share/unknown.jpg','/watch/other/','/watch/pride-lights.html'])assert.equal((await request(path)).status,404)
})
test('the site allows both films without exposing other media or changing game privileges',async()=>{
 assert.match((await request('/')).headers.get('content-security-policy'),/media-src 'self';/)
 assert.match((await request('/frames/baylight.html')).headers.get('content-security-policy'),/media-src data: blob:;/)
 for(const [file,type] of [
  ['pass-the-brush.mp4','video/mp4'],['pass-the-brush.vtt','text/vtt; charset=utf-8'],['pass-the-brush.jpg','image/jpeg'],
  ['pride-lights.mp4','video/mp4'],['pride-lights.txt','text/plain; charset=utf-8'],['pride-lights.jpg','image/jpeg']
 ]){
  const path='/assets/'+file
  const res=await request(path)
  assert.equal(await res.text(),path)
  assert.equal(res.headers.get('content-type'),type)
  assert.equal(res.headers.get('accept-ranges'),type==='video/mp4'?'bytes':null)
  assert.equal(res.headers.get('x-content-type-options'),'nosniff')
  assert.equal((await request(path,'HEAD')).body,null)
  assert.equal((await request(path,'POST')).status,405)
 }
 assert.equal((await request('/assets/other.mp4')).status,404)
})
for(const film of ['pass-the-brush','pride-lights'])test(film+' supports video probes, seeking and suffix ranges when the binding returns the full file',async()=>{
 const url='https://autopoiesis.worldneverends.com/assets/'+film+'.mp4'
 const content='0123456789'
 for(const [range,status,expected,body] of [
  ['bytes=0-1',206,'bytes 0-1/10','01'],['bytes=0-',206,'bytes 0-9/10',content],
  ['bytes=6-',206,'bytes 6-9/10','6789'],['bytes=7-20',206,'bytes 7-9/10','789'],
  ['bytes=-3',206,'bytes 7-9/10','789'],['bytes=10-',416,'bytes */10',''],
  ['bytes=7-3',416,'bytes */10',''],['bytes=-0',416,'bytes */10','']
 ]){
  for(const headers of [{},{'Content-Length':'10'}]){
   const res=await worker.fetch(new Request(url,{headers:{Range:range}}),{ASSETS:{fetch:async req=>{
    assert.equal(req.headers.get('Range'),range)
    return new Response(content,{headers})
   }}})
   assert.equal(res.status,status,range)
   assert.equal(res.headers.get('Accept-Ranges'),'bytes')
   assert.equal(res.headers.get('Content-Range'),expected)
   assert.equal(res.headers.get('Content-Length'),String(body.length))
   assert.equal(await res.text(),body)
  }
 }
})
test('already partial and unsatisfiable video responses pass through with their status',async()=>{
 for(const [status,range,expected,body] of [[206,'bytes=2-4','bytes 2-4/10','234'],[416,'bytes=11-','bytes */10','']]){
  const req=new Request('https://autopoiesis.worldneverends.com/assets/pass-the-brush.mp4',{headers:{Range:range}})
  const res=await worker.fetch(req,{ASSETS:{fetch:async()=>new Response(body,{status,headers:{'Content-Range':expected}})}})
  assert.equal(res.status,status)
  assert.equal(res.headers.get('Content-Range'),expected)
  assert.equal(await res.text(),body)
 }
})
test('seeking with a stale validator restarts the movie instead of splicing different edits',async()=>{
 for(const [validator,expected] of [['"current"',206],['"old"',200]]){
  const req=new Request('https://autopoiesis.worldneverends.com/assets/pass-the-brush.mp4',{headers:{Range:'bytes=2-','If-Range':validator}})
  const res=await worker.fetch(req,{ASSETS:{fetch:async()=>new Response('0123',{headers:{ETag:'"current"'}})}})
  assert.equal(res.status,expected)
  assert.equal(await res.text(),expected===206?'23':'0123')
 }
})
test('a two-byte probe needs only the beginning of a sized asset',async()=>{
 let cancelled=false
 const stream=new ReadableStream({
  start(controller){controller.enqueue(Uint8Array.of(1,2,3))},
  cancel(){cancelled=true}
 })
 const req=new Request('https://autopoiesis.worldneverends.com/assets/pass-the-brush.mp4',{headers:{Range:'bytes=0-1'}})
 const res=await worker.fetch(req,{ASSETS:{fetch:async()=>new Response(stream,{headers:{'Content-Length':'10000000'}})}})
 assert.deepEqual(await res.bytes(),Uint8Array.of(1,2))
 assert.equal(cancelled,true)
})
