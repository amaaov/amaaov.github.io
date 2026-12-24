import {project,unit,add} from './camera.mjs'
import {geometry,rotate} from './geometry.mjs'
import {irradiance} from './lighting.mjs'
import {rgb} from './properties.mjs'

// With WebGL unavailable use the same surfaces, flat lighting and painter order.
export function software(canvas){
  const ctx=canvas.getContext('2d')
  return (view,w,items,strokes,rig)=>{
    ctx.setTransform(canvas.width/view.width,0,0,canvas.height/view.height,0,0)
    ctx.globalAlpha=1
    ctx.clearRect(0,0,view.width,view.height)
    for(const {data,color,alpha,segments} of strokes){
      ctx.beginPath()
      ctx.globalAlpha=alpha
      ctx.strokeStyle='#'+color
      let fresh=true
      for(let i=0;i<data.length;i+=3){
        const p=project(view,data.subarray(i,i+3))
        if(!p){fresh=true;continue}
        if(fresh||segments&&i%6===0) ctx.moveTo(p[0],p[1])
        else ctx.lineTo(p[0],p[1])
        fresh=false
      }
      ctx.stroke()
    }
    ctx.globalAlpha=1
    const faces=[]
    for(const item of items){
      const {vertices,normals,indices}=item.surface??geometry(item.shape),color=rgb(item.color)
      const points=[],positions=[]
      for(let j=0;j<vertices.length;j+=3){
        const p=[0,1,2].map(i=>vertices[j+i]*item.scale[i])
        positions.push(add(item.position,rotate(item.rotation,p)))
        points.push(project(view,positions.at(-1)))
      }
      for(let j=0;j<indices.length;j+=3){
        const k=indices[j],a=points[k],b=points[indices[j+1]],c=points[indices[j+2]]
        if(!a||!b||!c||(b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])) continue
        const n=unit(rotate(item.rotation,[0,1,2].map(i=>normals[3*k+i]/item.scale[i])))
        const power=irradiance(rig,positions[k],n)
        faces.push({a,b,c,alpha:item.alpha??1,z:a[2]+b[2]+c[2],fill:'rgb('+color.map((v,i)=>Math.round(255*v*(power[i]*(1-(item.glow??0))+(item.glow??0)))).join(',')+')'})
      }
    }
    ctx.lineWidth=0.6
    for(const {a,b,c,fill,alpha} of faces.sort((a,b)=>b.z-a.z)){
      ctx.globalAlpha=alpha
      ctx.beginPath()
      ctx.moveTo(a[0],a[1])
      ctx.lineTo(b[0],b[1])
      ctx.lineTo(c[0],c[1])
      ctx.closePath()
      ctx.strokeStyle=ctx.fillStyle=fill
      ctx.fill()
      ctx.stroke()
    }
  }
}
