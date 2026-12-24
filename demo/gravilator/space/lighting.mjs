import {add,dot,unit,radians} from './camera.mjs'
import {defaults,rgb} from './properties.mjs'

const linear=x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4
export const linearColor=hex=>rgb(hex).map(linear)
export const localLight=type=>type==='point'||type==='spot'

// The original scene vector points to the key. Named directions follow the rays.
export function lighting(scene){
  const o={...defaults,...scene.options}
  let ambient=linearColor(o.ambient_color).map(x=>x*o.ambient)
  const key={id:'Key light',type:'directional',color:o.key_color,intensity:o.power,
    direction:o.light.map(x=>-x),visible:1}
  const sources=[]
  const lamps=scene.sources.filter(s=>s.intensity).map(s=>({...s,id:'Emitter '+s.id,
    type:s.type==='laser'?'spot':'point',cone:Math.max(1,Math.atan2(s.radius,s.length)/radians)}))
  for(const light of [key,...scene.lights,...lamps]){
    const {id,type,intensity,visible,position,direction,cone}=light
    if(!visible||!intensity) continue
    const color=linearColor(light.color)
    if(type==='ambient'){
      ambient=add(ambient,color,intensity)
      continue
    }
    const source={name:id,type,intensity,color}
    if(localLight(type)) source.position=position
    if(type!=='point') source.direction=unit(direction)
    if(type==='spot') source.spot={outerConeAngle:cone*radians,innerConeAngle:cone*radians*0.8}
    sources.push(source)
  }
  return {ambient,sources}
}

// Keep the same inverse square falloff and smooth cone in the flat renderer.
export function irradiance({ambient,sources},point,normal){
  let energy=ambient
  for(const {position,direction,spot,color,intensity} of sources){
    const ray=position?add(point,position,-1):direction
    const d2=position?Math.max(0.01,dot(ray,ray)):1
    const axis=position?unit(ray):ray
    let gain=Math.max(0,-dot(normal,axis))*intensity/d2
    if(spot){
      const edge=Math.cos(spot.outerConeAngle)
      const u=Math.max(0,Math.min(1,(dot(axis,direction)-edge)/(Math.cos(spot.innerConeAngle)-edge)))
      gain*=u*u*(3-2*u)
    }
    energy=add(energy,color,gain)
  }
  return energy
}
