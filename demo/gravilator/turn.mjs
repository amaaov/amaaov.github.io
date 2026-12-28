import {fail} from './language.mjs'
import {multiply,quaternion,rotate} from './space/geometry.mjs'
import {add} from './space/camera.mjs'
import {steer} from './launch.mjs'

// Hand coordinates are in the performer's rest frame. Flight coordinates
// stay in the room. One pirouette can be split into equal angular steps.
export function performer(scene,line){
  const {turn,begin=0,steps=1,span}=scene.options
  const {fold,raised}=scene.options
  if(fold&&(turn!=='still'||raised||scene.options.facing))fail(line,'Use a still, forward-facing stance with both legs down for the fold.')
  if(raised&&turn!=='still')fail(line,'Use a still body for knee lifts.')
  if(!turn){
    if(['begin','steps','span'].some(k=>scene.options[k]!==undefined))
      fail(line,'Choose a body turn for the timing fields.')
    return
  }
  const still=turn==='still',yaw=still||turn==='pirouette'
  if(still&&['begin','steps','span'].some(k=>scene.options[k]!==undefined)) fail(line,'Remove turn timing for a still body.')
  if(scene.hands.size!==2||!scene.hands.has('L')||!scene.hands.has('R'))
    fail(line,'Use hands named L and R for a body turn.')
  if(![1,2,4].includes(steps)||(!yaw&&steps>2))
    fail(line,'Use one, two or four steps for a pirouette or one or two flips.')
  const interval=scene.period/steps,start=begin*100,length=span===undefined?interval-start:span*100
  if(length<1||start+length>interval+1e-8)
    fail(line,'Fit each turn inside its part of the loop.')
  if(scene.drives.size||scene.releases.size||scene.props.some(p=>p.other||p.tether&&!p.controlled))
    fail(line,'Use fixed or circular hands and controlled props for body turns.')
  // Timed from the throw so the knee stays clear through follow-through.
  const lifts=raised?scene.props.flatMap(p=>p.flights):[]
  const behind=[...scene.grips.values()].some(path=>path.some(k=>k.position[2]>0))
  const facing=scene.options.facing??0
  if(!yaw&&facing)fail(line,'Set initial yaw to zero for a flip.')
  return t=>{
    const i=Math.floor(t/interval)
    const u=Math.max(0,Math.min(1,(t-i*interval-start)/length))
    const angle=still?0:(i+steer(u))*360/(yaw?steps:1)
    const pitch=yaw?0:turn==='frontflip'?-angle:angle
    const heading=facing+(yaw?angle:0)
    const rotation=quaternion([pitch,heading,0])
    // Symmetric takeoff and landing blends join the ballistic middle.
    const tuck=yaw?0:Math.sin(Math.PI*u)**2
    const lift=yaw?0:scene.gravity*(length/100)**2*u*(1-u)/2*steer(Math.min(1,5*u,5*(1-u)))
    const place=v=>add([0,1+lift,0],rotate(rotation,[v[0],v[1]-1,v[2]]))
    // Torso and arm preparation span the full step. Only the knee
    // needs a plateau high enough for the hand to pass underneath.
    const knee=(id,ramp=0.24)=>lifts.reduce((angle,f)=>{
      if(f.from!==id)return angle
      const beat=f.duration/2
      const dt=((t-f.at+beat*0.02+scene.period*1.5)%scene.period)-scene.period/2
      return Math.max(angle,2.26*steer(Math.min(1,Math.max(0,(0.5-Math.abs(dt)/beat)/ramp))))
    },0)
    let upper=place,tilt=rotation
    if(raised)tilt=multiply(rotation,quaternion([-13,0,7.5*(knee('L',0.42)-knee('R',0.42))]))
    else if(fold)tilt=quaternion([-118,0,0])
    else if(scene.motor&&scene.options.drive==='body'){
      const [x,y,z]=scene.motors.size===1?scene.motor.driven(t).handle
        :add(scene.motor.driven(t).handle,scene.props[1].driven(t).handle).map(v=>v/2)
      tilt=quaternion([8*(z+0.12)+16*(y-1.45),0,-10*x])
    }
    if(tilt!==rotation){
      upper=([a,b,c])=>add([0,fold?0.84:1,0],rotate(tilt,[a,b-1,c]))
    }
    const shoulder=id=>upper([id==='R'?0.189:-0.189,1.465,0])
    const pole=id=>{
      const side=id==='R'?1:-1
      const plane=scene.motors?.get(id)?.options.plane
      if(plane==='horizontal')return [side*0.25,1,0.7]
      if(plane==='side')return [-side*1.3,-1,0.25]
      return [side*0.85,-1,plane?1.65:0.35]
    }
    return {place,rotation,upper,tilt,shoulder,pole:scene.motor?pole:null,heading,pitch,tuck,knee,fold,behind,keyed:scene.grips.size>0}
  }
}
