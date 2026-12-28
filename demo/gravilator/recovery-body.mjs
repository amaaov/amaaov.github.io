import {add} from './space/camera.mjs'
import {quaternion,rotate} from './space/geometry.mjs'
import {steer} from './launch.mjs'

const blend=(t,a,b)=>steer(Math.max(0,Math.min(1,(t-a)/(b-a))))
const mix=(a,b,u)=>add(a,add(b,a,-1),u)

// Coordinates are metres, times in score ticks, endpoint speeds in m/s.
// A compact quintic correction joins the rest of the curve at zero speed
// and acceleration. Keep the two endpoint corrections local to the stroke.
export function path(keys){
  return t=>{
    const i=keys.findLastIndex(([at])=>at<=t)
    const [a,p,v,width=17]=keys[i]
    if(i===keys.length-1)return p
    const [b,q,w,end=17]=keys[i+1]
    let point=mix(p,q,blend(t,a,b))
    function slope(speed,d,span){
      const x=Math.abs(d)/Math.min(span,b-a)
      if(speed&&x<1)point=add(point,speed,d/100*(1-x)**3*(1+3*x))
    }
    slope(v,t-a,width)
    slope(w,t-b,end)
    return point
  }
}

export function recoveryBody(mode,ground,radius,kick){
  const foot=mode==='foot'
  const stance=id=>[id==='L'?-0.16:0.16,0.064,-0.05]
  const [x,,z]=ground
  const gap=0.065+radius
  const left=path([[0,stance('L')],[665,stance('L')],[710,[x-gap,0.064,z+0.085]],
    [750,[0.18-2*gap,0.064,z+0.085]],[795,stance('L')]])
  const right=path([[0,stance('R')],[665,stance('R')],[708,[0.18,0.064,z+0.085]],
    [784,[0.18,0.064,z+0.085]],[800,add(kick.start,[0,-gap,0.085]),kick.speed,12],
    [812,[0.20,0.57,-0.57]],[867,stance('R')]])
  const shoe=(id,t)=>{
    if(!foot)return stance(id)
    if(id==='L')return left(t)
    const p=right(t)
    if(t<775||t>=800)return p
    // A monotone lift must reach the ballistic launch speed. Matching a
    // compact slope correction alone produced a second dip before release.
    const rise=kick.start[1]-gap-0.064
    return [p[0],0.064+rise*((t-775)/25)**(kick.speed[1]*0.25/rise),p[2]]
  }
  const scoop=t=>{
    if(t<750)return [left(t)[0]+gap,radius,z]
    const angle=Math.PI/2*blend(t,750,775)
    return add(shoe('R',t),[-gap*Math.cos(angle),gap*Math.sin(angle)+(radius-0.064)*Math.cos(angle),-0.085])
  }
  const body=t=>{
    const down=blend(t,495,570)-blend(t,foot?623:688,foot?713:mode==='rise'?955:803)
    const tilt=quaternion([-96*down,0,0]),rotation=quaternion([0,0,0])
    const step=foot?blend(t,665,710)-blend(t,812,867):0
    const shift=[0,-0.38*down-0.055*step,-0.05*down-0.09*step]
    const place=v=>add(v,shift)
    const upper=([a,b,c])=>add(place([0,1,0]),rotate(tilt,[a,b-1,c]))
    const shoulder=id=>upper([id==='L'?-0.189:0.189,1.465,0])
    return {place,upper,tilt,rotation,shoulder,heading:0,pitch:0,tuck:0,knee:()=>0,
      shoe:id=>shoe(id,t),pole:id=>[id==='L'?-0.85:0.85,-1,0.38]}
  }
  return {body,scoop}
}
