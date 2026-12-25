import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {world} from '../space/world.mjs'
import {camera} from '../space/camera.mjs'
import {glb} from '../space/export.mjs'

const folder=process.argv[2]
mkdirSync(folder,{recursive:true})
for(const [file,name] of [['half','Club · 1.5 turns'],['reverse','Poi · reverse no-beat'],
  ['club','Club · no-beat'],['forward','Poi · forward no-beat'],['overhead','Poi · overhead cascade'],
  ['depth','Depth pass'],['orbit','Orbit and swing'],
  ['foundry','Orbital foundry'],['slack','Inverted drop'],['diabolo','Diabolo traverse'],
  ['water','Fountain arch'],['optics','Laser focus'],['fabric','Crosswind'],['bubbles','Bubble column'],
  ['pipes','Thread the bore'],['braid','Braid and release'],['wind','Wind tunnel']]){
  const w=world(compile(examples[name]))
  writeFileSync(join(folder,file+'.glb'),new Uint8Array(glb(w,camera(w,800,600))))
}
