import {planePose,attitude} from '../launch.mjs'
import {turnAt} from '../spin.mjs'
import {defaults} from './properties.mjs'
import {add} from './camera.mjs'
import {quaternion} from './geometry.mjs'

function multiply([x,y,z,w],[a,b,c,d]){
  return [w*a+x*d+y*c-z*b,w*b+y*d+z*a-x*c,w*c+z*d+x*b-y*a,w*d-x*a-y*b-z*c]
}

export function transform(mesh,t,period){
  const {keys=[],options}=mesh
  const i=keys.findLastIndex(k=>k.at<=t)
  const a=keys.at(i),b=keys[(i+1)%keys.length]
  const u=a?((t-a.at+period)%period)/((b.at-a.at+period)%period||period):0
  const result={}
  for(const key of ['position','rotation','scale']){
    const base=options[key]??defaults[key]
    const from=a?.[key]??base,to=b?.[key]??base
    result[key]=from.map((v,i)=>v+(to[i]-v)*u)
  }
  return result
}

export function solid(item,type,t,period,color,at,u=0,parent){
  const o={...defaults,...item.options}
  const {position,rotation,scale}=transform(item,t,period)
  const turns=item.netTurns!==undefined&&!item.controlled?turnAt(item,t,period):0
  if(!o.plane) rotation[o.shape==='club'?2:1]+=360*(turns%1)
  if(o.flutter){
    rotation[1]+=o.flutter*420*Math.sin(u*6*Math.PI)
    rotation[2]+=o.flutter*260*Math.sin(u*4*Math.PI)
  }
  const local=item.lever&&!item.controlled?attitude(item,t,period,turns):o.plane&&!item.controlled
    ?planePose(o.plane,360*(turns%1)+(o.style==='flat'?-90:0))
    :quaternion(add(rotation,o.spin,t/100))
  const orientation=parent?multiply(parent,local):local
  const factor=o.shape==='club'?4:2
  if(o.height) scale[1]*=o.height/(factor*o.radius)
  return {id:item.id,type,shape:o.shape,visible:o.visible,color:o.color??color,alpha:type==='bubble'?0.32:1,
    metallic:o.metallic,roughness:o.roughness,position:at??position,
    rotation:orientation,scale:scale.map(v=>v*o.radius)}
}
