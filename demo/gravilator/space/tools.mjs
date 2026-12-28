import {defaults,lampDefaults} from './properties.mjs'
import {quaternion} from './geometry.mjs'
import {add} from './camera.mjs'
import {transform} from './world.mjs'

const round=value=>Number(value.toFixed(5))
export function manipulator(rows,index,axis,value,scene,tick){
  const [kind,id,options]=rows[index]
  const mode=document.getElementById('transformMode').value
  const key=mode!=='move'?mode:kind==='hand'?'at':['mesh','key','grip','light','source'].includes(kind)?'position':'offset'
  const mesh=scene.meshes.find(m=>m.id===id)
  const base=(kind==='key'?mesh.options[key]:kind==='light'?lampDefaults[key]:
    kind==='source'?scene.sources.find(s=>s.id===id)[key]:scene.props.find(p=>p.kind===kind&&p.id===id)?.options[key])??defaults[key]??[0,0,0]
  const change=v=>{
    const next=v.slice()
    next[axis]=round(mode==='scale'?Math.max(0.01,next[axis]*Math.exp(value*3)):next[axis]+value*(mode==='rotation'?180:1))
    return next
  }
  const changes=[[index,[kind,id,{...options,[key]:change(options[key]??base)}]]]
  if(kind==='hand'&&options.release) changes[0][1][2].release=change(options.release)
  if(kind==='mesh') rows.forEach(([type,name,k],i)=>{
    if(type==='key'&&name===id&&k[key]) changes.push([i,[type,id,{...k,[key]:change(k[key])}]])
  })
  function preview(items){
    const type=kind==='key'?'mesh':kind==='grip'?'hand':kind
    const item=items.find(i=>i.type===type&&i.id===id)
    if(!item) return
    if(mode==='move') item.position=change(item.position)
    if(mode==='scale') item.scale=change(item.scale)
    if(mode==='rotation'){
      const source=type==='mesh'?mesh:scene.props.find(p=>p.id===id)
      const angles=transform(source,tick,scene.period).rotation
      item.rotation=quaternion(add(change(angles),source.options.spin??defaults.spin,tick/100))
    }
  }
  return {changes,preview}
}
