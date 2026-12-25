import {fail} from './language.mjs'
import {quaternion,rotate} from './space/geometry.mjs'
import {add} from './space/camera.mjs'
import {steer} from './launch.mjs'

// Hand coordinates are in the performer's rest frame. Flight coordinates
// stay in the room. One pirouette can be split into equal angular steps.
export function performer(scene,line){
  const {turn,begin=0,steps=1,span}=scene.options
  if(!turn){
    if(['begin','steps','span'].some(k=>scene.options[k]!==undefined))
      fail(line,'Choose a body turn for the timing fields.')
    return
  }
  const yaw=turn==='pirouette'
  if(scene.hands.size!==2||!scene.hands.has('L')||!scene.hands.has('R'))
    fail(line,'Use hands named L and R for a body turn.')
  if(![1,2,4].includes(steps)||(!yaw&&steps>2))
    fail(line,'Use one, two or four steps for a pirouette or one or two flips.')
  const interval=scene.period/steps,start=begin*100,length=span===undefined?interval-start:span*100
  if(length<1||start+length>interval+1e-8)
    fail(line,'Fit each turn inside its part of the loop.')
  if(scene.drives.size||scene.releases.size||scene.props.some(p=>p.other||p.tether&&!p.controlled))
    fail(line,'Use fixed or circular hands and controlled props for body turns.')
  const facing=scene.options.facing??0
  if(!yaw&&facing)fail(line,'Set initial yaw to zero for a flip.')
  return t=>{
    const i=Math.floor(t/interval)
    const u=Math.max(0,Math.min(1,(t-i*interval-start)/length))
    const angle=(i+steer(u))*360/(yaw?steps:1)
    const pitch=yaw?0:turn==='frontflip'?-angle:angle
    const heading=facing+(yaw?angle:0)
    const rotation=quaternion([pitch,heading,0])
    // Symmetric takeoff and landing blends join the ballistic middle.
    const tuck=yaw?0:Math.sin(Math.PI*u)**2
    const lift=yaw?0:scene.gravity*(length/100)**2*u*(1-u)/2*steer(Math.min(1,8*u,8*(1-u)))
    const place=v=>add([0,1+lift,0],rotate(rotation,[v[0],v[1]-1,v[2]]))
    return {place,rotation,heading,pitch,tuck}
  }
}
