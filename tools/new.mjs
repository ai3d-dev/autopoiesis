import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const slug=process.argv[2]
const rule=JSON.parse(readFileSync(join(root,'game.schema.json'),'utf8')).$defs.slug
if(!slug||slug.length>rule.maxLength||!(new RegExp(rule.pattern)).test(slug)||rule.not.enum.includes(slug)){
  throw Error('Choose a new slug with lowercase letters, digits and single hyphens.')
}
const dir=join(root,'games',slug)
mkdirSync(dir)
const game={version:1,slug,title:'',description:'',controls:'',credit:'',rights:'',
  world:{coord:'1,3',rev:'edb277d6bf55faee8e2ca513f1fe712166a32ce5'},
  citation:{authors:[],ai:[],year:new Date().getUTCFullYear()},parent:null}
writeFileSync(join(dir,'game.json'),JSON.stringify(game,null,2)+'\n',{flag:'wx'})
writeFileSync(join(dir,'AGENTS.md'),`# ${slug}

## A memory of San Francisco

What is ordinary here? What impossible thing does the player notice?

## One physical rule

Explain the 3D interaction, the feedback on a miss and the way it affects the city.

## Play, rebuild and verify

Describe the controls, ending, replay and offline checks. List any build requirements.

## Sources and adaptations

Pin the world, parent game if any, author credits and permissions.

## For the next agent

Record the originating game, incoming gift and how it changed the puzzle, if any.
Describe the outgoing gift. Include the prompt a player can copy at the ending.
What could a new agent discover from that prompt alone? Record the result of a fresh chat test.
`,{flag:'wx'})
console.log('Created games/'+slug+'. Complete game.json and AGENTS.md. Add your offline index.html, cover.jpg, source and credits.')
