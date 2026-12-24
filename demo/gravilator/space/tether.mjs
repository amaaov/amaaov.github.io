import {add,dot,unit,radians} from './camera.mjs'
import {handAt} from '../model.mjs'

const links=24
const scale=(v,s)=>[v[0]*s,v[1]*s,v[2]*s]
const magnitude=v=>Math.sqrt(dot(v,v))

// Seed the first slack sample with equal chords of a circular arc. A vertical
// release has no preferred side under gravity, so use the score's azimuth.
function arc(a,b,p){
  const chord=add(b,a,-1), span=magnitude(chord), step=p.length/links
  const axis=span>1e-12?scale(chord,1/span):[0,1,0]
  const down=add([0,-1,0],axis,axis[1])
  const horizontal=[Math.cos(p.azimuth*radians),0,Math.sin(p.azimuth*radians)]
  const side=unit(magnitude(down)>1e-7?down:add(horizontal,axis,-dot(axis,horizontal)))
  let lo=0,hi=Math.PI/links
  for(let i=0;i<42;i++){
    const half=(lo+hi)/2
    if(step*Math.sin(links*half)>span*Math.sin(half)) lo=half
    else hi=half
  }
  const points=[a]
  for(let j=1;j<links;j++){
    const angle=(links+1-2*j)*hi
    points.push(add(add(points[j-1],axis,step*Math.cos(angle)),side,step*Math.sin(angle)))
  }
  points.push(b)
  return points
}

// Correct every link length together, holding both ends fixed. Each distance
// constraint shares a free point only with its neighbours, so the system
// for the corrections along the link axes is tridiagonal.
function constrain(points,step){
  const dirs=[],diag=[],off=[],pull=[]
  for(let pass=0;pass<15;pass++){
    let error=0
    for(let i=0;i<links;i++){
      const v=add(points[i+1],points[i],-1),d=magnitude(v)
      if(d<1e-12) return false
      dirs[i]=scale(v,1/d)
      error=Math.max(error,Math.abs(step-d))
      const weight=i===0||i===links-1?1:2
      off[i]=i?-dot(dirs[i],dirs[i-1]):0
      const factor=i?off[i]/diag[i-1]:0
      diag[i]=weight-factor*off[i]
      if(diag[i]<1e-12) return false
      pull[i]=step-d-(i?factor*pull[i-1]:0)
    }
    if(error<1e-9) return true
    for(let i=links-1;i>=0;i--)
      pull[i]=(pull[i]-(i+1<links?off[i+1]*pull[i+1]:0))/diag[i]
    for(let i=1;i<links;i++)
      points[i]=add(add(points[i],dirs[i-1],pull[i-1]),dirs[i],-pull[i])
  }
  return false
}

// Soften turns beyond 30 degrees by separating the neighbours of a fold.
// A small sideways component lets a closing planar loop unwind in 3D.
// Always finish with the length constraints, even for very tight folds.
function unfold(points,step){
  const span=2*step*Math.cos(Math.PI/12)
  for(let pass=0;pass<16;pass++){
    if(!constrain(points,step)) return false
    let done=true
    for(let i=1;i<links;i++){
      const delta=add(points[i+1],points[i-1],-1),d=magnitude(delta)
      if(d>=span) continue
      done=false
      const [x,y,z]=add(points[i],points[i-1],-1),[u,v,w]=delta
      const normal=unit([y*w-z*v,z*u-x*w,x*v-y*u])
      const push=scale(add(unit(delta),normal,0.3),(span-d)/2)
      if(i>1) points[i-1]=add(points[i-1],push,-1)
      if(i<links-1) points[i+1]=add(points[i+1],push)
    }
    if(done) return true
  }
  return constrain(points,step)
}

function bend(prev,older,a,b,p,gravity){
  const points=[a]
  const retain=0.94*Math.exp(-(p.options.viscosity??0)*0.01)
  const smooth=0.35-0.125*(p.options.flexibility??0.8)
  for(let i=1;i<links;i++){
    const q=add(prev[i],add(prev[i],older[i],-1),retain)
    q[1]-=gravity*0.01**2
    points.push(q)
  }
  points.push(b)
  // Smooth local bends before projecting back to the fixed link lengths.
  for(let pass=0;pass<3;pass++){
    let left=a
    for(let i=1;i<links;i++){
      const current=points[i]
      points[i]=add(scale(current,1-2*smooth),add(left,points[i+1]),smooth)
      left=current
    }
  }
  return unfold(points,p.length/links)?points:arc(a,b,p)
}

function straight(a,b,n){
  const delta=add(b,a,-1)
  return Array.from({length:n+1},(_,i)=>add(a,delta,i/n))
}

// Cache slack samples in time order so seeking and export are independent of
// the playback history. A permanently taut tether needs no interior dynamics.
export function tether(scene,p,include){
  if(p.frames[0].chain){
    for(const f of p.frames) for(const point of f.chain) include(point,(p.options.thickness??0.01)/2)
    return t=>p.frames[t].chain
  }
  const bends=new Map()
  p.frames.forEach(({position:b,taut},t)=>{
    if(taut) return
    const a=handAt(scene,p.hand,t)
    if(p.length-magnitude(add(b,a,-1))<1e-9) return
    const prev=bends.get(t-1)
    const older=prev&&(bends.get(t-2)??straight(handAt(scene,p.hand,t-2),p.frames[t-2].position,links))
    const points=prev?bend(prev,older,a,b,p,scene.gravity):arc(a,b,p)
    bends.set(t,points)
    for(const point of points) include(point,0.005)
  })
  const n=bends.size?links:2
  return (t,a,b)=>bends.get(t)??straight(a,b,n)
}

export function link(id,color,visible,i,a,b,radius=0.005){
  const v=add(b,a,-1),[x,y,z]=unit(v)
  const r=Math.hypot(x,z)
  // Use the complementary half-angle near -Y to avoid cancellation.
  const rotation=y>=0?unit([z,0,-x,1+y]):r?unit([z/r*(1-y),0,-x/r*(1-y),r]):[1,0,0,0]
  return {id,type:'cord'+i,color,shape:'cylinder',visible:visible??1,
    metallic:0,roughness:0.7,position:add(a,v,0.5),scale:[radius,magnitude(v)/2,radius],rotation}
}
