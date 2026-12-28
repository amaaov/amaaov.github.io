import {add,dot,unit} from './space/camera.mjs'
import {planePose} from './launch.mjs'
import {rotate} from './space/geometry.mjs'
import {elbow} from './space/figure.mjs'
import {fail} from './language.mjs'

// Four endpoints enclose the linearly swept segment. A direction is
// only a candidate until it separates all four projections on both sides.
// Round coordinates to tenths of a millimetre and pad each radius by one unit.
function capsule(name,a,b,r){
  const grid=v=>v.map(x=>Math.round(x*10000))
  return {name,a:grid(a),b:grid(b),r:Math.ceil(r*10000)+1}
}

function closest(p,a,b){
  const v=add(b,a,-1)
  const t=dot(add(p,a,-1),v)/(dot(v,v)||1)
  return add(a,v,Math.max(0,Math.min(1,t)))
}

export function separate(a,b,c,d){
  const radius=a.r+b.r
  for(let i=0;i<3;i++){
    // The thin ring is also contained in a slab perpendicular to its normal.
    const gap=a.normal&&Math.abs(a.normal[i])>0.999?a.tube+b.r:
      b.normal&&Math.abs(b.normal[i])>0.999?b.tube+a.r:radius
    const lo=Math.min(a.a[i],a.b[i],c.a[i],c.b[i]),hi=Math.max(a.a[i],a.b[i],c.a[i],c.b[i])
    if(lo>gap+Math.max(b.a[i],b.b[i],d.a[i],d.b[i])||
      hi+gap<Math.min(b.a[i],b.b[i],d.a[i],d.b[i]))return true
  }
  function test(v){
    const n=unit(v).map(x=>Math.round(x*1000))
    const k=Math.ceil(Math.sqrt(dot(n,n)))
    if(!k||k*k<dot(n,n))return false
    const low=Math.min(dot(a.a,n),dot(a.b,n),dot(c.a,n),dot(c.b,n))
    const high=Math.max(dot(b.a,n),dot(b.b,n),dot(d.a,n),dot(d.b,n))
    return low-high>radius*k
  }
  for(const p of [a.a,a.b])if(test(add(p,closest(p,b.a,b.b),-1)))return true
  for(const p of [b.a,b.b])if(test(add(closest(p,a.a,a.b),p,-1)))return true
  const [x,y,z]=add(a.b,a.a,-1),[u,v,w]=add(b.b,b.a,-1)
  const normal=[y*w-z*v,z*u-x*w,x*v-y*u]
  return test(normal)||test(normal.map(x=>-x))
}

function equipment(p,{position:q,handle}){
  const o=p.options,s=o.scale??[1,1,1]
  const radius=o.radius*Math.max(...s)
  if(p.controlled)return [capsule(p.id,q,q,radius),capsule(p.id+' cord',q,handle,(o.thickness??0.01)/2)]
  if(p.kind==='ring'){
    const ring=capsule(p.id,q,q,Math.max(radius,(o.height??0)*s[1]/2))
    ring.normal=rotate(planePose(o.plane,0),[0,0,1])
    ring.tube=Math.ceil(5000*(o.thickness??0.16*o.radius)*s[2])+1
    return [ring]
  }
  const half=(o.height??4*o.radius)*s[1]/2
  const dir=unit(add(q,handle,-1))
  const start=add(q,dir,-half),end=add(q,dir,half)
  if(p.kind==='club'){
    const neck=add(q,dir,-half/8)
    return [capsule(p.id+' handle',start,neck,radius*0.2),capsule(p.id,neck,end,radius*0.425)]
  }
  return [capsule(p.id,start,end,radius)]
}

function poseBounds(scene,t){
  const {upper,shoulder,pole}=scene.performer(t)
  const trunk=[capsule('head',upper([0,1.56,0]),upper([0,1.7,0]),0.14),
    capsule('torso',upper([0,1.18,0]),upper([0,1.42,0]),0.205),
    ...[-0.126,0.126].flatMap(x=>[capsule('shin',[x,0.105,0.02],[x,0.55,-0.104],0.069),
      capsule('thigh',[x,0.55,-0.104],[x,1,0],0.077)]),
    capsule('hips',[0,0.93,0],[0,1.06,0],0.183)]
  const arms=['L','R'].map(id=>{
    const p=scene.motors.get(id),f=p?.frames?.[t]??p?.driven(t)
    const a=shoulder(id),b=f?.handle??scene.hands.get(id)
    const distance=Math.hypot(...add(a,b,-1))
    if(!(distance>=0.1&&distance<=0.695))fail(p?.line??1,id+' hand outside arm reach at '+t/100+' s. Reduce the radius or depth.')
    const e=elbow(a,b,pole(id))
    if(Math.abs(Math.hypot(...add(e,a,-1))-0.35)>1e-6)fail(p?.line??1,'Arm reach has no stable elbow direction.')
    const parts=[capsule(id+' hand',b,b,0.052),capsule(id+' forearm',e,b,0.049),
      capsule(id+' arm',a,e,0.049),capsule(id+' shoulder',a,a,0.078)]
    const props=p?equipment(p,f):[]
    if(p?.controlled)props[0].head=true
    for(const obj of props)if(Math.min(obj.a[1],obj.b[1])<=obj.r)fail(p.line,'Clearance to the floor at '+t/100+' s. Raise the hand.')
    return {parts,props,all:parts.concat(props),wrist:capsule(id+' forearm',e,add(b,add(e,b,-1),0.3),0.036)}
  })
  return {trunk,arms}
}

export function checkClearance(scene,line){
  let before=poseBounds(scene,0)
  for(let t=1;t<=scene.period;t++){
    const after=poseBounds(scene,t)
    for(let i=0;i<2;i++){
      const a=before.arms[i].parts,b=after.arms[i].parts
      // Reserve one grid unit per endpoint for 3D rounding error.
      for(const j of [0,1])if(Math.hypot(...add(a[j].a,b[j].a,-1))>598)
        fail(line,(j?['L','R'][i]+' elbow':a[j].name)+' exceeds the 6 m/s speed limit. Change the tempo or radii.')
    }
    function check(a,b,c,d){
      if(!separate(a,b,c,d))fail(line,'Clearance between '+a.name+' and '+b.name+' at '+(t-1)/100+' s. Change the plane, spacing or radii.')
    }
    function pairs(A,B,C,D){
      for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++)check(A[i],B[j],C[i],D[j])
    }
    const [l,r]=before.arms,[L,R]=after.arms
    pairs(l.all,r.all,L.all,R.all)
    for(const [a,b] of [[l,L],[r,R]]){
      check(a.parts[2],before.trunk[0],b.parts[2],after.trunk[0])
      check(a.parts[0],a.parts[2],b.parts[0],b.parts[2])
      pairs(a.props,before.trunk,b.props,after.trunk)
      pairs(a.parts.slice(0,2),before.trunk,b.parts.slice(0,2),after.trunk)
      // The grip and end of the forearm share the handle by construction.
      for(let j=0;j<a.props.length;j++){
        const reach=arm=>arm.props[j].head?arm.parts[1]:arm.wrist
        check(a.props[j],reach(a),b.props[j],reach(b))
      }
      pairs(a.props,a.parts.slice(2),b.props,b.parts.slice(2))
    }
    before=after
  }
}
