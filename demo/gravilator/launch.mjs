import {fail} from './language.mjs'
import {add,dot,radians} from './space/camera.mjs'
import {rotate,quaternion} from './space/geometry.mjs'

export function planePose(plane,angle,tilt=0){
  if(plane==='horizontal') return quaternion([-90+tilt,0,angle])
  return quaternion([0,(plane==='side'?90:0)+tilt,angle])
}

export const wrap=(x,n)=>(x%n+n)%n
export const frame=(p,f,a)=>planePose(p.options.plane,a,f.tilt)
const vector=(q,r)=>rotate(q,[0,-r,0])
export const rate=(f,u)=>f.turns/f.duration*(f.dragTurns?
  f.dragTurns*Math.exp(-f.dragTurns*u)/-Math.expm1(-f.dragTurns):1)

// Smooth angular rates integrate to the same area as linear ramps.
// The quintic plane blend has zero first and second endpoint derivatives.
export const steer=u=>u*u*u*(10+u*(6*u-15))
const ease=x=>x*x*(3-2*x)
const area=x=>x*x*x*(1-x/2)
const ramp=(a,b,t,d)=>a*t+(b-a)*d*area(t/d)

function transition(f,next){
  const sign=Math.sign(f.turns)
  const gap=(next.launch-f.launch)/360-f.turns
  const forward=wrap(sign*gap,1)
  // On reversal, brake early if the outgoing direction reaches launch sooner.
  const reverse=sign*next.turns<0&&!f.extra&&forward>0.5
  const delta=sign*(forward+f.extra-(reverse?1:0))
  const a=rate(f,1)*f.carry,b=rate(next,0)*f.carry
  f.reversal=sign*next.turns<0
  // Spread braking over more of the dwell instead of snapping through zero.
  const w=f.reversal?0.4:delta===0?0.25:Math.min(0.25,Math.abs(delta)/(Math.abs(a)+Math.abs(b)))
  f.ramp=w*f.carry
  const middle=(delta-w*(a+b)/2)/(1-w)
  const m=(f.reversal?0.95:0.8)*middle,n=2*middle-m
  f.drive=u=>{
    const [v,z,d,t]=u<w?[a,m,w,u]:u>1-w?[n,b,w,u+w-1]:[m,n,1-2*w,u-w]
    const scale=100/f.carry
    const x=t/d
    return {speed:2*Math.PI*scale*(v+(z-v)*ease(x)),alpha:2*Math.PI*scale**2*(z-v)*6*x*(1-x)/d}
  }
  f.sweep=u=>{
    if(u<w) return ramp(a,m,u,w)
    if(u>1-w) return delta-ramp(b,n,1-u,w)
    return w*(a+m)/2+ramp(m,n,u-w,1-2*w)
  }
  return delta
}

export function gripRadius(kind,o){
  const grip=kind==='ring'?(o.height??2*o.radius)*(1-(o.thickness??0.16*o.radius)/(2*o.radius))/2:
    kind==='pipe'?(o.height??2*o.radius)/2:1.55*(o.height?o.height/4:o.radius)
  return grip*(o.scale?.[1]??1)
}

// In the hand frame a taut point mass has tangential acceleration Lα.
// Along the radius the cord may pull but never push. Project gravity
// onto both axes to bound the required hand acceleration from below.
function driveDemand(p,f,g){
  let peak=0
  const steps=Math.max(64,f.carry*2)
  for(let i=0;i<=steps;i++){
    const u=i/steps,{speed,alpha}=f.drive(u)
    const a=(f.launch+360*(f.turns+f.sweep(u)))*radians
    const tangent=-g*Math.sin(a)-p.length*alpha
    const radial=Math.min(0,g*Math.cos(a)+p.length*speed**2)
    peak=Math.max(peak,Math.hypot(tangent,radial))
  }
  return peak
}

export function prepareLaunch(scene,p){
  const flights=p.flights,o=p.options
  const centered=p.kind==='ball'
  if(centered&&flights.some(f=>f.launch!==undefined||f.tilt!==undefined||f.extra!==undefined))
    fail(p.line,'Use Grip depth alone for a centred ball.')
  if((!centered&&!['poi','club','ring'].includes(p.kind))||p.offset?.some(Boolean))
    fail(p.line,'Use an unshifted ball, club, ring or poi for a guided throw.')
  p.lever=centered?0:p.controlled?p.length/2:gripRadius(p.kind,o)
  for(const [i,f] of flights.entries()){
    for(const id of [f.from,f.to]){
      const h=scene.circles.get(id)
      if(!h||h.stop!==undefined||!Number.isInteger(h.turns)||!h.turns)
        fail(f.line,'Use an uninterrupted hand circle with whole turns.')
    }
    f.carry=(flights[i+1]?.at??flights[0].at+scene.period)-f.at-f.duration
    if(o.style==='no_beat'&&Math.abs(f.turns)!==0.5)
      fail(f.line,'Use a signed half turn for a no-beat.')
    if(centered){
      if(f.carry<3)fail(f.line,'Leave time to carry the ball.')
      f.start=f.end=[0,0,0]
      continue
    }
    if(f.carry<3||!f.turns) fail(f.line,'Leave time to carry and drive a nonzero turn.')
    f.launch??=o.angle??Math.sign(f.turns)*(o.style==='no_beat'?45:90)
    f.extra??=0
    f.tilt??=0
    const q=frame(p,f,f.launch)
    if(vector(q,1)[1]<-0.999999) fail(f.line,'Launch from the rising swing, away from vertical down.')
    const tangent=rotate(q,[Math.sign(f.turns),0,0])
    const yaw=(scene.options.facing??0)*radians
    const front=scene.performer?rotate(scene.performer(f.at).rotation,[0,0,-1]):[-Math.sin(yaw),0,-Math.cos(yaw)]
    const toward=dot(tangent,front)
    f.direction=Math.abs(tangent[1])>1-1e-8?'vertical':
      Math.abs(toward)<1e-8?'sideways':toward>0?'forward':'backward'
    f.start=vector(q,p.lever)
    f.end=vector(frame(p,f,f.launch+360*f.turns),p.lever)
  }
  if(centered){
    p.netTurns=flights.reduce((sum,f)=>sum+f.turns,0)
    if(!Number.isInteger(p.netTurns))scene.finite=true
    return
  }
  let net=0
  for(const [i,f] of flights.entries()){
    const next=flights[(i+1)%flights.length]
    f.startTurns=net
    f.steer=wrap(next.tilt-f.tilt+180,360)-180
    net+=f.turns+transition(f,next)
    if(o.max_drive!==undefined){
      if(f.steer||o.plane==='horizontal')fail(f.line,'Use a fixed vertical plane for the drive limit.')
      f.demand=driveDemand(p,f,scene.gravity)
      if(f.demand>o.max_drive)fail(f.line,'Drive needs at least '+f.demand.toFixed(1)+' m/s². Adjust dwell, length or drive limit.')
    }
  }
  p.netTurns=Math.round(net)
}

export function segment(p,t,period){
  const f=p.flights.findLast(f=>f.at<=t)??p.flights.at(-1)
  const u=Math.max(0,(wrap(t-f.at,period)-f.duration)/f.carry)
  return {f,u,tilt:f.tilt+f.steer*steer(u)}
}

export function attitude(p,t,period,turns){
  const {tilt}=segment(p,t,period)
  const angle=p.flights[0].launch+360*(turns%1)
  return planePose(p.options.plane,angle+(p.controlled?0:180),tilt)
}
