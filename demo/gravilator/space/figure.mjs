import {add,dot,unit} from './camera.mjs'
import {rotate} from './geometry.mjs'
import {link} from './tether.mjs'

// Two equal segments. Project the preferred bend onto the plane normal
// to the reach. An out-of-reach edit draws a straight arm to the marker.
export function elbow(a,b,bend,length=0.35){
  const reach=add(b,a,-1),axis=unit(reach)
  const normal=unit(add(bend,axis,-dot(axis,bend)))
  return add(add(a,reach,0.5),normal,Math.sqrt(Math.max(0,length**2-dot(reach,reach)/4)))
}

export function figure({place,rotation,upper,tilt,pole,shoulder:jointAt,tuck,heading,pitch,knee:liftAngle,fold,behind,keyed,shoe},hands){
  const items=[],id='Body',cloth='698ca9',joint='b5cbd6',dark='425d78'
  function oval(type,position,scale,color,orientation=tilt){
    items.push({id,type,color,position,scale,rotation:orientation,effect:true,
      visible:1,roughness:0.68,metallic:0,shape:'sphere'})
  }
  function limb(type,a,b,r,color){
    items.push({...link(id,color,1,items.length,a,b,r),type,effect:true})
  }
  oval('torso',upper([0,1.3,0]),[0.205,0.315,0.118],cloth)
  oval('hips',place([0,fold?0.84:1.01,0]),[0.183,0.135,0.12],dark,rotation)
  oval('head',upper([0,1.68,0]),[0.107,0.137,0.115],joint)
  oval('visor',upper([0,1.701,-0.082]),[0.093,0.039,0.047],'183446')
  oval('chest',upper([0,1.41,-0.108]),[0.035,0.045,0.012],'ffd26a')
  limb('neck',upper([0,1.51,0]),upper([0,1.59,0]),0.066,joint)
  for(const [i,side] of [-1,1].entries()){
    const grip=hands.find(h=>h.id===(i?'R':'L'))
    const kneeAngle=liftAngle(grip.id)
    const x=side*0.126
    const lift=pitch?0:Math.max(0,side*Math.sin(heading*Math.PI/45))*0.065
    const rise=0.45*(1-Math.cos(kneeAngle)),forward=0.45*Math.sin(kneeAngle)
    const foot=shoe?.(grip.id)
    const hip=place([x,fold?0.84:1,0])
    const ankle=foot?add(foot,[0,0.041,0.065]):fold?[0.46*side,0.105,0.035]:place([x,0.105+rise+0.49*tuck+lift,0.02-forward])
    const knee=foot?elbow(hip,ankle,[side*0.42,0,-1],0.45):fold?[0.37*side,0.49,-0.15]:place([x,0.55+rise+0.29*tuck+lift,-0.104-0.327*tuck-forward])
    limb('thigh',hip,knee,0.077,dark)
    limb('shin',knee,ankle,0.051,cloth)
    oval('knee',knee,[0.069,0.069,0.069],dark)
    oval('shoe',foot??(fold?[0.46*side,0.064,-0.02]:place([x,0.064+rise+0.49*tuck+lift,-0.032-forward])),[0.065,0.063,0.125],joint,rotation)
    if(foot)oval('toe',add(foot,[0,0,-0.085]),[0.065,0.064,0.065],dark,rotation)
    const shoulder=jointAt(grip.id)
    const z=grip.position[2]
    // Steer continuously around the side. A clipped bend direction
    // introduced a visible elbow snap as the wrist crossed the body plane.
    const back=0.5+0.5*Math.tanh(6*(z-0.125))
    const bend=pole?pole(grip.id):fold?[side*0.08,-1,0]
      :behind?[side*(0.15+0.25*back+z-Math.hypot(z,0.06)),-1,0.7*Math.tanh((2*z-0.4)/0.7)]
      :keyed?[side*(0.84+liftAngle(grip.id,0.42)),-1,0]
      :[side*0.4,-1,0.6]
    const jointPos=elbow(shoulder,grip.position,rotate(rotation,bend))
    limb('arm',shoulder,jointPos,0.048,cloth)
    limb('forearm',jointPos,grip.position,0.036,joint)
    oval('shoulder',shoulder,[0.078,0.078,0.078],cloth)
    oval('elbow',jointPos,[0.049,0.049,0.049],joint)
    oval('grip',grip.position,[0.052,0.052,0.052],i?'ffad75':'72e2ed')
  }
  return items
}
