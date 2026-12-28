import {attitude} from './launch.mjs'
import {turnAt,radiusAt} from './spin.mjs'
import {solid} from './space/body.mjs'
import {rotate} from './space/geometry.mjs'
import {add} from './space/camera.mjs'
import {drift,diabolo} from './motion.mjs'
import {pivot} from './pendulum.mjs'
import { occupancyState } from '../../pages/20260819100800_grip_algebra/holding.js'

// Gravilator juggle-schedule.ts, ballisticVelocity, evaluated at fraction u
// of the flight. The catch position fixes all three velocity components.
export function flightPoint(scene, f, u, tick) {
  if(scene.recovery)return f.position(f.at+f.duration*u)
  const at=tick===scene.period&&f.at===0?tick:f.at
  const start = scene.releases.get(f.from) ?? pivot(scene,f.from,at/100)
  const landing=at+f.duration
  const end = pivot(scene,f.to,(landing>scene.period?landing-scene.period:landing)/100)
  const rise = f.flutter!==undefined?0:scene.gravity * (f.duration/100)**2 * u*(1-u)/2
  const point=start.map((x,i) => x + (f.offset?.[i] ?? 0) + (end[i]-x)*u + (i===1 ? rise : 0))
  return f.flutter===undefined?point:drift(scene,f,u,point)
}

function booking(scene, prop, tick) {
  if(prop.parent) return booking(scene,prop.parent,tick)
  const f = prop.flights.findLast(f => f.at <= tick) ?? prop.flights.at(-1)
  if (!f) return {held: prop.hand}
  const elapsed = (tick - f.at + scene.period) % scene.period
  return elapsed < f.duration ? {held:null, f, u:elapsed/f.duration} : {held:f.to}
}

export function handAt(scene,id,tick) {
  if(scene.recovery)return scene.recovery.hand(id,tick)
  const path = scene.paths.get(id)
  if (!path) return pivot(scene,id,tick/100)
  const i = path.findLastIndex(e=>e.at<=tick)
  const a = path.at(i), b = path[(i+1)%path.length]
  const u = ((tick-a.at+scene.period)%scene.period) / ((b.at-a.at+scene.period)%scene.period)
  return a.point.map((v,k)=>v+(b.point[k]-v)*u*u*(3-2*u))
}

// The midpoint is the prescribed ballistic reference for a free poi.
// Reconstruct both ends. The grip ceases to be a constraint in flight.
export function controlledPoi(scene,p,t){
  const {held,f,u}=booking(scene,p,t)
  const phase=turnAt(p,t,scene.period)
  const vector=angle=>radiusAt(p.options,angle,p.length)
  const cord=p.lever?rotate(attitude(p,t,scene.period,phase),[0,-p.length,0]):vector(phase)
  let handle
  if(f){
    const start=f.startTurns+Math.floor((t-f.at)/scene.period)*p.netTurns
    const a=f.start??vector(start).map(x=>x/2),b=f.end??vector(start+f.turns).map(x=>x/2)
    const center=add(add(flightPoint(scene,f,u,t),a,1-u),b,u)
    handle=add(center,cord,-0.5)
  }else handle=handAt(scene,held,t)
  return {held,handle,position:add(handle,cord),phase,u}
}

export function pose(scene, prop, tick) {
  if(scene.recovery)return scene.recovery.pose(prop,tick,booking(scene,prop,tick))
  if(prop.parent){
    const p=prop.parent,base=pose(scene,p,tick)
    const {rotation}=solid(p,p.kind,tick,scene.period,null,base.position,base.u,base.parentRotation)
    return {held:base.held,position:add(base.position,rotate(rotation,prop.offset??[0,0,0])),parentRotation:rotation}
  }
  if(prop.track) return prop.track[Math.min(scene.period,Math.max(0,Math.round(tick)))]
  if(prop.other) return diabolo(scene,prop,tick)
  if(prop.driven)return prop.frames?.[tick]??prop.driven(tick)
  if(prop.controlled) return prop.frames?.[tick]??controlledPoi(scene,prop,tick)
  if(prop.frames) return prop.frames[Math.min(scene.period,Math.max(0,Math.round(tick)))]
  const {held,f,u} = booking(scene,prop,tick)
  if(prop.retained){
    const handle=handAt(scene,held,tick)
    const offset=radiusAt(prop.options,turnAt(prop,tick,scene.period),prop.lever)
    return {held,handle,position:add(handle,offset)}
  }
  if(prop.lever){
    const q=attitude(prop,tick,scene.period,turnAt(prop,tick,scene.period))
    const offset=rotate(q,[0,prop.lever,0])
    const position=f?add(add(flightPoint(scene,f,u,tick),f.start,1-u),f.end,u):add(handAt(scene,held,tick),offset)
    return {held,u,position,handle:add(position,offset,-1)}
  }
  return {held,u,position:f ? flightPoint(scene,f,u,tick) : handAt(scene,held,tick).map((v,i)=>v+(prop.offset?.[i] ?? 0))}

}

const bins = () => ({'α':0,'ακ':0,'κ':0})

export function observe(scene) {
  const counts = scene.props.length?bins():{'∅':0}, heldTicks=Array(scene.props.length+1).fill(0)
  const signs = Array.from({length:scene.period},(_,t) => {
    const held=scene.props.map(p => booking(scene,p,t).held !== null)
    heldTicks[held.filter(Boolean).length]++
    const sign=occupancyState(held)
    counts[sign]++
    return sign
  })
  return {counts,signs:Object.freeze(signs),heldTicks}
}

// Only the latest interval is useful while scrubbing the phase slider.
const grids=new WeakMap()

// Each sign has a flow balance for each residue of the departing tick.
// See HoldingTopology.Sampling.exactIffBalanced.
export function sample({signs}, step, phase) {
  if (!Number.isInteger(step) || step < 1 || signs.length % step ||
      !Number.isInteger(phase) || phase < 0 || phase >= step) throw new RangeError('Invalid sample grid')
  let grid=grids.get(signs)
  if(grid?.step!==step){
    const empty=signs[0]==='∅'?()=>({'∅':0}):bins
    const counts=Array.from({length:step},empty), flow=Array.from({length:step},empty)
    signs.forEach((sign,i) => {
      const row=i%step
      counts[row][sign]++
      flow[row][sign]--
      flow[row][signs[(i+1)%signs.length]]++
    })
    grid={step,counts,balanced:flow.every(row=>Object.values(row).every(v=>v===0))}
    if(Object.isFrozen(signs)) grids.set(signs,grid)
  }
  return {counts:{...grid.counts[phase]},balanced:grid.balanced}
}

// Compare simultaneous centres in world coordinates, before camera projection.
export function nearest(scene,tick,objects=scene.props.map(p=>pose(scene,p,tick))) {
  const points=objects.map(p=>p.position)
  let min=Infinity,first,second
  for(let i=0;i<points.length;i++) for(let j=0;j<i;j++){
    const a=points[i],b=points[j]
    const squared=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
    if(squared<min){
      min=squared
      first=j
      second=i
    }
  }
  if(first===undefined) return null
  return {tick,distance:Math.sqrt(min),pair:scene.props[first].id+' + '+scene.props[second].id}
}

export function closestTick(scene) {
  let best=nearest(scene,0)
  for(let t=1;t<scene.period && best;t++){
    const next=nearest(scene,t)
    if(next.distance<best.distance) best=next
  }
  return best?.tick ?? 0
}
