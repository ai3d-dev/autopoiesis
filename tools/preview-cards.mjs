// Optional art pass. The regular release uses the reviewed JPEGs and never
// installs a browser or executes the game. Rebuild with Playwright and Chrome
// on macOS for the same Iowan Old Style type as the site.
import {createRequire} from 'node:module'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const root=resolve(import.meta.dirname,'..')
const {chromium}=createRequire(resolve(root,'games/baylight/package.json'))('playwright')
const data=(path,type='image/jpeg')=>'data:'+type+';base64,'+readFileSync(resolve(root,path)).toString('base64')
const seed=data('site/assets/seed.svg','image/svg+xml')
const cards=[
 ['autopoiesis','games/baylight/cover.jpg','Autopoiesis'],
 ['baylight','site/assets/keepers.jpg','Baylight'],
 ['pass-the-brush','site/assets/pass-the-brush.jpg','Pass the <i>Brush</i>'],
 // This title is already part of the film's own poster.
 ['pride-lights','site/assets/pride-lights.jpg','']
]
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1200,height:630}})
 for(const [name,src,title] of cards){
  await page.setContent(`<!DOCTYPE html>
  <html><head><meta charset="utf-8"><style>
  @font-face{font-family:Manrope;src:url('${data('site/assets/manrope.woff2','font/woff2')}') format('woff2');font-weight:200 800}
  *{box-sizing:border-box}
  body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#031022;color:#fff7e4;font-family:'Iowan Old Style',Baskerville,Georgia,serif}
  .scene,.shade{width:100%;height:100%;position:absolute;inset:0}
  .scene{object-fit:cover;object-position:center}
  .shade{background:linear-gradient(0deg,#030d1bf2 0%,#030918d9 20%,#03091885 33%,transparent 47%)}
  .autopoiesis .scene{height:660px;top:-58px}
  .autopoiesis .shade{background:linear-gradient(0deg,#010b1afa 0%,#03101dea 20%,#03101d94 39%,transparent 55%)}
  .baylight .scene{object-position:center 23%}
  .pass-the-brush .scene{height:622px;object-position:center 95%}
  .pass-the-brush .shade{background:linear-gradient(0deg,#030918 0%,#030918ef 17%,#030918a8 27%,#03091800 39%)}
  .pride-lights .scene{object-position:center 17%}
  .pride-lights .shade{background:linear-gradient(0deg,#030918dc 0%,transparent 26%)}
  .type{position:absolute;bottom:51px;left:0;right:0;text-align:center;line-height:1;text-shadow:0 4px 18px #020a15}
  h1{font:inherit;font-size:126px;letter-spacing:-.035em;margin:0 0 21px}
  .autopoiesis h1{font-size:118px;margin-bottom:27px}
  .pass-the-brush h1{font-size:93px;margin-bottom:9px}
  i{font-weight:400;color:#ffdc95}
  .lockup{font:720 22px/1 Manrope,sans-serif;letter-spacing:.19em;text-transform:uppercase;display:flex;justify-content:center;align-items:center;gap:13px}
  .lockup img{width:39px;height:39px}
  .tag{color:#a1f5e4;font:italic 40px/1.15 'Iowan Old Style',Baskerville,Georgia,serif;letter-spacing:-.02em}
  </style></head><body class="${name}"><img class="scene" src="${data(src)}"><div class="shade"></div>
  <div class="type">${title?'<h1>'+title+'</h1>':''}
  ${name==='autopoiesis'?'<div class="tag">Can a game give birth to another?</div>':'<div class="lockup"><img src="'+seed+'">Autopoiesis</div>'}
  </div></body></html>`)
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
  const jpg=await page.screenshot({type:'jpeg',quality:93})
  const dest=resolve(root,'site/assets/share')
  mkdirSync(dest,{recursive:true})
  writeFileSync(resolve(dest,name+'.jpg'),jpg)
  console.log(name,jpg.length,'bytes')
 }
}finally{await browser.close()}
