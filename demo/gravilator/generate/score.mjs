import {prime,reduction} from '../../holding_numerology/src/engine.mjs'
import {compile} from '../compiler.mjs'
import {fromJSON} from '../language.mjs'
import {camera} from '../space/camera.mjs'
import {world} from '../space/world.mjs'
import {sampler} from './domain.mjs'
import {types,slots,prop,set} from './catalog.mjs'

export {types}
export const sizes=Array.from({length:20},(_,i)=>i+1)
const primes=sizes.filter(prime)
const round=x=>Number(x.toFixed(3))
const layouts=[
  (x,i,a)=>[Math.cos(a),1,Math.sin(a)],
  (x,i)=>[x,0.65+i*0.2,0],
  (x,i)=>[x,1+i%2*0.5,i%2-0.5],
  (x,i,a)=>[1.2*Math.cos(a),1.2+0.76*Math.sin(a),x]
]
function station(i,layout){
  return layout((i-2.5)*0.45,i,i*Math.PI/3).map(round)
}

function validate(size,mode){
  if(!['free','prime','root','mirror'].includes(mode)) throw Error('Choose a numerology mode.')
  if(size!==0&&!sizes.includes(size)) throw Error('Choose 1 to 20 props.')
}

export function counts(size=0,mode='free'){
  validate(size,mode)
  const k=BigInt(types.length),multisets=[1n]
  for(const n of sizes.map(BigInt)) multisets.push(multisets.at(-1)*(n+k-1n)/n)
  const allowed=size?[size]:mode==='prime'?primes:mode==='root'?sizes.slice(0,9):sizes
  let combinations=0n,sequences=0n,recipes=0n
  for(const n of allowed.map(BigInt)){
    // A mirrored mix is a multiset of pairs plus one choice of centre for odd n.
    const pairs=mode==='mirror'?n/2n:0n
    combinations+=mode==='mirror'?multisets[pairs]*k**(n%2n):multisets[n]
    sequences+=k**(n-pairs)
    if(mode==='free') recipes+=BigInt(layouts.length)*set.size*prop.size**n*2n**(n-1n)
  }
  return mode==='free'?{combinations,sequences,recipes}:{combinations,sequences}
}
export function orders(kinds){
  const seen=new Map()
  return kinds.reduce((count,k,i)=>{
    const m=(seen.get(k)??0n)+1n
    seen.set(k,m)
    return count*BigInt(i+1)/m
  },1n)
}

function dimensions(body){
  if(body.useDiameter){
    body.diameter=round(body.radius*2)
    delete body.radius
  }
  delete body.useDiameter
  return body
}

function writeProps(rows,items,layout,period,pulse){
  const hands=new Set()
  let mount
  items.forEach(({kind,position,drive,grip,schedule,join,...body},i)=>{
    const id='P'+i,hand='H'+i
    if(body.useWeight){
      body.weight=round(body.mass*rows[0][2].gravity)
      delete body.mass
    }
    delete body.useWeight
    dimensions(body)
    if(join&&mount){
      rows.push([kind,id,{...body,...mount}])
    }else if(kind==='poi'){
      rows.push(['hand',hand,{at:position,...drive}],[kind,id,{hand,...body}])
    }else if(kind==='diabolo'){
      const other='D'+i
      const tip=side=>position.map((x,j)=>round(x+side*grip[j]))
      const rotation=[90,0,round(Math.atan2(grip[2],grip[0])*180/Math.PI)]
      rows.push(['hand',hand,{at:tip(-1)}],['hand',other,{at:tip(1)}],
        [kind,id,{hand,other,rotation,...body}])
    }else{
      const {legs,stops,move,phase}=schedule
      const route=legs.map((_,j)=>{
        const index=move?i%6:stops[j],name=move?hand:'S'+index
        if(!hands.has(name)){
          const at=station(index,layout)
          const release=move?.map((v,d)=>round(at[d]+v))
          rows.push(['hand',name,move?{at,release}:{at}])
          hands.add(name)
        }
        return name
      })
      rows.push([kind,id,{hand:route[0],...body}])
      if(join!==undefined&&!move) mount={parent:id,hand:route[0]}
      // A beat is at least 90 ticks. Even the latest catch leaves time to reset.
      const beat=Math.floor(period/legs.length)
      const shift=Math.floor((pulse?(i*pulse)%72:phase)*(beat-16)/72)
      legs.forEach(({delay,air},j)=>{
        const at=(j*beat+shift+(pulse?((i+j)*pulse)%17:delay))/100
        const flight=(air+Math.floor((beat-90)*0.32))/100
        rows.push(['toss',id,{from:route[j],to:route[(j+1)%route.length],at,flight}])
      })
    }
  })
}

export function generate({seed='',mode='free',size=0,mix}={}){
  validate(size,mode)
  const roll=sampler(seed)
  const pulse=mode==='root'?reduction(seed||String(1+roll(999999))).root:
    mode==='prime'?primes[roll(primes.length)]:0
  const shuffled=mix?.slice()
  if(shuffled){
    if(!sizes.includes(shuffled.length)||shuffled.some(k=>!types.includes(k)))
      throw Error('Shuffle a scene with 1 to 20 props.')
    for(let i=shuffled.length-1;i>0;i--){
      const j=roll(i+1),swap=shuffled[i]
      shuffled[i]=shuffled[j]
      shuffled[j]=swap
    }
  }
  const n=shuffled?.length||size||pulse||sizes[roll(sizes.length)]
  const {scene,meshes,lights,sources}=set.draw(roll)
  const {margin,pan,...options}=scene
  if(pulse) options.duration=3.6+0.1*pulse
  options.duration=round(options.duration)
  const period=Math.round(options.duration*100)
  const rows=[['scene',null,options]],items=[]
  const layout=layouts[roll(layouts.length)]
  for(let i=0;i<n;i++){
    const mirror=mode==='mirror'&&items[n-1-i]
    const kind=shuffled?.[i]??mirror?.kind
    const item=(kind?slots[kind]:prop).draw(roll)
    items.push({...item,visible:Number(i===0||roll(10)>0)})
  }
  writeProps(rows,items,layout,period,pulse)
  meshes.forEach(({key:{phase,...key},...o},i)=>{
    rows.push(['mesh','M'+i,dimensions(o)],['key','M'+i,{at:Math.round(phase*period)/100,...key}])
  })
  lights.forEach((o,i)=>rows.push(['light','L'+i,o]))
  sources.forEach((o,i)=>rows.push(['source','E'+i,o]))
  const ruby=()=>fromJSON(JSON.stringify(rows))
  const view=camera(world(compile(ruby())),300,350)
  options.distance=round(view.distance*margin)
  options.target=view.target.map((x,i)=>round(x+pan[i]))
  return {code:ruby(),kinds:items.map(item=>item.kind),pulse}
}
