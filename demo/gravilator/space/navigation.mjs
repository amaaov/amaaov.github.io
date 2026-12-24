import {pan} from './camera.mjs'
const $=id=>document.getElementById(id)
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
export function navigate(canvas,camera,draw,fit,actions){
  function orbit(yaw,pitch){
    Object.assign(camera(),{yaw:(yaw%360+540)%360-180,pitch:clamp(pitch,-90,90)})
    draw()
  }
  function zoom(k){
    camera().distance=clamp(camera().distance*k,0.02,100000)
    draw()
  }
  const commands={
    '1':()=>orbit(0,0),'3':()=>orbit(90,0),'7':()=>orbit(0,90),
    '5':()=>{const v=camera();v.projection=v.projection==='perspective'?'orthographic':'perspective';draw()},
    Home:fit,ArrowLeft:()=>orbit(camera().yaw-15,camera().pitch),ArrowRight:()=>orbit(camera().yaw+15,camera().pitch),
    ArrowUp:()=>orbit(camera().yaw,camera().pitch+10),ArrowDown:()=>orbit(camera().yaw,camera().pitch-10),
    '+':()=>zoom(0.8),'-':()=>zoom(1.25)
  }
  for(const [id,key] of Object.entries({left:'ArrowLeft',right:'ArrowRight',front:'1',topView:'7',sideView:'3',
    fit:'Home',projection:'5',zoomIn:'+',zoomOut:'-'})) $(id).onclick=commands[key]
  for(const id of ['paths3d','grid3d','axes3d','forces3d','trails3d','labels3d']) $(id).onchange=draw
  canvas.onkeydown=e=>{
    if(!Object.hasOwn(commands,e.key)) return
    e.preventDefault()
    if(e.shiftKey&&e.key.startsWith('Arrow')){
      pan(camera(),e.key==='ArrowRight'?25:e.key==='ArrowLeft'?-25:0,e.key==='ArrowUp'?-25:e.key==='ArrowDown'?25:0)
      draw()
    }else commands[e.key]()
  }
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*0.002))}

  const touches=new Map()
  const distance=()=>{
    const [a,b]=touches.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  let drag
  canvas.onpointerdown=e=>{
    if(e.button>1) return
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(touches.size>1){actions.cancel();drag=null;return}
    const handle=actions.handle(e.offsetX,e.offsetY)
    drag={handle,startX:e.clientX,startY:e.clientY,pan:e.shiftKey||e.button===1||$('pan3d').checked,moved:false}
    if(handle) actions.pause()
  }
  canvas.onpointermove=e=>{
    const p=touches.get(e.pointerId)
    if(!p) return
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    const old=touches.size===2?distance():0
    p.x=e.clientX;p.y=e.clientY
    if(old){
      pan(camera(),dx/2,dy/2)
      zoom(old/distance())
    }else if(drag){
      if(Math.hypot(p.x-drag.startX,p.y-drag.startY)>3) drag.moved=true
      if(!drag.moved) return
      if(drag.handle){
        const {axis,dx:x,dy:y,s}=drag.handle
        drag.value=((p.x-drag.startX)*x+(p.y-drag.startY)*y)/(s*(x*x+y*y))
        actions.preview(axis,drag.value)
      }else if(drag.pan){pan(camera(),dx,dy);draw()}
      else orbit(camera().yaw-dx*0.42,camera().pitch+dy*0.42)
    }
  }
  canvas.onpointerup=e=>{
    if(drag?.handle&&drag.moved) actions.move(drag.handle.axis,drag.value)
    else if(drag&&!drag.moved) actions.select(e.offsetX,e.offsetY)
    touches.delete(e.pointerId)
    drag=null
  }
  canvas.onlostpointercapture=e=>{
    if(drag?.handle) actions.cancel()
    touches.delete(e.pointerId)
    drag=null
  }
}
