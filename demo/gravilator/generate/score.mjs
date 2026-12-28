import {recoveryScore} from '../recovery-examples.mjs'
import {choices} from '../space/properties.mjs'
import {flower} from './petals.mjs'
import {prime,reduction} from '../../holding_numerology/src/engine.mjs'
import {compile} from '../compiler.mjs'
import {fromJSON} from '../language.mjs'
import {camera} from '../space/camera.mjs'
import {world} from '../space/world.mjs'
import {patternPlan,throwable} from './pattern.mjs'
import {dimensions,layouts,writeProps} from './props.mjs'
import {temper} from './movement.mjs'
import {bodyTurns} from '../turn-examples.mjs'
import {handStudy,gestures} from '../hand-examples.mjs'
import {cascadeDraw,poiDraw,poiChoices,assignment} from '../cascades.mjs'
import {sampler} from './domain.mjs'
import {types,slots,prop,set} from './catalog.mjs'

export {types}
export const sizes=Array.from({length:20},(_,i)=>i+1)
const primes=sizes.filter(prime)
const round=x=>Number(x.toFixed(3))
function validate(size,mode){
  if(!['free','prime','root','mirror'].includes(mode)) throw Error('Choose a numerology mode.')
  if(size!==0&&!sizes.includes(size)) throw Error('Choose 1 to 20 props.')
}

function palette(pool){
  if(!Array.isArray(pool)||!pool.length||new Set(pool).size!==pool.length||pool.some(k=>!types.includes(k)))
    throw Error('Select at least one prop type.')
}

export function counts(size=0,mode='free',pool=types,requireThrow=false){
  palette(pool)
  validate(size,mode)
  const k=BigInt(pool.length),multisets=[1n]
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
  const supported=pool.filter(k=>!throwable(k))
  if(requireThrow&&supported.length){
    const excluded=counts(size,mode,supported)
    combinations-=excluded.combinations
    sequences-=excluded.sequences
  }
  return mode==='free'&&pool.length===types.length&&!requireThrow?
    {combinations,sequences,recipes}:{combinations,sequences}
}
export function orders(kinds){
  const seen=new Map()
  return kinds.reduce((count,k,i)=>{
    const m=(seen.get(k)??0n)+1n
    seen.set(k,m)
    return count*BigInt(i+1)/m
  },1n)
}

export function exactMix(mix,mode){
  if(!sizes.includes(mix.length)||mix.some(k=>!types.includes(k)))
    throw Error('Choose a total of 1 to 20 props.')
  if(mode!=='mirror')return {draw:mix.slice()}
  const centre=[],draw=[]
  for(const kind of types){
    const count=mix.filter(k=>k===kind).length
    if(count%2)centre.push(kind)
    draw.push(...Array(Math.floor(count/2)).fill(kind))
  }
  if(centre.length>1)throw Error('Mirror allows only one type with an odd count. Adjust the mix or change Numerology.')
  return {draw,centre}
}

