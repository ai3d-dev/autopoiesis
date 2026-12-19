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
