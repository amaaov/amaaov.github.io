import {shoulderLoad} from './drive.mjs'
import {fail} from './language.mjs'
import {rotate} from './space/geometry.mjs'
import {planePose,prepareLaunch,segment,gripRadius} from './launch.mjs'

export const radiusAt=(o,turns,length)=>
  rotate(planePose(o.plane,(o.angle??0)+360*turns),[0,-length,0])

export function timing(o,period,line){
  const {stop,resume,after}=o
  if(stop===undefined&&resume===undefined&&after===undefined) return
  if(!(stop>0&&stop*100<period)||[stop,resume].some(t=>t!==undefined&&Math.abs(t*100-Math.round(t*100))>1e-8))
    fail(line,'Set stop inside the scene and use hundredths of a second.')
  if(resume===undefined&&after===undefined) return
  if(!(resume>stop&&resume*100<period)) fail(line,'Set resume after stop and before the end.')
}

const tick=seconds=>Math.round(seconds*100)
const ease=x=>x*x*(3-2*x)
export function orbitTurns(o,t,period){
  const n=o.turns??1
  if(o.stop===undefined) return n*t/period
  const stop=tick(o.stop),resume=tick(o.resume)
  if(t<stop) return n*ease(t/stop)
  if(o.resume===undefined||t<=resume) return n
  return n+(o.after??n)*ease((t-resume)/(period-resume))
}

export function prepareSpin(scene,p){
  const o=p.options, flights=p.flights
  if(o.max_drive!==undefined&&(!flights.length||o.style!=='no_beat'))
    fail(p.line,'Set a drive limit on a thrown no-beat poi.')
  if(!['ball','club','pipe','ring'].includes(p.kind)&&!p.controlled){
    for(const f of flights) if([f.turns,f.launch,f.tilt,f.extra,f.depth].some(x=>x!==undefined)) fail(f.line,'Use spin and flutter on soft props.')
    return
  }
  const flat=['flat','flat_front'].includes(o.style)
  const half=o.style==='no_beat'
  if(flat&&o.plane) fail(p.line,'A flat style already sets the plane.')
  if(flat) o.plane=o.style==='flat'?'horizontal':'front'
  const guided=half||flights.some(f=>f.launch!==undefined||f.tilt!==undefined||f.extra!==undefined||f.depth!==undefined)
  if(guided&&flat) fail(p.line,'Choose either a flat or a guided launch.')
  if(guided) o.plane??='front'
  if(!p.controlled&&o.plane&&(o.spin?.some(Boolean)||o.rotation?.some(Boolean)||p.parent))
    fail(p.line,'Use a world plane without extra spin, rotation or a parent.')
  if(!flights.length&&half) fail(p.line,'Add a toss for a no-beat.')
  if(flat&&(o.turns||o.after)) fail(p.line,'Use zero turns for a flat.')
  if(half&&Math.abs(o.turns)!==0.5) fail(p.line,'Use +0.5 or -0.5 turns for a no-beat.')
  if(p.controlled){
    if(scene.options.tangles) fail(p.line,'Switch off cord contact for prescribed poi paths.')
    timing(o,scene.period,p.line)
    if(flights.length&&o.stop!==undefined) fail(p.line,'Use stop on a retained poi or its hand.')
  }
  if(!p.controlled&&o.angle!==undefined&&(flights.length||!o.plane||!o.turns||p.offset?.some(Boolean)))
    fail(p.line,'Use angle for a retained spinning grip with a plane, turns and no offset.')
  if(!flights.length){
    if(!p.controlled&&o.angle!==undefined){
      p.retained=true
      p.lever=gripRadius(p.kind,o)
      p.netTurns=o.turns
      if(!Number.isInteger(o.turns))scene.finite=true
    }
    if(p.controlled&&!Number.isInteger(orbitTurns(o,scene.period,scene.period))) scene.finite=true
    return
  }
  let net=0
  for(const f of flights){
    f.turns??=o.turns??0
    f.startTurns=net
    f.dragTurns=(o.angular_drag??scene.options.angular_drag??0)*f.duration/100
    if(flat&&f.turns) fail(f.line,'A flat throw needs zero turns.')
    net+=f.turns
  }
  if(guided) return prepareLaunch(scene,p)
  p.netTurns=net
  if(!Number.isInteger(net)) scene.finite=true
}

