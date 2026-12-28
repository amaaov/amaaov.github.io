import {figure} from './figure.mjs'
import {fabric} from './fabric.mjs'
import {flightPoint,handAt,pose} from '../model.mjs'
import {add} from './camera.mjs'
import {tether,link} from './tether.mjs'
import {colors,defaults} from './properties.mjs'
import {sources} from './sources.mjs'
import {quaternion,rotate,geometry} from './geometry.mjs'
import {solid} from './body.mjs'
export {geometry} from './geometry.mjs'
export {transform} from './body.mjs'

function extent(o,scale=o.scale??defaults.scale){
  const k={box:Math.sqrt(3),cylinder:Math.SQRT2,club:2.05,diabolo:1.42,scarf:1.3,paper:1.25,cotton:1.15}[o.shape]??1
  return Math.max(o.radius??defaults.radius,(o.height??0)/2)*Math.max(...scale)*k
}

export function world(scene){
  const surfaces=new Map(),fabrics=new Map()
  const paths=new Map(), cords=new Map(), hands=[...scene.hands.keys()]
  const pivots=new Set(scene.props.filter(p=>p.tether).map(p=>p.hand))
  for(const p of scene.props) if(p.other){pivots.add(p.hand);pivots.add(p.other)}
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
  // A single box around a wide circular formation has empty corners. Retain
  // the sampled centres and radii for a tighter camera fit in large scenes.
  const samples=scene.props.length>8||scene.performer?[]:null
  function include(point,pad=0.07){
    if(samples) samples.push([point,pad])
    point.forEach((v,i)=>{
      lo[i]=Math.min(lo[i],v-pad)
      hi[i]=Math.max(hi[i],v+pad)
    })
  }
  const emissions=sources(scene,include)
  if(scene.performer){
    for(let t=0;t<=scene.period;t++){
      const {place,upper,fold}=scene.performer(t)
      include(upper([0,1.66,0]),0.16)
      for(const x of [-0.16,0.16]) include(place([fold?x*3:x,0.1,0]),0.14)
    }
  }
  for(const id of hands){
    include(scene.hands.get(id))
    if(scene.releases.has(id)) include(scene.releases.get(id))
    if(scene.performer||scene.grips.has(id)||scene.drives.has(id)||scene.circles.has(id)){
      const orbit=Array.from({length:scene.period+1},(_,t)=>handAt(scene,id,t))
      for(const point of orbit) include(point)
      if(scene.grips.has(id))paths.set(scene.grips.get(id),orbit)
      if(scene.circles.has(id)) paths.set(scene.circles.get(id),orbit)
    }
  }
  for(const p of scene.props){
    if(p.options.visible===0) continue
    const pad=extent(p.options)
    include(add(scene.hands.get(p.hand),p.offset??[0,0,0]),pad)
    if(['scarf','cotton'].includes(p.kind)) fabrics.set(p,fabric(scene,p))
    if(['ring','pipe'].includes(p.options.shape)){
      const width=p.options.thickness? p.options.thickness/p.options.radius:undefined
      surfaces.set(p,geometry(p.options.shape,width))
    }
    if(p.other){
      const path=Array.from({length:101},(_,i)=>pose(scene,p,i*scene.period/100).position)
      for(const point of path) include(point,pad)
      paths.set(p.id,path)
    }
    if(p.frames){
      if(p.controlled){
        for(const f of p.track??p.frames) {include(f.handle,0.025);include(f.position,pad)}
      }else cords.set(p,tether(scene,p,include))
      for(const f of p.frames) include(f.position,pad)
      const stride=Math.max(1,Math.floor(p.frames.length/1200))
      paths.set(p.id,p.frames.filter((_,i)=>!(i%stride)).map(f=>f.position))
    }
    if(p.controlled&&!p.track) continue
    if(p.parent||p.track||p.lever||scene.grips.size||scene.recovery){
      const path=Array.from({length:scene.period+1},(_,t)=>pose(scene,p,t).position)
      paths.set(p.id,path)
      for(const point of path) include(point,pad)
      continue
    }
    for(const f of p.flights){
      const key=JSON.stringify([f.from,f.to,scene.circles.size||scene.performer?f.at:0,f.duration,f.offset,f.kind,f.drag,f.flutter])
      if(!paths.has(key)) paths.set(key,Array.from({length:65},(_,i)=>flightPoint(scene,f,i/64)))
      for(const point of paths.get(key)) include(point,pad)
    }
  }
  for(const m of scene.meshes){
    if(m.options.visible===0) continue
    for(const k of [{},...m.keys]){
      const scale=k.scale??m.options.scale??defaults.scale
      include(k.position??m.options.position??defaults.position,extent(m.options,scale))
    }
  }
  if(!Number.isFinite(lo[0])) include([0,0,0],1)
  const center=lo.map((v,i)=>(v+hi[i])/2)
  const bounds=Array.from({length:8},(_,k)=>lo.map((v,i)=>k&(1<<i)?hi[i]:v))
  function frame(t,objects=scene.props.map(p=>pose(scene,p,t))){
    const body=scene.performer?.(t)
    const items=hands.map(id=>{
      const grip=handAt(scene,id,t)
      const marker=scene.motor||pivots.has(id)||scene.circles.has(id)||scene.grips.has(id)
        ?{shape:'cylinder',position:grip,rotation:body?quaternion([body.pitch,body.heading,90]):quaternion([0,0,90]),scale:[0.022,0.09,0.022]}
        :{shape:'ring',position:add(grip,[0,-0.078,0]),rotation:quaternion([90,0,0]),scale:[0.092,0.092,0.092]}
      return {id,type:'hand',color:'bed9e5',visible:1,metallic:0.3,roughness:0.4,...marker}
    })
    for(const [i,p] of scene.props.entries()){
      const obj=solid(p,p.kind,t,scene.period,colors[i],objects[i].position,objects[i].u,objects[i].parentRotation)
      if(fabrics.has(p)) obj.surface=fabrics.get(p)(t)
      if(surfaces.has(p)) obj.surface=surfaces.get(p)
      items.push(obj)
      if((body||p.retained)&&['ball','ring'].includes(p.kind)){
        const ring=p.kind==='ring'
        items.push({...obj,type:'mark',effect:true,color:'183446',shape:'sphere',surface:undefined,
          position:add(obj.position,rotate(obj.rotation,[0,obj.scale[1]*0.92,0])),
          scale:obj.scale.map(v=>v*(ring?0.115:0.24))})
      }
      if(p.other){
        const a=scene.hands.get(p.hand),b=scene.hands.get(p.other)
        items.push(link(p.id,'f5e1bb',obj.visible,0,a,obj.position),link(p.id,'f5e1bb',obj.visible,1,obj.position,b))
        const size=obj.scale[0]*0.1
        items.push({...obj,type:'stripe',shape:'sphere',effect:true,color:'fff5d8',scale:[size,size,size],
          position:add(obj.position,rotate(obj.rotation,[obj.scale[0]*0.94,obj.scale[1],0]))})
      }
      if(p.controlled){
        const {handle}=objects[i]
        items.push(link(p.id,obj.color,obj.visible,0,handle,obj.position,(p.options.thickness??0.01)/2))
        items.push({id:p.id,type:'handle',effect:true,shape:'sphere',scale:[0.025,0.025,0.025],rotation:[0,0,0,1],
          color:'fff5d8',roughness:0.4,metallic:0.1,position:handle,visible:obj.visible})
      }
      if(cords.has(p)){
        const points=cords.get(p)(t,handAt(scene,p.hand,t),obj.position)
        for(let j=1;j<points.length;j++) items.push(link(p.id,obj.color,obj.visible,j-1,points[j-1],points[j],(p.options.thickness??0.01)/2))
      }
    }
    for(const m of scene.meshes) items.push(solid(m,'mesh',t,scene.period,'84baff'))
    if(body)items.push(...figure(body,items.filter(o=>o.type==='hand')))
    return items.concat(emissions(t))
  }
  return {scene,center,bounds,samples,paths:[...paths.values()],floor:scene.recovery?0:lo[1]-0.08,frame}
}
