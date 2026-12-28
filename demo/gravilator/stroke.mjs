import {matchKeys} from './grip.mjs'
import {fail} from './language.mjs'
import {add} from './space/camera.mjs'
import {rotate} from './space/geometry.mjs'
import {frame,planePose,rate,steer,wrap} from './launch.mjs'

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
  const late=scene.options.approach==='late'
  for(const p of scene.props) if(p.lever!==undefined) for(const [index,f] of p.flights.entries()){
    const point=(id,t)=>pivot(scene,id,t/100)
    const land=(f.at+f.duration)%period
    // Grip depth is measured in the body frame at each contact. Keep
    // both endpoints fixed in the room for the entire ballistic flight.
    const depth=t=>{
      const delta=[0,0,f.depth??0]
      return scene.performer?rotate(scene.performer(t).rotation,delta):delta
    }
    const a=add(add(point(f.from,f.at),f.start),depth(f.at))
    const b=add(add(point(f.to,land),f.end),depth(land))
    const drift=add(b,a,-1).map(x=>x/f.duration)
    for(const u of [0,1]){
      const id=u?f.to:f.from,t=u?land:f.at,h=circles.get(id)
      const tangent=p.lever?rotate(frame(p,f,f.launch+360*f.turns*u),[p.lever,0,0]):[0,0,0]
      const velocity=add(drift,tangent,-2*Math.PI*rate(f,u))
      velocity[1]+=gravity*f.duration*(0.5-u)/10000
      const axis=planePose(h.plane,(h.angle??0)+360*h.turns*t/period)
      // Include the moving body in the baseline velocity before fitting
      // the world-space correction. Knots are installed after this pass.
      const speedAtGrip=scene.performer
        ?add(point(id,t+0.001),point(id,t-0.001),-1).map(x=>x/0.002)
        :rotate(axis,[h.circle*2*Math.PI*h.turns/period,0,0])
      const dv=add(velocity,speedAtGrip,-1)
      if(!events.has(h)) events.set(h,[])
      const k={id,t,dv,line:f.line,depth:depth(t),width:scene.performer?19:34,catching:Boolean(u)}
      if(p.controlled){
        const hold=u?f:p.flights.at(index-1)
        // Allow the grip to return toward its orbit during a short brake.
        if(hold.reversal)k.width=Math.min(k.width,18)
        const omega=2*Math.PI*rate(f,u)
        const cord=add(u?f.end:f.start,u?f.end:f.start)
        const head=add(point(id,t),cord)
        const speed=add(velocity,tangent,2*omega)
        const radius=x=>{
          const v=1-u+x/hold.carry
          const a=hold.launch+360*(hold.turns+hold.sweep(v))
          const tilt=hold.tilt+hold.steer*steer(v)
          return rotate(planePose(p.options.plane,a,tilt),[0,-p.length,0])
        }
        // Catch enters the next hold at phase zero. Launch ends the previous hold.
        k.pull={side:u?1:-1,hold,ramp:hold.ramp,omega,head,speed,gravity,radius,
          force:p.mass*p.length*(100*omega)**2}
      }
      events.get(h).push(k)
    }
  }
  matchKeys(scene,pivot,events)
  scene.approaches=Boolean(scene.performer&&events.size)
  for(const [h,knots] of events){
    knots.sort((a,b)=>a.t-b.t)
    for(const [i,k] of knots.entries()){
      const left=k.t-(knots[i-1]?.t??knots.at(-1).t-period)
      const right=(knots[i+1]?.t??knots[0].t+period)-k.t
      if(!left) fail(k.line,'Separate guided events at one hand.')
      if(scene.approaches)k.lead=late&&k.catching?Math.min(k.width,9):k.width
      // The wrist must clear the shin before the knee starts to drop.
      if(scene.options.raised&&!k.catching){
        k.lead=8
        k.width=10
      }
      k.before=Math.min(left/2,24)
      k.after=Math.min(right/2,24)
      const a=k.pull
      if(a){
        // The entire catch-to-release stroke belongs to this one poi.
        const next=knots[(i+1)%knots.length]
        if(a.side===1&&next.pull?.hold!==a.hold)
          fail(k.line,'Release the guided poi before the next catch at this hand.')
        const width=a.side<0?k.before:k.after
        a.drive=Math.min(width/3,a.ramp*0.9,scene.performer?2:6,a.hold.reversal?a.hold.carry/12:Infinity,0.7/Math.abs(a.omega))
        const flight=a.side<0?'driveTicks':'catchTicks'
        a.hold[flight]=a.drive
        a.hold[a.side<0?'driveForce':'catchForce']=a.force
        const correction=x=>add(supported(a,a.side*x),pivot(scene,k.id,(k.t+a.side*x)/100),-1)
        a.shift=correction(a.drive)
        const eps=Math.min(0.001,a.drive/10)
        const plus=correction(a.drive+eps),minus=correction(a.drive-eps)
        a.slope=add(plus,minus,-1).map(v=>v/(2*eps))
        a.curve=add(add(plus,minus),a.shift,-2).map(v=>v/eps**2)
      }
    }
    if(scene.performer)fitReach(scene,pivot,knots)
    h.knots=knots
  }
}

