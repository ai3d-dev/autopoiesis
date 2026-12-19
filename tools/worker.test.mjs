import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../site/worker.mjs'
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
 assert.doesNotMatch(frame,/allow-same-origin|allow-top-navigation|allow-popups/)
 assert.doesNotMatch((await request('/frames/baylight.html')).headers.get('content-security-policy'),/allow-same-origin/)
})
test('the edge must preserve the reviewed HTML bytes',async()=>{
 for(const path of ['/','/baylight/','/frames/baylight.html','/downloads/baylight.html']) {
  assert.match((await request(path)).headers.get('cache-control'),/no-transform/)
 }
})
