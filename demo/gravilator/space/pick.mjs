import {basis,add,dot,farClip} from './camera.mjs'
import {geometry,rotate} from './geometry.mjs'

const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]

// Transform the ray into each object's unit mesh without normalizing its
// direction. Intersection parameters then compare in camera depth units.
export function pick(view,items,x,y){
  const {right,up,back}=basis(view), eye=add(view.target,back,view.distance)
  const f=view.lens*view.height/24
  const offset=add(right.map(n=>n*(x-view.width/2)/f),up,(view.height/2-y)/f)
  const ortho=view.projection==='orthographic'
  const start=ortho?add(eye,offset,view.distance):eye
  const ray=ortho?back.map(v=>-v):add(offset,back,-1)
  let closest=Infinity,selected
  for(const item of items){
    const inverse=item.rotation.map((q,i)=>i===3?q:-q)
    const local=v=>rotate(inverse,v).map((q,i)=>q/item.scale[i])
    const origin=local(add(start,item.position,-1)),direction=local(ray)
    const {indices,vertices}=item.surface??geometry(item.shape)
    const point=i=>vertices.subarray(3*indices[i],3*indices[i]+3)
    for(let i=0;i<indices.length;i+=3){
      const a=point(i),ab=add(point(i+1),a,-1),ac=add(point(i+2),a,-1)
      const normal=cross(direction,ac),det=dot(ab,normal)
      if(Math.abs(det)<1e-12) continue
      const rel=add(origin,a,-1),u=dot(rel,normal)/det
      if(u<0||u>1) continue
      const side=cross(rel,ab),v=dot(direction,side)/det
      if(v<0||u+v>1) continue
      const t=dot(ac,side)/det
      if(t>=(view.near??0.01)&&t<=farClip(view)&&t<closest){closest=t;selected=item}
    }
  }
  return selected
}