export function generate({seed='',mode='free',size=0,mix,pool=types,
  pattern='free',temperature=100,beats=0,hold='auto',manipulate=false,route,spins,...details}={}){
  if(pattern==='recovery'){
    const roll=sampler(seed)
    return recoveryScore(route||choices.recovery[roll(choices.recovery.length)],details.floor||choices.floor[roll(choices.floor.length)])
  }
  if(pattern==='petals')return flower(details,sampler(seed),compile)
  if(pattern==='cascade')return cascadeDraw(route,details.timing,sampler(seed))
  if(pattern==='hands'){
    const roll=sampler(seed)
    return handStudy(route||[...gestures.keys()][roll(gestures.size)],38+2*roll(5),Boolean(roll(2)),details.approach)
  }
  if(pattern==='turn'){
    const {slots,variations:count}=poiChoices('3',spins)
    const routes=route==='any'?bodyTurns:bodyTurns.filter(t=>t.name===route)
    if(!routes.length)throw Error('Choose a body turn.')
    const variations=count*routes.length
    const values=assignment([...slots,routes],variations,seed,sampler(seed))
    const template=values.pop()
    const {code}=template.make(values,details.approach)
    const motion=template.name.replace('backward to forward','4 stages')+' · A, B, C · '+values.join(', ')
    return {code,kinds:Array(3).fill(template.prop.toLowerCase()),spins:values,motion,variations}
  }
  if(pattern==='poi')return poiDraw(route,spins,seed,sampler(seed))
  palette(pool)
  if(!['free','loop','sequence'].includes(pattern))throw Error('Choose a pattern.')
  if(!['auto','include','avoid'].includes(hold))throw Error('Choose an all-held setting.')
  if(!Number.isInteger(temperature)||temperature<0||temperature>100)throw Error('Choose a temperature from 0 to 100.')
  if(!Number.isInteger(beats)||beats<0||beats>16)throw Error('Use 1 to 16 beats or Auto.')
  if(pattern==='sequence'&&beats&&beats<3)throw Error('Choose at least 3 beats for a sequence.')
  validate(size,mode)
  const roll=sampler(seed)
  const pulse=mode==='root'?reduction(seed||String(1+roll(999999))).root:
    mode==='prime'?primes[roll(primes.length)]:0
  let shuffled
  if(mix){
    const {draw,centre}=exactMix(mix,mode)
    for(let i=draw.length-1;i>0;i--){
      const j=roll(i+1),swap=draw[i]
      draw[i]=draw[j]
      draw[j]=swap
    }
    shuffled=centre?[...draw,...centre,...draw.reverse()]:draw
  }
  const n=shuffled?.length||size||pulse||sizes[roll(sizes.length)]
  const {scene,meshes,lights,sources}=set.draw(roll)
  const {margin,pan,...options}=scene
  if(pulse) options.duration=3.6+0.1*pulse
  options.duration=round(options.duration)
  let period=Math.round(options.duration*100)
  const rows=[['scene',null,options]],items=[]
  const layout=layouts[roll(layouts.length)]
  for(let i=0;i<n;i++){
    const mirror=mode==='mirror'&&items[n-1-i]
    const kind=shuffled?.[i]??mirror?.kind??(pool===types?undefined:pool[roll(pool.length)])
    const item=(kind?slots[kind]:prop).draw(roll)
    items.push({...item,visible:Number(i===0||roll(10)>0)})
  }
  if((pattern!=='free'||hold==='avoid')&&!items.some(p=>throwable(p.kind))){
    const available=pool.filter(throwable)
    if(mix||!available.length)throw Error('Choose at least one throwable prop. Poi and diabolos stay held.')
    const kind=available[roll(available.length)]
    items[0]=slots[kind].draw(roll)
    if(mode==='mirror'&&n>1)items[n-1]=slots[kind].draw(roll)
  }
  const directed=pattern!=='free'||beats||hold!=='auto'||temperature!==100
  let plan
  if(directed){
    plan=patternPlan(items.filter(p=>throwable(p.kind)).length,
      {pattern,temperature,beats,hold,manipulate},roll,pulse)
    period=plan.period
    options.duration=period/100
    items.forEach(item=>temper(item,plan.heat))
    options.yaw=round(options.yaw*plan.heat)
    options.pitch=round(12+(options.pitch-12)*plan.heat)
    meshes.length=Math.round(meshes.length*plan.heat)
    sources.length=Math.round(sources.length*plan.heat)
  }else if(mix||pool!==types){
    for(const item of items){
      item.visible=1
      if(item.kind==='ball')item.shape='sphere'
    }
  }
  writeProps(rows,items,layout,period,pulse,plan,roll)
  meshes.forEach(({key:{phase,...key},...o},i)=>{
    rows.push(['mesh','M'+i,dimensions(o)],['key','M'+i,{at:Math.round(phase*period)/100,...key}])
  })
  lights.forEach((o,i)=>rows.push(['light','L'+i,o]))
  sources.forEach((o,i)=>rows.push(['source','E'+i,o]))
  const ruby=()=>fromJSON(JSON.stringify(rows))
  const view=camera(world(compile(ruby())),300,350)
  options.distance=round(view.distance*margin)
  options.target=view.target.map((x,i)=>round(x+pan[i]))
  return {code:ruby(),kinds:items.map(item=>item.kind),pulse,words:plan?.words,beat:plan?.beat,length:plan?.length,motion:plan?.motion}
}
