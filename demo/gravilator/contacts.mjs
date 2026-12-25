import {pose} from './model.mjs'
import {add,unit,dot} from './space/camera.mjs'
import {rotate} from './space/geometry.mjs'
import {solid} from './space/body.mjs'

const zero=[0,0,0]
const inverse=q=>[-q[0],-q[1],-q[2],q[3]]
const norm=v=>Math.hypot(...v)
const point=(body,v)=>add(body.position,rotate(body.rotation,v))
const local=(body,v)=>rotate(inverse(body.rotation),add(v,body.position,-1))
const hollow=b=>b.shape==='ring'||b.shape==='pipe'

// Signed distance in the moving target frame. The pipe is an annular
// extrusion, including its end faces. The torus has a circular section.
function distance(b,v){
  const [x,y,z]=v,[r,h,d]=b.scale
  if(b.shape==='ring'){
    const a=Math.atan2(y/h,x/r),k=1-b.width/2
    const delta=[x-r*k*Math.cos(a),y-h*k*Math.sin(a),z]
    return [norm(delta)-d*b.width/2,unit(delta)]
  }
  if(b.shape==='pipe'){
    const radial=Math.hypot(x,z),dx=radial-r*(1-b.width/2)
    const u=Math.abs(dx)-r*b.width/2,w=Math.abs(y)-h
    const side=unit([x*Math.sign(dx),0,z*Math.sign(dx)]),end=[0,Math.sign(y),0]
    if(u>0&&w>0) return [Math.hypot(u,w),unit(add(side.map(n=>n*u),end,w))]
    return u>w?[u,side]:[w,end]
  }
  return [norm(v)-b.bound,unit(v)]
}

// Sample the rim only when both objects have openings.
function probes(a){
  const [r,h,d]=a.scale
  if(!hollow(a)){
    if(a.shape==='club') return [[0,-1.8,0,0.2],[0,-1,0,0.12],[0,0,0,0.23],[0,0.67,0,0.4],
      [0,1.15,0,0.42],[0,1.7,0,0.28]].map(([x,y,z,q])=>[[x,h*y,z],q*r])
    if(h<=r||h<=d) return [[zero,a.bound]]
    const radius=Math.max(r,d)
    return Array.from({length:13},(_,i)=>[[0,(i-6)*(h-radius)/6,0],radius])
  }
  const ring=a.shape==='ring',count=ring?64:96,k=1-a.width/2
  return Array.from({length:count},(_,i)=>{
    const angle=i*2*Math.PI/(ring?64:32),c=Math.cos(angle),s=Math.sin(angle)
    return [ring?[r*k*c,h*k*s,0]:[r*k*c,h*(Math.floor(i/32)-1),d*k*s],(ring?d:r)*a.width/2]
  })
}

function hit(a,b){
  let best
  for(const [probe,radius] of probes(a)){
    const v=local(b,point(a,probe)),[gap,n]=distance(b,v)
    if(gap>=radius||best&&best.depth>=radius-gap) continue
    const contact=add(v,n,-gap)
    const before=add(point(a.prev,probe),point(b.prev,contact),-1)
    const normal=rotate(b.rotation,n)
    best={normal,depth:radius-gap,closing:Math.max(0,dot(before,normal)-gap)}
  }
  return best
}

function body(p,state,scene,t){
  const base=p.keys?{}:pose(scene,p,t)
  const b=solid(p,p.kind,t,scene.period,null,p.keys?undefined:add(base.position,state.shift),base.u,base.parentRotation)
  b.width=p.options.thickness/p.options.radius||(b.shape==='pipe'?0.18:0.16)
  b.bound=Math.max(...b.scale)*(b.shape==='club'?2:1)
  if(b.shape==='pipe') b.bound=Math.hypot(b.scale[0],b.scale[1])
  return {...b,state,options:p.options,prev:state.previous.get(p)}
}

export function contacts(scene){
  const impacts=[],active=new Map(),groups=new Map(),roots=new Map()
  for(const p of scene.props){
    const root=roots.get(p.parent)??p
    roots.set(p,root)
    if(p===root) groups.set(root,{mass:0,shift:zero,v:zero,track:[],previous:new Map()})
    groups.get(root).mass+=p.options.mass??0.12
  }
  const props=scene.props.filter(p=>p.options.collide!==0&&p.options.visible!==0)
  for(const mesh of scene.meshes){
    if(mesh.options.visible===0) continue
    const p={...mesh,kind:'mesh',flights:[]}
    props.push(p)
    roots.set(p,p)
    groups.set(p,{inv:0,previous:new Map()})
  }
  if(props.length<2||!props.some(p=>roots.get(p).flights.length)) return impacts
  // Corrections follow the score's free flight and decay to zero at the
  // booked catch. Fixed grips and driven props act as moving boundaries.
  const steps=4
  for(let j=0;j<=scene.period*steps;j++){
    const t=j/steps
    for(const [p,s] of groups){
      if(p.keys) continue
      const base=pose(scene,p,t)
      s.base=base
      s.inv=base.held===null&&base.u!==0?1/s.mass:0
      if(!s.inv) s.shift=s.v=zero
      else{
        const f=p.flights.findLast(f=>f.at<=t)??p.flights.at(-1)
        const left=(1-base.u)*f.duration*steps
        s.shift=add(s.shift,s.v).map(x=>x*left/(left+1))
        s.v=s.v.map(x=>x*left/(left+1))
      }
    }
    const bodies=props.map(p=>body(p,groups.get(roots.get(p)),scene,t))
    if(j) for(let i=0;i<bodies.length;i++) for(let k=0;k<i;k++){
      let a=bodies[i],b=bodies[k]
      if(a.state===b.state||!(a.state.inv+b.state.inv)) continue
      if(norm(add(a.position,b.position,-1))>a.bound+b.bound) continue
      if(hollow(a)&&(!hollow(b)||a.shape==='pipe')) [a,b]=[b,a]
      const contact=hit(a,b)
      if(!contact) continue
      const {normal,depth,closing}=contact
      const bounce=o=>(o.restitution??0.65)*(1-0.65*(o.flexibility??0))/(1+(o.viscosity??0))
      const restitution=Math.min(bounce(a.options),bounce(b.options))
      for(const [s,sign] of [[a.state,1],[b.state,-1]]){
        if(!s.inv) continue
        const share=sign*s.inv/(a.state.inv+b.state.inv)
        s.v=add(s.v,normal,share*(1+restitution)*closing)
        s.shift=add(s.shift,normal,share*depth)
        for(const piece of bodies) if(piece.state===s) piece.position=add(piece.position,normal,share*depth)
        s.changed=true
      }
      const key=i*bodies.length+k
      if(active.get(key)!==j-1) impacts.push({tick:t,a:a.id,b:b.id})
      active.set(key,j)
    }
    bodies.forEach((b,i)=>{
      b.state.previous.set(props[i],{position:b.position,rotation:b.rotation})
    })
    if(j%steps===0) for(const [p,s] of groups) if(p.flights.length)
      s.track.push({...s.base,position:add(s.base.position,s.shift),
        ...(p.controlled?{handle:add(s.base.handle,s.shift)}:{})})
  }
  for(const [p,s] of groups) if(s.changed&&s.track.length) p.track=s.track
  return impacts
}
