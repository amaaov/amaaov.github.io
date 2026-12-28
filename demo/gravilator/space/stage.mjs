import {add,basis,camera,fit,project} from './camera.mjs'
import {world} from './world.mjs'
import {defaults,cameraFields} from './properties.mjs'
import {lampMarker,forces} from './guides.mjs'
import {lighting,localLight} from './lighting.mjs'
import {renderer} from './render.mjs'
import {navigate} from './navigation.mjs'
import {pick} from './pick.mjs'
import {glb} from './export.mjs'
import {pose} from '../model.mjs'

const $=id=>document.getElementById(id)
const axes=['fc826f','88e193','7cbafe']
function guides(w){
  const [x,,z]=w.center,y=w.floor,grid=[]
  const step=Math.max(0.25,2**Math.floor(Math.log2(Math.max(...w.bounds[7].map((n,i)=>n-w.center[i]))/3)))
  const n=20*step
  for(let i=-20;i<=20;i++){
    const a=step*(i+Math.round(x/step)), b=step*(i+Math.round(z/step))
    grid.push(a,y,z-n,a,y,z+n,x-n,y,b,x+n,y,b)
  }
  return {grid:{data:new Float32Array(grid),color:'74aac4',alpha:0.26,segments:true},
    paths:w.paths.map(path=>({data:new Float32Array(path.flat()),color:'afe0eb',alpha:w.paths.length>30?0.13:0.48}))}
}
function compass(ctx,v){
  const {right,up,back}=basis(v)
  const x=45,y=v.height-44
  for(const i of [0,1,2].sort((a,b)=>back[a]-back[b])){
    const a=x+right[i]*28,b=y-up[i]*28
    ctx.strokeStyle=ctx.fillStyle='#'+axes[i]
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
    ctx.fillText('XYZ'[i],x+right[i]*37,y-up[i]*37)
  }
}

