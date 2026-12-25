import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {bodyTurns} from '../turn-examples.mjs'
import {cascades,poiRoutes,poiChoices} from '../cascades.mjs'
import {generate} from '../generate/score.mjs'
import {compile} from '../compiler.mjs'
import {readScore,scoreFile} from '../native.mjs'
import {world} from '../space/world.mjs'
import {camera} from '../space/camera.mjs'
import {glb} from '../space/export.mjs'
import assert from 'node:assert/strict'

const folder=process.argv[2]
mkdirSync(folder,{recursive:true})
const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
function save(base,code){
  for(const [lang,ext] of [['ruby','rb'],['elixir','exs'],['json','json']]){
    const source=scoreFile(code,lang)
    assert.equal(scoreFile(readScore(source,lang),'json'),scoreFile(code,'json'))
    writeFileSync(base+'.'+ext,source)
  }
  const w=world(compile(code))
  writeFileSync(base+'.glb',new Uint8Array(glb(w,camera(w,800,600))))
}
if(process.argv[3]==='--directions'){
  const rows=['Route,Seed,Assignment,Folder']
  for(const [route,title] of poiRoutes){
    const {labels,height,variations}=poiChoices(route)
    const dir=join(folder,slug(title))
    mkdirSync(dir,{recursive:true})
    for(let i=1;i<=variations;i++){
      const {code,motion,spins}=generate({pattern:'poi',route,seed:String(i)})
      const signs=labels.map((label,j)=>{
        const negative=spins[j]<0
        return label+(height?(negative?'down':'up'):(negative?'minus':'plus'))
      })
      rows.push(['"'+title+'"',i,motion,slug(title)].join(','))
      save(join(dir,String(i).padStart(2,'0')+'-'+signs.join('-')),code)
    }
  }
  writeFileSync(join(folder,'index.csv'),rows.join('\n')+'\n')
  console.log((rows.length-1)+' direction sets exported')
}else{
  const scores=process.argv[3]==='--turns'?bodyTurns:cascades
  for(const {name,code} of scores)save(join(folder,slug(name)),code)
  console.log(scores.length+' score sets exported')
}