// One signed phase, including catch and carry. Before the first release,
// use the preceding cycle. This also covers a flight crossing tick zero.
export function turnAt(p,t,period){
  if(p.driven)return p.driven(t).phase
  if(!p.flights.length) return p.controlled||p.retained?orbitTurns(p.options,t,period):0
  const current=p.flights.findLast(f=>f.at<=t)
  const f=current??p.flights.at(-1)
  const elapsed=t-f.at+(current?0:period)
  const u=Math.min(1,elapsed/f.duration),k=f.dragTurns
  const fraction=k?Math.expm1(-k*u)/Math.expm1(-k):u
  const carry=f.sweep?f.sweep(Math.max(0,elapsed-f.duration)/f.carry):0
  return f.startTurns-(current?0:p.netTurns)+f.turns*fraction+carry
}

// Report geometry only when the two phase laws actually satisfy it.
export function spinLabel(scene,p,t){
  const o=p.options
  if(!p.controlled&&p.netTurns===undefined) return ''
  const h=scene.circles.get(p.hand)
  const plane=o.plane??'front'
  let label=''
  if(o.style==='flat'||o.style==='flat_front') return o.style.replace('_',' ')
  if(p.lever&&!p.retained){
    const {f,u}=segment(p,t,scene.period)
    const held=u>0||t===(f.at+f.duration)%scene.period
    label=(o.style==='no_beat'?'no-beat':'guided')+' · '
    if(!held){
      label+=scene.performer?'released '+f.direction:f.direction+' flight'
      if(p.controlled&&plane==='front'&&!f.tilt&&Math.abs(f.turns)===0.5){
        const lift=f.turns*f.start[0]
        if(lift*f.start[1]<-1e-10)label+=lift>0?' · starts up':' · starts down'
      }
    }
    else{
      const {speed,alpha}=f.drive(u)
      const late=(1-u)*f.carry<=(f.driveTicks??f.ramp)
      const early=u*f.carry<=(f.catchTicks??0)
      const force=late?f.driveForce:early?f.catchForce:undefined
      if(f.reversal)label+='reversal · '+(speed*f.turns>0?'incoming':'return')+' '+speed.toFixed(1)+' rad/s · '
      label+=late?'drive':early?'catch':f.steer?'steering':'carry'
      const radius=p.controlled?p.length:p.lever
      label+=' · rω² '+(radius*speed**2).toFixed(1)+' m/s² · dω/dt '+alpha.toFixed(1)+' rad/s²'
      if(p.controlled&&!f.steer) label+=' · τeff '+(p.mass*radius**2*alpha).toFixed(2)+' N·m'
      if(f.demand!==undefined)label+=' · min peak drive '+f.demand.toFixed(1)+' m/s²'
      if(force!==undefined) label+=' · pull '+force.toFixed(2)+' N'
    }
  }
  if((p.controlled||p.retained)&&!p.flights.length){
    const paused=x=>x?.stop!==undefined&&t>=tick(x.stop)&&t<tick(x.resume??Infinity)
    if(paused(h)) label='hand stopped'
    if(paused(o)) label+=(label?', ':'')+'cord stopped'
    if(h&&!h.stop&&!o.stop&&(h.plane??'front')===plane){
      if(o.turns===h.turns && o.turns && h.circle*2===p.length &&
          Math.abs((o.angle??0)-(h.angle??0))%360===180) label='midpoint isolation'
      if(Math.abs(h.turns)===1 && Number.isInteger(o.turns) && o.turns!==0&&o.turns!==h.turns){
        const n=Math.abs(o.turns-h.turns)
        label=(o.turns*h.turns>0?'inspin':'antispin')+' · '+n+(n===1?' petal':' petals')
      }
    }
    if(!label)label=scene.grips.has(p.hand)||h&&(h.turns||h.after&&t>tick(h.resume))?'moving hand':'fixed hand'
  }
  if(!label&&o.turns===undefined&&!p.flights.some(f=>f.turns)) return ''
  if(p.driven){
    const frame=p.driven(t)
    const load=p.controlled?'pull '+frame.tension.toFixed(2)+' N':'grip torque '+frame.torque.toFixed(2)+' N·m'
    return [label,plane,frame.stage,load,'shoulder load '+shoulderLoad(scene,p,t,frame).toFixed(2)+' N·m'].join(' · ')
  }
  const origin=p.lever?turnAt(p,0,scene.period):0
  const n=Number((turnAt(p,t,scene.period)-origin).toFixed(2))
  let view=o.plane??(p.controlled?'front':'')
  if(scene.performer&&view==='side'){
    const {heading,pitch}=scene.performer(t)
    const angle=Math.abs(heading%180)
    view=pitch?'room side':angle===90?'wallplane':angle%180===0?'wheelplane':'oblique'
  }
  return [label,view,n+(Math.abs(n)===1?' turn':' turns')].filter(Boolean).join(' · ')
}