export function stage(redraw,pause){
  const canvas=$('world'),overlay=$('annotations'),ctx=overlay.getContext('2d')
  const paint=renderer(canvas,redraw)
  let w,view,lines,editor,preview,manual=false,hits=[],handles=[]
  const resize=()=>{
    const width=canvas.clientWidth,height=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2)
    if(!view||!width||!height) return
    if(width!==view.width||height!==view.height){
      Object.assign(view,{width,height})
      if(!manual&&!w.scene.options.distance) fit(view,w)
    }
    for(const c of [canvas,overlay]){
      if(c.width!==Math.round(width*ratio)) c.width=Math.round(width*ratio)
      if(c.height!==Math.round(height*ratio)) c.height=Math.round(height*ratio)
    }
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  function load(scene,reset){
    const changed=cameraFields.some(key=>JSON.stringify(w?.scene.options[key])!==JSON.stringify(scene.options[key]))
    if(reset&&Boolean(scene.performer&&!scene.motor)!==Boolean(w?.scene.performer&&!w?.scene.motor))
      $('paths3d').checked=!scene.performer||Boolean(scene.motor)
    if(reset) $('labels3d').checked=scene.hands.size+scene.props.length+scene.meshes.length<=14&&
      !(scene.meshes.length&&scene.props.some(p=>p.lever))
    w=world(scene)
    lines=guides(w)
    if(!view||reset||changed){
      view=camera(w,canvas.clientWidth,canvas.clientHeight)
      manual=false
    }else if(!manual&&!scene.options.distance) fit(view,w)
  }
  function draw(t,objects,weather){
    editor?.prepare()
    resize()
    const items=w.frame(t,objects).filter(o=>o.visible)
    const strokes=[]
    if($('grid3d').checked) strokes.push(lines.grid)
    if($('paths3d').checked) strokes.push(...lines.paths)
    if($('trails3d').checked) w.scene.props.forEach((p,i)=>{
      if(p.options.visible===0) return
      const points=[]
      const length=Math.round(100*(w.scene.options.trail??defaults.trail))
      // Keep history on the fixed sample grid while the tip follows
      // the live pose. Fractional playback can reuse cached poi frames.
      for(let j=Math.min(length,w.scene.period);j>0;j--){
        const past=Math.ceil(t)-j
        const tick=w.scene.finite?Math.max(0,past):(past+w.scene.period)%w.scene.period
        points.push(...pose(w.scene,p,tick).position)
      }
      points.push(...objects[i].position)
      const color=items.find(o=>o.type===p.kind&&o.id===p.id).color
      strokes.push({data:new Float32Array(points),color,alpha:0.9})
    })
    const base=editor?.lighting(w.scene)??w.scene
    const lightScene=weather?{...base,options:{...base.options,...weather.options}}:base
    canvas.style.backgroundColor='#'+(lightScene.options.background??defaults.background)
    const lamps=document.body.classList.contains('scening')?lightScene.lights.filter(l=>localLight(l.type)&&l.visible)
      .map(l=>({...l,type:'light',kind:l.type,scale:[0,0,0]})):[]
    if(preview) preview([...items,...lamps])
    const rig=lighting(lightScene)
    if(preview) for(const source of rig.sources){
      const lamp=lamps.find(l=>l.id===source.name)
      if(lamp) source.position=lamp.position
    }
    paint(view,lightScene===w.scene?w:{...w,scene:lightScene},items,strokes,rig)
    ctx.clearRect(0,0,view.width,view.height)
    ctx.font='600 12px system-ui'
    ctx.textAlign='center'
    ctx.lineWidth=1.5
    forces(ctx,view,w.scene,objects,t)
    if($('axes3d').checked) compass(ctx,view)
    items.push(...lamps)
    hits=[]
    handles=[]
    for(const item of items){
      if(item.effect||item.type.startsWith('cord')) continue
      const projected=project(view,item.position)
      if(!projected) continue
      const [x,y,d,s]=projected, r=item.type==='light'?9:Math.max(...item.scale)*s
      hits.push({item,x,y,d,r})
    }
    for(const hit of hits.sort((a,b)=>b.d-a.d)){
      const {x,y,item,r}=hit
      if(item.type==='light') lampMarker(ctx,view,hit,editor?.selected(item))
      if($('labels3d').checked){
        ctx.fillStyle='#d5efff'
        ctx.strokeStyle='#10232d'
        ctx.lineWidth=3
        const base=y+(item.type==='hand'?20:-r-6)
        ctx.strokeText(item.id,x,base,80)
        ctx.fillText(item.id,x,base,80)
      }
      if(editor?.selected(item)){
        ctx.lineWidth=1.5
        ctx.strokeStyle='#ffae66'
        ctx.beginPath();ctx.arc(x,y,r+4,0,2*Math.PI);ctx.stroke()
        if(editor.canMove(item)) handles=gizmo(ctx,view,hit)
      }
    }
    $('projection').textContent=view.projection==='perspective'?'Perspective':'Orthographic'
    const title=view.pitch===90?'Top':view.pitch===0&&view.yaw===0?'Front':view.pitch===0&&view.yaw===90?'Side':'Orbit'
    $('viewName').textContent=title+' · '+view.lens+' mm'
    editor?.readout(items,t)
  }
  navigate(canvas,()=>view,()=>{manual=true;redraw()},()=>{fit(view,w);redraw()},{
    pause,select:(x,y)=>{
      if(document.body.classList.contains('patching')) return
      const item=hits.findLast(h=>h.item.type==='light'&&Math.hypot(x-h.x,y-h.y)<=16)?.item??
        pick(view,hits.map(h=>h.item).filter(i=>i.type!=='light'),x,y)??
        hits.findLast(h=>h.r<16&&Math.hypot(x-h.x,y-h.y)<=16)?.item
      if(item) editor.select(item)
    },
    handle:(x,y)=>handles.find(h=>Math.hypot(h.x-x,h.y-y)<14),
    preview:(axis,value)=>{preview=editor.preview(axis,value);redraw()},
    cancel:()=>{preview=null;redraw()},
    move:(axis,value)=>{preview=null;manual=true;editor.move(axis,value);redraw()}
  })
  $('export3d').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([glb(w,view)],{type:'model/gltf-binary'}))
    a.download='gravilator.glb'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return {load,draw,bind:api=>{editor=api},view:()=>view}
}

function gizmo(ctx,view,{x,y,item}){
  const {right,up}=basis(view),s=project(view,item.position)[3],handles=[]
  for(const [axis,color] of axes.entries()){
    const dx=right[axis],dy=-up[axis],length=Math.hypot(dx,dy)
    if(length<0.15) continue
    const a=x+dx*60/length,b=y+dy*60/length
    ctx.strokeStyle=ctx.fillStyle='#'+color
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
    ctx.beginPath();ctx.arc(a,b,10,0,2*Math.PI);ctx.fill()
    ctx.fillStyle='#152a34'
    ctx.fillText('XYZ'[axis],a,b+4)
    handles.push({x:a,y:b,axis,dx,dy,s})
  }
  return handles
}
