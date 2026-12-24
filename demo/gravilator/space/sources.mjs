import {add,unit,dot} from './camera.mjs'
import {rotate} from './geometry.mjs'
import {link} from './tether.mjs'
import {airAt} from '../motion.mjs'

const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const fraction=x=>x-Math.floor(x)
const origin=[0,0,0]

function segment(s,type,a,b,radius){
  const piece=link(s.id,s.color,1,0,a,b)
  piece.type=type
  piece.shape='rod'
  piece.scale[1]=Math.max(1e-6,piece.scale[1])
  piece.scale[0]=piece.scale[2]=radius
  piece.effect=true
  piece.ends=[a,b]
  return piece
}

// Parallel incident rays, first aperture and a paraxial thin lens.
function beam(s,axis,u,v,sources){
  const pieces=[]
  const lenses=sources.filter(l=>l.type==='lens'&&l.visible)
  for(let i=0;i<9;i++){
    const angle=Math.PI*i/4,r=i?s.radius:0
    const a=add(add(s.position,u,r*Math.cos(angle)),v,r*Math.sin(angle))
    let at=s.length,slope
    for(const lens of lenses){
      const n=unit(lens.direction),cos=dot(axis,n)
      if(Math.abs(cos)<1e-6) continue
      const t=dot(add(lens.position,a,-1),n)/cos
      if(t<=0||t>=at) continue
      const radial=add(add(a,axis,t),lens.position,-1)
      if(Math.hypot(...radial)>lens.radius) continue
      at=t
      slope=add(axis,radial,-Math.abs(cos)/lens.focus)
    }
    const b=add(a,axis,at)
    if(slope) pieces.push(segment(s,'beamOut'+i,b,add(b,slope,s.length-at),0.004))
    pieces.push(segment(s,'beamIn'+i,a,b,0.004))
  }
  return pieces.map(o=>({...o,glow:Math.min(1,s.intensity),alpha:Math.min(1,s.intensity)}))
}

function emitter(s,scene){
  const {type,radius:r,position:base,color,id}=s
  const axis=unit(s.direction),u=unit(cross(axis,Math.abs(axis[1])<0.9?[0,1,0]:[1,0,0])),v=cross(axis,u)
  const rotation=link(id,color,1,0,origin,axis).rotation
  const body={id,color,type:'source',visible:1,roughness:0.35,metallic:0.24,position:base,
    shape:'cylinder',rotation,scale:[r,Math.min(0.06,r/2),r]}
  const fixed=[body]
  if(type==='laser') fixed.push(...beam(s,axis,u,v,scene.sources))
  if(type==='lens') Object.assign(body,{shape:'sphere',scale:[r,r*0.2,r],alpha:0.34})
  if(type==='light'||type==='radiation') Object.assign(body,{shape:'sphere',scale:[r,r,r],glow:1})
  if(type==='rain'||type==='wind') Object.assign(body,{shape:'wave',scale:[r,r,r]})
  if(type==='radiator'){
    body.shape='box'
    body.scale=[r,r*0.55,r*0.24]
    for(let i=-4;i<=4;i++) fixed.push({...body,type:'fin'+i,effect:true,glow:0.65,
      position:add(base,rotate(rotation,[1,0,0]),r*i/4.5),scale:[r*0.055,r*0.8,r*0.38]})
  }
  if(type==='water'){
    // A continuous column sampled by time since launch. Adjacent links
    // share an endpoint even when the nozzle direction oscillates.
    return t=>{
      const pieces=[{...body}]
      let a=base
      for(let i=1;i<=s.count;i++){
        const age=s.life*i/s.count,phase=9*(t-age)
        const drift=add(u.map(x=>x*Math.sin(phase)),v,Math.cos(phase))
        const b=add(base,add(axis,drift,s.spread),s.speed*age)
        b[1]-=scene.gravity*age**2/2
        pieces.push({...segment(s,'stream'+i,a,b,r*0.68),glow:0.35,alpha:0.88})
        a=b
      }
      return pieces
    }
  }
  const water=type==='rain'||type==='shower'
  const jet=type==='wind'||water
  const seeds=Array.from({length:s.count??0},(_,i)=>{
    const a=2.39996323*i,d=Math.sqrt(fraction(i*0.75487766+0.37))
    const radial=add(u.map(x=>x*Math.cos(a)),v,Math.sin(a))
    const start=add(base,radial,d*r)
    const velocity=add(axis.map(x=>x*s.speed),radial,d*s.spread*s.speed)
    return {start,velocity,radial}
  })
  function particle({start,velocity,radial},i,t){
    const phase=fraction(t/s.life+i/seeds.length),age=s.life*phase
    const fade=Math.min(1,phase*9,(1-phase)*7)
    const piece={...body,type:'particle'+i,effect:true}
    if(type==='radiation'){
      const size=r+age*s.speed
      return {...piece,shape:'wave',rotation:[0,0,0,1],scale:[size,size,size],alpha:0.7}
    }
    let position=add(start,velocity,age)
    if(water) position[1]-=scene.gravity*age**2/2
    if(jet){
      const dir=velocity.slice()
      if(water) dir[1]-=scene.gravity*age
      const tail=add(position,dir,type==='wind'?-0.085:-0.02)
      const drop=segment(s,piece.type,tail,position,0.008)
      drop.scale=drop.scale.map(x=>x*Math.max(0.001,fade))
      return {...drop,glow:0.6,alpha:0.9}
    }
    position=add(position,radial,0.07*Math.sin(age*7+i))
    position[1]+=age**2*(type==='steam'?0.47:0.16)
    if(type==='gas'||type==='steam') position=add(position,airAt(scene,position),0.12*age)
    const size=Math.max(0.001,fade)*(0.065+phase*0.25)*(type==='radiator'?0.46:1)
    return {...piece,position,shape:'puff',scale:[size,size,size],alpha:0.3,glow:0.5}
  }
  return t=>[{...body},...fixed.slice(1),...seeds.map((seed,i)=>particle(seed,i,t))]
}

export function sources(scene,include){
  const generators=scene.sources.filter(s=>s.visible).map(s=>{
    const make=emitter(s,scene)
    for(let j=0;j<=(s.count?12:0);j++){
      for(const o of make(j*(s.life??0)/12)){
        if(o.shape==='rod'){
          const radius=o.scale[0]
          for(const p of o.ends) include(p,radius)
        }else include(o.position,Math.max(...o.scale))
      }
    }
    return make
  })
  return t=>generators.flatMap(make=>make(t/100))
}
