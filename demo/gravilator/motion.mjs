import {add,dot,unit} from './space/camera.mjs'

// Prescribed travel on the lower half of an ellipse. Its foci are the stick
// tips, so the two distances always sum to the specified string length.
export function diabolo(scene,p,t){
  const a=scene.hands.get(p.hand),b=scene.hands.get(p.other)
  const span=add(b,a,-1),axis=unit(span)
  const down=Math.abs(axis[1])>0.999999?[1,0,0]:[0,-1,0]
  const radial=unit(add(down,axis,-dot(down,axis)))
  const major=p.length/2,minor=Math.sqrt(major**2-dot(span,span)/4)
  const u=p.options.travel*Math.sin(2*Math.PI*t/scene.period)
  const position=add(add(add(a,span,0.5),axis,major*u),radial,minor*Math.sqrt(1-u*u))
  return {position,held:p.hand+' + '+p.other}
}

// Local jet sampled at a world point. The footprint widens downstream.
export function airAt(scene,point){
  let velocity=[0,0,0]
  for(const s of scene.sources){
    if(!s.visible||!['wind','steam','gas','radiator'].includes(s.type)) continue
    const axis=unit(s.direction),rel=add(point,s.position,-1),distance=dot(rel,axis)
    if(distance<0) continue
    const radial=add(rel,axis,-distance),width=s.radius+s.spread*distance
    const weight=Math.min(1,distance/s.radius)*Math.exp(-dot(radial,radial)/(width*width)-distance/(s.speed*s.life))
    velocity=add(velocity,axis,s.speed*weight)
  }
  return velocity
}

export function drift(scene,f,u,point){
  if(u===0||u===1) return point
  const T=f.duration/100,t=T*u,k=f.drag,phase=Math.PI*u
  const g=scene.gravity*(f.kind==='bubble'?0.15:1)
  // Linear drag under gravity with initial velocity solved for the catch.
  point[1]+=k*T<1e-4?g*T*T*u*(1-u)/2:g/k*(T*Math.expm1(-k*t)/Math.expm1(-k*T)-t)
  const envelope=Math.sin(phase)
  point[0]+=f.flutter*envelope*Math.sin(phase*4)
  point[2]+=f.flutter*envelope*Math.cos(phase*3)
  return add(point,airAt(scene,point),envelope*Math.min(T,2)*0.28*(1-Math.exp(-k*T)))
}
