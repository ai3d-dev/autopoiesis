// Assemble a static release from one reviewed commit. Game packages are
// read as files. No game build, script or hook runs during publication.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,readdirSync,rmSync,statSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,dirname} from 'node:path'
import {validateGame} from './validate.mjs'
import {home,player,watchPage} from '../site/home.mjs'
import {site,filmPages,previewImages} from '../site/previews.mjs'
import {starterArchive,starterFiles} from '../site/create.mjs'
import {demoFiles} from '../site/demo.mjs'
process.chdir(resolve(import.meta.dirname,'..'))
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim()
const rev=git('rev-parse','HEAD')
if(git('status','--porcelain','--untracked-files=all','--','games','create'))throw Error('Commit and review the game and starter files before building the archives.')
const repo='https://github.com/ai3d-dev/autopoiesis'
const root=resolve('.release')
rmSync(root,{recursive:true,force:true})
function destination(path){
 const output=resolve(root,path)
 if(!output.startsWith(root+'/'))throw Error('Invalid path')
 mkdirSync(dirname(output),{recursive:true})
 return output
}
const save=(path,data)=>writeFileSync(destination(path),data)
const copy=(path,source=path)=>copyFileSync(source,destination(path))
const digest=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
function archive(dir,revision,prefix,filename){
 // A tree ID has no timestamp. Reuse the last change to this folder to keep
 // each downloadable package stable across unrelated site releases.
 const zip=destination(filename)
 const stamp=git('show','-s','--format=%cI',revision)
 execFileSync('git',['archive','--format=zip','--mtime='+stamp,'--prefix='+prefix+'/','-o',zip,revision+':'+dir],
  {env:{...process.env,TZ:'UTC'}})
 if(statSync(zip).size>25*1024**2)throw Error('Archive is too large.')
 return digest(zip)
}
const starterRevision=git('log','-1','--format=%H','--','create')
const tracked=git('ls-tree','-r',starterRevision+':create').split('\n').map(row=>{
 const match=/^100644 blob [0-9a-f]+\t(.+)$/.exec(row)
 if(!match)throw Error('Starter files must be regular files.')
 return match[1]
})
if(tracked.length!==starterFiles.length||starterFiles.some(name=>!tracked.includes(name)))throw Error('Check the starter file list.')
for(const name of starterFiles)copy('create/'+name)
const starter={start:site+'/create/START.md',archive:site+starterArchive,revision:starterRevision,
 sha256:archive('create',starterRevision,'baylight-create',starterArchive.slice(1))}
const slugs=readdirSync('games').sort()
if(!slugs.includes('baylight'))throw Error('The featured game is required.')
slugs.splice(slugs.indexOf('baylight'),1);slugs.unshift('baylight')
const games=slugs.map(slug=>{
 const dir='games/'+slug
 const entry=validateGame(dir)
 const revision=git('log','-1','--format=%H','--',dir)
 if(!/^[0-9a-f]{40}$/.test(revision))throw Error('Missing commit for '+slug)
 if(entry.parent){
  const {slug:from,rev:at}=entry.parent
  git('merge-base','--is-ancestor',at,rev)
  git('cat-file','-e',at+':games/'+from+'/game.json')
 }
 for(const file of ['AGENTS.md','game.json','cover.jpg'])copy(dir+'/'+file)
 copy('frames/'+slug+'.html',dir+'/index.html')
 const archiveDigest=archive(dir,revision,slug,'downloads/'+slug+'.zip')
 const record={...entry,revision,play:site+'/'+slug+'/',agent:site+'/'+dir+'/AGENTS.md',
  manifest:site+'/'+dir+'/game.json',cover:site+'/'+dir+'/cover.jpg',source:repo+'/tree/'+revision+'/'+dir,
  download:site+'/downloads/'+slug+'.html',archive:site+'/downloads/'+slug+'.zip',
  sha256:{game:digest(dir+'/index.html'),archive:archiveDigest}}
 save('players/'+slug+'.html',player(record))
 return record
})
for(const file of ['AGENTS.md','CONTRIBUTING.md','llms.txt','game.schema.json'])copy(file)
for(const file of ['seed.svg','keepers.jpg','manrope.woff2','manrope-license.txt','site.css','home.js'])copy('assets/'+file,'site/assets/'+file)
for(const path of demoFiles.keys()){
 const file='site'+path
 if(statSync(file).size>25*1024**2)throw Error('Demo asset is too large: '+file)
 copy(path.slice(1),file)
}
save('index.html',home(games))
for(const path of previewImages.values())copy(path.slice(1),'site'+path)
for(const slug of filmPages.keys())save('watch/'+slug+'.html',watchPage(games[0],slug))
save('games.json',JSON.stringify({version:1,title:'Autopoiesis',revision:rev,agent:site+'/AGENTS.md',repository:repo,starter,games},null,2)+'\n')
const pages=[site+'/',...games.map(g=>g.play),...[...filmPages.values()].map(path=>site+path)]
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>')
save('robots.txt','User-agent: *\nAllow: /\nDisallow: /frames/\nSitemap: '+site+'/sitemap.xml\n')
console.log('Release',rev,slugs.join(', '))