// Choose one support interval for each side of the movement at compile
// time. A per-frame clamp would introduce a new jerk at full extension.
function fitReach(scene,pivot,knots){
  for(const [i,a] of knots.entries()){
    const b=knots[(i+1)%knots.length]
    const span=wrap(b.t-a.t,scene.period)||scene.period
    const samples=[]
    for(let d=1;d<span;d++){
      if(d>a.width+2&&span-d>b.lead+2)continue
      const t=(a.t+d)%scene.period
      samples.push([d,pivot(scene,a.id,t/100),scene.performer(t).shoulder(a.id)])
    }
    for(;;){
      let out=false,into=false
      for(const [d,base,shoulder] of samples){
        const point=bridge(a,b,span,d,base)
        if(Math.hypot(...add(point,shoulder,-1))<=0.675)continue
        if(d<=a.width+2&&a.width>9)out=true
        if(span-d<=b.lead+2&&b.lead>9)into=true
      }
      if(!out&&!into)break
      if(out)a.width=Math.max(9,a.width-2)
      if(into)b.lead=Math.max(9,b.lead-2)
    }
  }
}

export function stroke(h,t,period,base){
  if(!h.knots) return base
  const i=h.knots.findLastIndex(k=>k.t<=t)
  const a=h.knots.at(i),b=h.knots[(i+1)%h.knots.length]
  const dt=wrap(t-a.t,period),span=wrap(b.t-a.t,period)||period
  return bridge(a,b,span,dt,base)
}

// Quintic Hermite basis at one end. Distance and derivatives point
// into the interval. Each contribution vanishes to second order at x=1.
function correction(base,k,side,d,width){
  if(d>=width) return base
  const x=d/width,y=1-x,a=k.pull
  const velocity=d*y**3*(1+3*x)
  if(a?.side!==side) return add(base,k.dv,side*velocity)
  const position=add(base,a.shift,steer(y))
  return add(add(position,a.slope,velocity),a.curve,d*d*y**3/2)
}

function bridge(a,b,span,dt,base){
  const left=a.pull?.side===1?a.pull.drive:0
  const right=b.pull?.side===-1?b.pull.drive:0
  if(dt<left) return add(supported(a.pull,dt),a.depth)
  if(span-dt<right) return add(supported(b.pull,dt-span),b.depth)
  const shift=add(a.depth,add(b.depth,a.depth,-1),steer((dt-left)/(span-left-right)))
  const gap=span-left-right
  const path=correction(base,a,1,dt-left,Math.min(gap,a.width))
  return add(correction(path,b,-1,span-dt-right,Math.min(gap,b.lead??a.width)),shift)
}
