import {add} from './space/camera.mjs'
import {rotate} from './space/geometry.mjs'
import {frame,planePose,rate,wrap} from './launch.mjs'

// Solve for the moving hand locally. In ticks the prescribed head
// acceleration is gravity minus omega² times the instantaneous cord.
// Integrate twice from the airborne boundary by 5-point Gauss quadrature.
const nodes=[[0,0.5688888888888889],[0.5384693101056831,0.4786286704993665],
  [0.906179845938664,0.2369268850561891]]
const weights=nodes.flatMap(([n,w])=>(n?[1-n,1+n]:[1]).map(x=>[x/2,w*(1-x/2)/2]))
function supported({head,speed,gravity,omega,radius},dt){
  let point=add(head,speed,dt)
  point[1]-=gravity*dt*dt/20000
  for(const [x,w] of weights) point=add(point,radius(x*dt),-w*(dt*omega)**2)
  return add(point,radius(dt),-1)
}

// Match the velocity of the grip to the ballistic centre minus the
// rotating lever. A local correction to the hand orbit vanishes at each
// event and has zero value and derivative at both ends of its support.
export function matchHands(scene,pivot){
  const {period,gravity,circles}=scene
  const events=new Map()
  for(const p of scene.props) if(p.lever) for(const [index,f] of p.flights.entries()){
    const point=(id,t)=>pivot(scene,id,t/100)
    const land=(f.at+f.duration)%period
    const a=add(point(f.from,f.at),f.start),b=add(point(f.to,land),f.end)
    const drift=add(b,a,-1).map(x=>x/f.duration)
    for(const u of [0,1]){
      const id=u?f.to:f.from,t=u?land:f.at,h=circles.get(id)
      const tangent=rotate(frame(p,f,f.launch+360*f.turns*u),[p.lever,0,0])
      const velocity=add(drift,tangent,-2*Math.PI*rate(f,u))
      velocity[1]+=gravity*f.duration*(0.5-u)/10000
      const axis=planePose(h.plane,(h.angle??0)+360*h.turns*t/period)
      const dv=add(velocity,rotate(axis,[h.circle,0,0]),-2*Math.PI*h.turns/period)
      if(!events.has(h)) events.set(h,[])
      const k={id,t,dv,line:f.line}
      if(p.controlled){
        const hold=u?f:p.flights.at(index-1)
        const omega=2*Math.PI*rate(f,u)
        const cord=add(u?f.end:f.start,u?f.end:f.start)
        const head=add(point(id,t),cord)
        const speed=add(velocity,tangent,2*omega)
        const radius=x=>{
          const v=1-u+x/hold.carry
          const a=hold.launch+360*(hold.turns+hold.sweep(v))
          const tilt=hold.tilt+hold.steer*v*v*(3-2*v)
          return rotate(planePose(p.options.plane,a,tilt),[0,-p.length,0])
        }
        // Catch enters the next hold at phase zero. Launch ends the previous hold.
        k.pull={side:u?1:-1,hold,ramp:hold.ramp,omega,head,speed,gravity,radius,
          force:p.mass*p.length*(100*omega)**2}
      }
      events.get(h).push(k)
    }
  }
  for(const [h,knots] of events){
    knots.sort((a,b)=>a.t-b.t)
    for(const [i,k] of knots.entries()){
      const left=k.t-(knots[i-1]?.t??knots.at(-1).t-period)
      const right=(knots[i+1]?.t??knots[0].t+period)-k.t
      if(!left) fail(k.line,'Separate guided events at one hand.')
      k.before=Math.min(left/2,24)
      k.after=Math.min(right/2,24)
      const a=k.pull
      if(a){
        const width=a.side<0?k.before:k.after
        a.drive=Math.min(width/3,a.ramp*0.9,6,0.7/Math.abs(a.omega))
        const flight=a.side<0?'driveTicks':'catchTicks'
        a.hold[flight]=a.drive
        a.hold[a.side<0?'driveForce':'catchForce']=a.force
        const correction=x=>add(supported(a,a.side*x),pivot(scene,k.id,(k.t+a.side*x)/100),-1)
        a.shift=correction(a.drive)
        const eps=Math.min(0.0001,a.drive/10)
        a.slope=add(correction(a.drive+eps),correction(a.drive-eps),-1)
          .map(v=>v*(width-a.drive)/(2*eps))
      }
    }
    h.knots=knots
  }
}

export function stroke(h,t,period,base){
  for(const k of h.knots??[]){
    const dt=wrap(t-k.t+period/2,period)-period/2
    const width=dt<0?k.before:k.after
    if(Math.abs(dt)>=width) continue
    const a=k.pull
    if(!a||dt*a.side<=0) return add(base,k.dv,dt*(1-(dt/width)**2)**3)
    if(Math.abs(dt)<=a.drive) return supported(a,dt)
    // Hermite return to the reference orbit, matching both endpoint velocities.
    const x=(Math.abs(dt)-a.drive)/(width-a.drive)
    return add(add(base,a.shift,(1+2*x)*(1-x)**2),a.slope,x*(1-x)**2)
  }
  return base
}
