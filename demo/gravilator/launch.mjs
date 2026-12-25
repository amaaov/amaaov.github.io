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

// Piecewise linear angular rates. The trapezoids integrate to exactly
// the signed hold angle. Rates are in turns per normalized hold here.
function transition(f,next){
  const sign=Math.sign(f.turns)
  const gap=(next.launch-f.launch)/360-f.turns
  const delta=sign*(wrap(sign*gap,1)+f.extra)
  const a=rate(f,1)*f.carry,b=rate(next,0)*f.carry
  const w=delta===0?0.25:Math.min(0.25,Math.abs(delta)/(Math.abs(a)+Math.abs(b)))
  f.ramp=w*f.carry
  const middle=(delta-w*(a+b)/2)/(1-w)
  const m=0.8*middle,n=1.2*middle
  const ramp=(x,y,t,d)=>x*t+(y-x)*t*t/(2*d)
  // A constant angular drive on each interval fixes both angular
  // velocity and displacement. Units here are radians and seconds.
  f.drive=u=>{
    const [v,z,d,t]=u<w?[a,m,w,u]:u>1-w?[n,b,w,u+w-1]:[m,n,1-2*w,u-w]
    const scale=100/f.carry
    return {speed:2*Math.PI*scale*(v+(z-v)*t/d),alpha:2*Math.PI*scale**2*(z-v)/d}
  }
  f.sweep=u=>{
    if(u<w) return ramp(a,m,u,w)
    if(u>1-w) return delta-ramp(b,n,1-u,w)
    return w*(a+m)/2+ramp(m,n,u-w,1-2*w)
  }
  return delta
}

export function prepareLaunch(scene,p){
  const flights=p.flights,o=p.options
  if(!['poi','club'].includes(p.kind)||p.offset?.some(Boolean))
    fail(p.line,'Use an unshifted club or poi for a guided throw.')
  p.lever=p.controlled?p.length/2:1.55*(o.height?o.height/4:o.radius)*(o.scale?.[1]??1)
  for(const [i,f] of flights.entries()){
    for(const id of [f.from,f.to]){
      const h=scene.circles.get(id)
      if(!h||h.stop!==undefined||!Number.isInteger(h.turns)||!h.turns)
        fail(f.line,'Use an uninterrupted hand circle with whole turns.')
    }
    f.carry=(flights[i+1]?.at??flights[0].at+scene.period)-f.at-f.duration
    if(o.style==='no_beat'&&Math.abs(f.turns)!==0.5)
      fail(f.line,'Use a signed half turn for a no-beat.')
    if(f.carry<3||!f.turns) fail(f.line,'Leave time to carry and drive a nonzero turn.')
    f.launch??=o.angle??Math.sign(f.turns)*(o.style==='no_beat'?45:90)
    f.extra??=0
    f.tilt??=0
    const q=frame(p,f,f.launch)
    if(vector(q,1)[1]<-0.999999) fail(f.line,'Launch from the rising swing, away from vertical down.')
    const tangent=rotate(q,[Math.sign(f.turns),0,0])
    const yaw=(scene.options.facing??0)*radians
    const toward=dot(tangent,[-Math.sin(yaw),0,-Math.cos(yaw)])
    f.direction=Math.abs(tangent[1])>1-1e-8?'vertical':
      Math.abs(toward)<1e-8?'sideways':toward>0?'forward':'backward'
    f.start=vector(q,p.lever)
    f.end=vector(frame(p,f,f.launch+360*f.turns),p.lever)
  }
  let net=0
  for(const [i,f] of flights.entries()){
    const next=flights[(i+1)%flights.length]
    f.startTurns=net
    f.steer=wrap(next.tilt-f.tilt+180,360)-180
    net+=f.turns+transition(f,next)
  }
  p.netTurns=Math.round(net)
}

export function segment(p,t,period){
  const f=p.flights.findLast(f=>f.at<=t)??p.flights.at(-1)
  const u=Math.max(0,(wrap(t-f.at,period)-f.duration)/f.carry)
  return {f,u,tilt:f.tilt+f.steer*u*u*(3-2*u)}
}

export function attitude(p,t,period,turns){
  const {tilt}=segment(p,t,period)
  const angle=p.flights[0].launch+360*(turns%1)
  return planePose(p.options.plane,angle+(p.controlled?0:180),tilt)
}
