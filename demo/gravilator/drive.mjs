import {add,dot,unit} from './space/camera.mjs'
import {rotate} from './space/geometry.mjs'
import {planePose} from './launch.mjs'
import {fail} from './language.mjs'

const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]

// Magnitude of the prop load about the shoulder, excluding arm inertia.
export function shoulderLoad(scene,p,t,frame){
  const shoulder=scene.performer(t).shoulder(p.hand)
  const lever=add(frame.handle,shoulder,-1)
  return Math.hypot(...add(cross(lever,frame.force),frame.couple))
}

const blend=u=>u**4*(35+u*(-84+u*(70-20*u)))
const slope=u=>140*u**3*(1-u)**3
const curvature=u=>420*u*u*(1-u)**2*(1-2*u)

// Integrate a seventh-order speed ramp. The two ramps together cover the
// same angle as one ramp interval at cruise speed.
function driveTime(t,duration,ramp){
  const u=Math.min(t,duration-t,ramp)/ramp
  const area=ramp*u**5*(7+u*(-14+u*(10-2.5*u)))
  const span=duration-ramp
  const start=t<ramp,end=t>span
  return {phase:start?area/span:end?1-area/span:(t-ramp/2)/span,
    rate:blend(u)/span,acceleration:(end?-1:1)*slope(u)/(ramp*span),
    stage:start?'start':end?'brake':'sustain'}
}

// A C³ join also keeps the velocity of the inverse poi grip continuous.
// Radial and axial derivatives are taken with respect to loop phase.
function profile(o,t,r){
  const n=o.radii?.length
  if(!n)return [r,0,0]
  const x=n*t,i=Math.min(n-1,Math.floor(x)),u=x-i
  const delta=o.radii[(i+1)%n]-o.radii[i]
  return [o.radii[i]+delta*blend(u),delta*n*slope(u),delta*n*n*curvature(u)]
}
function orbit(o,r,clock){
  const k=2*Math.PI*o.turns,w=k*clock.rate,alpha=k*clock.acceleration
  const q=planePose(o.plane,(o.angle??0)+360*clock.phase*o.turns)
  const [radius,d,dd]=profile(o,clock.phase,r)
  const v=d*clock.rate,a=dd*clock.rate**2+d*clock.acceleration
  const wave=o.wave??0,z=wave*Math.sin(k*clock.phase),dz=wave*Math.cos(k*clock.phase)
  return {alpha,offset:rotate(q,[0,-radius,z]),
    velocity:rotate(q,[w*radius,-v,w*dz]),
    acceleration:rotate(q,[alpha*radius+2*w*v,w*w*radius-a,alpha*dz-w*w*z])}
}

export function prepareDrive(scene,line){
  if(!scene.options.drive)return
  scene.motors=new Map()
  if(scene.options.facing||scene.options.fold||scene.options.raised||scene.options.turn!=='still'||
    !scene.props.length||scene.props.length>2||scene.props.length!==scene.circles.size||scene.grips.size)
    fail(line,'Drive one or two distinct hands with a still figure.')
  for(const p of scene.props){
    const h=scene.circles.get(p.hand)
    if(!h||scene.motors.has(p.hand))fail(p.line,'Choose a separate circular hand for each driven prop.')
    setup(scene,p,h)
    scene.motors.set(p.hand,p)
  }
  scene.motor=scene.props[0]
}

function setup(scene,p,h){
  const o=p.options
  if(p.kind==='ball'||p.flights.length||
     !(p.controlled||p.retained)||h.stop!==undefined||o.stop!==undefined||
     h.plane!==o.plane||Math.abs(h.turns)!==1||!Number.isInteger(o.turns)||!o.turns||o.turns===h.turns)
    fail(p.line,'Drive one retained prop per hand, with different whole turns in the same plane.')
  if(h.radii&&(h.radii.length!==Math.abs(o.turns-h.turns)||h.angle!==o.angle||h.radii[0]!==h.circle))
    fail(p.line,'Match the petal count, starting angles and first circle radius to the radii.')
  const base=scene.hands.get(p.hand)
  const duration=scene.period/100,ramp=Math.min(0.42,duration/3)
  if(Math.abs(o.turns)*0.28>duration-ramp+1e-9)
    fail(p.line,'Slow the tempo to at least 0.28 s per prop turn outside the ramps.')
  if(p.controlled&&(o.shape&&o.shape!=='sphere'||o.height!==undefined))
    fail(p.line,'Use a spherical poi head with a radius for clearance.')
  const length=p.length??p.lever,mass=p.mass??o.mass??0.15
  // Thin hoop or a uniform slender rod about its centre.
  const height=o.height??4*o.radius
  const inertia=mass*(p.kind==='ring'?length**2:height**2*(o.scale?.[1]??1)**2/12)
  const normal=rotate(planePose(o.plane,0),[0,0,1])
  const gravity=[0,-scene.gravity,0]
  p.driven=tick=>{
    const time=tick>=0&&tick<=scene.period?tick:((tick%scene.period)+scene.period)%scene.period
    const clock=driveTime(time/100,duration,ramp)
    const hub=orbit(h,h.circle,clock),rotor=orbit(o,length,clock)
    const position=add(add(base,hub.offset),rotor.offset)
    const load=add(add(hub.acceleration,rotor.acceleration),gravity,-1)
    const force=load.map(x=>mass*x)
    const speed=Math.hypot(...add(hub.velocity,rotor.velocity))
    const result={held:p.hand,position,force,speed,phase:clock.phase*o.turns,stage:clock.stage}
    if(p.controlled){
      // Inverse dynamics: a flexible cord exerts no couple. Put the
      // grip on the ray of the required pull, one cord length away.
      const tension=Math.hypot(...force)
      if(tension<1e-8)fail(p.line,'The cord loses tension. Change the tempo or length.')
      return {...result,handle:add(position,unit(force),length),taut:true,tension,torque:0,couple:[0,0,0]}
    }
    const couple=add(cross(rotor.offset,force),normal,inertia*rotor.alpha)
    return {...result,handle:add(base,hub.offset),couple,torque:dot(normal,couple)}
  }
}
