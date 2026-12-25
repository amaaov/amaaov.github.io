import {stroke} from './stroke.mjs'
import {orbitTurns,radiusAt} from './spin.mjs'
// Relative to the grip. Up is +y. Angles start at the downward vertical.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
const scale=(v,k)=>[v[0]*k,v[1]*k,v[2]*k]
const norm=v=>Math.sqrt(dot(v,v))

function offset(d,t){
  const phase=d.frequency*t
  return add(scale(d.sway,Math.sin(phase)),d.orbit,Math.cos(phase))
}

export function pivot(scene,id,t){
  const d=scene.drives.get(id), base=scene.hands.get(id)
  const o=scene.circles?.get(id)
  if(d) return add(base,offset(d,t))
  const local=o?add(base,radiusAt(o,orbitTurns(o,t*100,scene.period),o.circle)):base
  const point=scene.performer?scene.performer(t*100).place(local):local
  return o?stroke(o,t*100,scene.period,point):point
}

function initial(p){
  const a=p.angle*Math.PI/180, b=p.azimuth*Math.PI/180
  const forward=[Math.cos(b),0,Math.sin(b)]
  const normal=[-Math.sin(b),0,Math.cos(b)]
  const radial=add(scale(forward,Math.sin(a)),[0,-Math.cos(a),0])
  const tangent=add(scale(forward,Math.cos(a)),[0,Math.sin(a),0])
  return {r:scale(radial,p.length),v:add(scale(tangent,p.length*p.omega),normal,p.sideways),taut:true}
}

// On the constraint sphere r·v = 0 and r·r'' = -|v|².
// Negative required tension releases the constraint, even above the hand.
function derivative({r,v,taut},t,p){
  const {drive,gravity,length,drag}=p
  let a=add([0,-gravity,0],v,-drag)
  if(drive) a=add(a,offset(drive,t),drive.frequency**2)
  const pull=taut ? (dot(r,a)+dot(v,v))/length : 0
  return {r:v,v:add(a,r,-pull/length),pull}
}

function step(state,t,h,p){
  const {r,v,taut}=state
  const shift=(d,dt)=>({r:add(r,d.r,dt),v:add(v,d.v,dt),taut})
  const a=derivative(state,t,p)
  const b=derivative(shift(a,h/2),t+h/2,p)
  const c=derivative(shift(b,h/2),t+h/2,p)
  const d=derivative(shift(c,h),t+h,p)
  const sum=k=>add(add(a[k],d[k]),add(b[k],c[k]),2)
  return shift({r:sum('r'),v:sum('v')},h/6)
}

// Project numerical drift away. At re-tension only the outward velocity
// relative to the grip is lost in the perfectly inelastic radial impulse.
function constrain({r,v},length){
  const unit=scale(r,1/norm(r))
  return {r:scale(unit,length),v:add(v,unit,-dot(unit,v)),taut:true}
}

function advance(state,t,h,p){
  if(state.taut && derivative(state,t,p).pull<0) state={...state,taut:false}
  const end=step(state,t,h,p)
  if(state.taut){
    const fixed=constrain(end,p.length)
    if(derivative(fixed,t+h,p).pull>=0) return fixed
    // Release at the zero of the required pull, before it could push.
    let lo=0, hi=h
    for(let i=0;i<20;i++){
      const mid=(lo+hi)/2
      const trial=constrain(step(state,t,mid,p),p.length)
      if(derivative(trial,t+mid,p).pull>=0) lo=mid
      else hi=mid
    }
    const lift=constrain(step(state,t,hi,p),p.length)
    return step({...lift,taut:false},t+hi,h-hi,p)
  }
  if(norm(end.r)<p.length) return end
  // Localise the first outward crossing, then integrate the remaining time.
  let lo=0, hi=h
  for(let i=0;i<20;i++){
    const mid=(lo+hi)/2
    if(norm(step(state,t,mid,p).r)<p.length) lo=mid
    else hi=mid
  }
  const impact=constrain(step(state,t,hi,p),p.length)
  if(derivative(impact,t+hi,p).pull<0)
    return step({...impact,taut:false},t+hi,h-hi,p)
  return constrain(step(impact,t+hi,h-hi,p),p.length)
}

export function simulate(scene,prop){
  const p={...prop,gravity:scene.gravity,drive:scene.drives.get(prop.hand)}
  let state=initial(p)
  const frames=[]
  for(let tick=0;tick<=scene.period;tick++){
    const t=tick/100
    const force=derivative(state,t,p).pull
    const velocity=p.drive ? add(state.v,offset(p.drive,t+Math.PI/(2*p.drive.frequency)),p.drive.frequency) : state.v
    frames.push({position:add(pivot(scene,p.hand,t),state.r),held:p.hand,
      tension:Math.max(0,force*p.mass),taut:state.taut && force>=0,speed:norm(velocity)})
    if(tick===scene.period) break
    // At least four RK4 substeps per display tick. Limit angular travel
    // for a short tether after a fast catch.
    const n=Math.max(4,Math.ceil(norm(state.v)*0.25/p.length))
    const h=0.01/n
    for(let i=0;i<n;i++) state=advance(state,t+i*h,h,p)
  }
  return frames
}
