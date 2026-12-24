import {keys} from './keys.mjs'
import {panel} from './panel.mjs'
import {remove} from './objects.mjs'
import {preset,presets,link,validate} from './graph.mjs'
import {generate} from './engine.mjs'
import {paint,layout} from './board.mjs'
import {monitor} from './monitor.mjs'

const $=id=>document.getElementById(id)
const hint='Tap two sockets or drag a cable. Press N to type a node. Drag number labels to tune.'
const message=text=>{$('patchMessage').textContent=text}
export function patchBay(editor,show,pause,seek){
  let gesture,active=false, p=preset('531'), result, armed, update
  const undo=[], redo=[]
  function open(enabled,copy=false){
    pause()
    active=enabled
    $('objectBox').hidden=true
    document.body.classList.toggle('patching',enabled)
    $('patchMode').setAttribute('aria-pressed',enabled)
    $('scoreMode').setAttribute('aria-pressed',!enabled)
    if(enabled){
      refresh(true,true)
      if(!update&&result) show(result.scene,true,0)
    }
    else if(copy) editor.add(result.code,'Copy of patch · '+$('pattern').textContent)
    else editor.resume()
  }
  $('patchMode').onclick=()=>{if(!active) open(true)}
  $('scoreMode').onclick=()=>{if(active) open(false)}
  $('toScore').onclick=()=>open(false,true)
  function clear(){
    armed=null
    $('board').querySelector('[aria-pressed="true"]')?.removeAttribute('aria-pressed')
    message(tools.locked()?'Perform · Wiring locked. Adjust signals and step values live.':hint)
  }
  function refresh(redraw=true,entering=false){
    const previous=result?.code
    clear()
    if(redraw) paint(p,actions)
    else layout(p)
    tools.sync()
    $('savePatch').disabled=true
    try{
      result=generate(p)
    }catch(error){
      pause()
      $('patchError').hidden=false
      $('patchError').textContent=error.message+' Showing the previous loop.'
      $('toScore').disabled=true
      update=null
      $('mini').textContent='Check patch'
      $('bang').disabled=true
      return
    }
    $('bang').disabled=false
    $('savePatch').disabled=false
    $('patchError').hidden=true
    $('toScore').disabled=false
    update=monitor(p,result,seek)
    show(result.scene,entering||(redraw&&previous!==result.code),0)
  }
  function change(edit,redraw=true,drag){
    const next=structuredClone(p)
    try{
      edit(next)
      if(redraw) validate(next)
    }catch(error){
      message(error.message)
      return false
    }
    if(!drag||gesture!==drag)undo.push(p)
    gesture=drag
    if(undo.length>64) undo.shift()
    redo.length=0
    p=next
    $('preset').value=''
    refresh(redraw)
    return true
  }
  function travel(from,to){
    to.push(p)
    p=from.pop()
    $('preset').value=''
    refresh()
  }
  $('undo').onclick=()=>travel(undo,redo)
  $('redo').onclick=()=>travel(redo,undo)
  $('quickPlay').onclick=()=>$('play').click()
  $('quickBeat').onclick=()=>$('nextBeat').click()
  function connect(from,to){
    if(change(next=>link(next,from,to))){
      message('Connected '+from+' → '+to+'.')
      document.querySelector('[data-port="'+to+'"]').focus({preventScroll:true})
    }
  }
  function arm(port,dir){
    const first=armed
    clear()
    if(first?.port===port) return
    if(first && first.dir!==dir) return dir==='in'?connect(first.port,port):connect(port,first.port)
    armed={port,dir}
    document.querySelector('[data-port="'+port+'"]').setAttribute('aria-pressed',true)
    message(port+' selected. Choose an '+(dir==='in'?'output':'input')+' or tap again to cancel.')
  }
  const tools=panel({change,armed:()=>armed,clear,message,undo,redo})
  const actions={
    arm,connect,move:tools.move,locked:tools.locked,
    change:(id,key,v,drag)=>change(n=>{n.nodes[id].params[key]=v},false,drag),
    remove:id=>change(n=>remove(n,[id])),
    cut:to=>{
      if(change(n=>{n.links=n.links.filter(c=>c.to!==to)}))
        document.querySelector('[data-port="'+to+'"]').focus({preventScroll:true})
    },
    gain:(to,v)=>change(n=>{n.links.find(c=>c.to===to).gain=v},false)
  }
  keys(tools,()=>p,()=>armed,clear,actions.cut)
  for(const label of ['Custom',...presets]) $('preset').add(new Option(label,label==='Custom'?'':label))
  $('preset').options[0].disabled=true
  $('preset').value='531'
  $('preset').onchange=e=>{
    const label=e.target.value
    change(n=>Object.assign(n,preset(label)))
    $('preset').value=label
    $('viewport').scrollTo(0,0)
  }
  $('arrange').onclick=()=>change(n=>{
    const bottom=[16,16,16]
    const priority=c=>({clock:0,jug:1,scope:2,steps:3})[c.dataset.node]??4
    for(const card of [...$('board').querySelectorAll('article')].sort((a,b)=>priority(a)-priority(b))){
      const node=n.nodes[card.dataset.node]
      const col=({clock:0,jug:1,scope:2,steps:0})[card.dataset.node]??bottom.indexOf(Math.min(...bottom))
      node.x=[16,286,554][col]
      node.y=bottom[col]
      bottom[col]+=card.offsetHeight+24
    }
  })
  $('savePatch').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}))
    a.download='gravilator.patch.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  $('loadPatch').onchange=async e=>{
    const file=e.target.files[0]
    if(!file) return
    e.target.value=''
    try{
      if(file.size>50000) throw new Error('Keep patches below 50 kB.')
      const data=JSON.parse(await file.text())
      generate(data)
      if(change(n=>{n.nodes=data.nodes;n.links=data.links})) message('Loaded '+file.name)
    }catch(error){message('Load failed. '+error.message)}
  }
  new ResizeObserver(()=>{if(active) layout(p)}).observe($('viewport'))
  return {update:t=>{
    if(!active||!update) return
    update(t)
    const beat=result.beats.findLastIndex(b=>b.at<=t)+1
    const text='Beat '+beat+' · '+$('sign').textContent.split(' ')[0]
    if($('mini').textContent!==text) $('mini').textContent=text
  }}
}
