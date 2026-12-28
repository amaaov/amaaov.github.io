import {add,basis,dot,project,radians,unit} from './camera.mjs'
import {handAt} from '../model.mjs'

const $=id=>document.getElementById(id)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]

export function lampMarker(ctx,view,{x,y,r,item},selected){
  ctx.strokeStyle='#10232d'
  ctx.fillStyle='#'+item.color
  ctx.lineWidth=2
  ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill();ctx.stroke()
  ctx.strokeStyle=ctx.fillStyle
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.stroke()
  if(!selected||item.kind!=='spot') return
  const dir=unit(item.direction)
  const u=unit(cross(dir,Math.abs(dir[1])<0.9?[0,1,0]:[1,0,0])),v=cross(dir,u)
  const size=view.distance*6/view.lens,angle=item.cone*radians
  const center=add(item.position,dir,size*Math.cos(angle)),radius=size*Math.sin(angle)
  ctx.save()
  ctx.lineWidth=1
  ctx.globalAlpha=0.75
  ctx.setLineDash([4,4])
  ctx.beginPath()
  let last
  for(let i=0;i<=48;i++){
    const a=2*Math.PI*i/48
    const p=project(view,add(add(center,u,radius*Math.cos(a)),v,radius*Math.sin(a)))
    if(p){
      if(last){ctx.moveTo(...last);ctx.lineTo(...p)}
      if(i%12===0&&i<48){ctx.moveTo(x,y);ctx.lineTo(...p)}
    }
    last=p
  }
  ctx.stroke()
  ctx.restore()
}

// Project all force vectors onto the view plane with one scale per frame.
export function forces(ctx,view,scene,objects,t){
  const legend=$('forceLegend')
  const visible=scene.props.filter(p=>p.tether&&(!p.controlled||p.driven)&&p.options.visible!==0)
  $('forceControl').hidden=!visible.length
  legend.hidden=!visible.length||!$('forces3d').checked
  if(legend.hidden) return
  const {right,up}=basis(view),arrows=[]
  let max=0,loaded=false
  for(const [i,p] of scene.props.entries()){
    if(!p.tether||p.controlled&&!p.driven||p.options.visible===0) continue
    const {position,chain,tension}=objects[i]
    const point=project(view,position)
    if(!point) continue
    const weight=p.mass*scene.gravity
    arrows.push([point,[0,-1,0],weight,'#ffbf69'])
    max=Math.max(max,weight)
    if(tension>0){
      loaded=true
      max=Math.max(max,tension)
      arrows.push([point,unit(add(chain?.at(-2)??handAt(scene,p.hand,t),position,-1)),tension,'#87f0d1'])
    }
  }
  const scale=68/(max||1)
  const text='<b>Weight</b>'+(loaded?' · <span>Tension</span>':'')+' · '+max.toFixed(2)+' N full scale'
  if(legend.innerHTML!==text) legend.innerHTML=text
  ctx.save()
  ctx.lineWidth=2.5
  for(const [[x,y],dir,value,color] of arrows){
    const dx=dot(dir,right)*value*scale,dy=-dot(dir,up)*value*scale
    const length=Math.hypot(dx,dy)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(Math.atan2(dy,dx))
    ctx.strokeStyle=ctx.fillStyle=color
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke()
    ctx.beginPath()
    if(length<4) ctx.arc(0,0,2,0,2*Math.PI)
    else{
      const tail=Math.max(0,length-9)
      ctx.moveTo(length,0);ctx.lineTo(tail,4);ctx.lineTo(tail,-4)
    }
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
