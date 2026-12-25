import {add,dot,unit} from './camera.mjs'
import {rotate} from './geometry.mjs'
import {link} from './tether.mjs'

// Two equal segments. Project the preferred bend onto the plane normal
// to the reach. An out-of-reach edit draws a straight arm to the marker.
function elbow(a,b,bend){
  const reach=add(b,a,-1),axis=unit(reach)
  const normal=unit(add(bend,axis,-dot(axis,bend)))
  return add(add(a,reach,0.5),normal,Math.sqrt(Math.max(0,0.35**2-dot(reach,reach)/4)))
}

export function figure({place,rotation,tuck,heading,pitch},hands){
  const items=[],id='Body',cloth='698ca9',joint='b5cbd6',dark='425d78'
  function oval(type,position,scale,color){
    items.push({id,type,color,position,scale,rotation,effect:true,
      visible:1,roughness:0.68,metallic:0,shape:'sphere'})
  }
  function limb(type,a,b,r,color){
    items.push({...link(id,color,1,items.length,a,b,r),type,effect:true})
  }
  oval('torso',place([0,1.3,0]),[0.205,0.315,0.118],cloth)
  oval('hips',place([0,1.01,0]),[0.183,0.135,0.12],dark)
  oval('head',place([0,1.68,0]),[0.107,0.137,0.115],joint)
  oval('visor',place([0,1.701,-0.082]),[0.093,0.039,0.047],'183446')
  oval('chest',place([0,1.41,-0.108]),[0.035,0.045,0.012],'ffd26a')
  limb('neck',place([0,1.51,0]),place([0,1.59,0]),0.066,joint)
  for(const [i,side] of [-1,1].entries()){
    const x=side*0.126
    const lift=pitch?0:Math.max(0,side*Math.sin(heading*Math.PI/45))*0.065
    const hip=place([x,1,0]),knee=place([x,0.55+0.29*tuck+lift,-0.104-0.327*tuck])
    const ankle=place([x,0.105+0.49*tuck+lift,0.02])
    limb('thigh',hip,knee,0.077,dark)
    limb('shin',knee,ankle,0.051,cloth)
    oval('knee',knee,[0.069,0.069,0.069],dark)
    oval('shoe',place([x,0.064+0.49*tuck+lift,-0.032]),[0.065,0.063,0.125],joint)
    const grip=hands.find(h=>h.id===(i?'R':'L'))
    const shoulder=place([0.189*side,1.465,0])
    const jointPos=elbow(shoulder,grip.position,rotate(rotation,[side*0.4,-1,0.6]))
    limb('arm',shoulder,jointPos,0.048,cloth)
    limb('forearm',jointPos,grip.position,0.036,joint)
    oval('shoulder',shoulder,[0.078,0.078,0.078],cloth)
    oval('elbow',jointPos,[0.049,0.049,0.049],joint)
    oval('grip',grip.position,[0.052,0.052,0.052],i?'ffad75':'72e2ed')
  }
  return items
}
