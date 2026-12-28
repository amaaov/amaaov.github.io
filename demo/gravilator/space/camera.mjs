import {defaults} from './properties.mjs'
export const radians=Math.PI/180
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
export const unit=a=>a.map(v=>v/(Math.hypot(...a)||1))

// View right, up and toward the eye form a right-handed frame, even at the poles.
export function basis(view){
  const y=view.yaw*radians, p=view.pitch*radians
  const c=Math.cos(y),s=Math.sin(y),u=Math.cos(p),v=Math.sin(p)
  return {right:[c,0,-s],up:[-s*v,u,-c*v],back:[s*u,v,c*u]}
}
export function camera(w,width,height){
  const o={...defaults,...w.scene.options}
  const {yaw,pitch,lens,projection,near,far}=o
  const view={yaw,pitch,lens,projection,near,far,width,height}
  fit(view,w)
  view.distance=o.distance??view.distance
  view.target=o.target??view.target
  return view
}
export function fit(view,w){
  view.target=w.center.slice()
  const {right,up,back}=basis(view)
  const f=view.lens/24, aspect=view.width/view.height
  const factor=(w.samples?2.3:2.65)*f
  let distance=0.25
  for(const [p,radius] of w.samples??w.bounds.map(p=>[p,0])){
    const rel=add(p,w.center,-1), z=dot(rel,back)
    const extent=Math.max((Math.abs(dot(rel,right))+radius)/aspect,Math.abs(dot(rel,up))+radius)
    distance=Math.max(distance,z+radius+0.12,extent*factor+(view.projection==='perspective'?z+radius:0))
  }
  // Keep the apex below the two status lines in compact hand studies.
  if(w.scene?.grips?.size&&view.width<440)distance*=1.14
  view.distance=Math.min(100000,distance)
}
export const farClip=view=>view.far??Math.max(1000,view.distance*20+Math.hypot(...view.target)*2)
export function project(view,point){
  const {right,up,back}=basis(view),d=add(point,view.target,-1)
  const depth=view.distance-dot(d,back)
  if(depth<(view.near??defaults.near)||depth>farClip(view)) return null
  const scale=view.height*view.lens/24/(view.projection==='perspective'?depth:view.distance)
  return [view.width/2+scale*dot(d,right),view.height/2-scale*dot(d,up),depth,scale]
}
export function pan(view,dx,dy){
  const {right,up}=basis(view),m=view.distance*24/(view.height*view.lens)
  view.target=add(add(view.target,right,-dx*m),up,dy*m)
}
