import {types,preset,presets,link,make,validate} from './graph.mjs'
import {generate} from './engine.mjs'
import {paint,layout} from './board.mjs'
import {monitor} from './monitor.mjs'

const $=id=>document.getElementById(id)
const hint='Tap two sockets or drag a cable. Move nodes by their titles on a wide screen.'
const message=text=>{$('patchMessage').textContent=text}
export function patchBay(editor,show,pause,seek){
  let active=false, p=preset('531'), result, armed, update
  const undo=[], redo=[]
  function open(enabled,copy=false){
    pause()
    active=enabled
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
    message(hint)
  }
  function refresh(redraw=true,entering=false){
    const previous=result?.code
    clear()
    $('undo').disabled=!undo.length
    $('redo').disabled=!redo.length
    if(redraw) paint(p,actions)
    else layout(p)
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
      return
    }
    $('savePatch').disabled=false
    $('patchError').hidden=true
    $('toScore').disabled=false
    update=monitor(p,result,seek)
    show(result.scene,entering||previous!==result.code,0)
  }
  function change(edit,redraw=true){
    const next=structuredClone(p)
    try{
      edit(next)
      if(redraw) validate(next)
    }catch(error){
      clear()
      message(error.message)
      return false
    }
    undo.push(p)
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
  document.addEventListener('keydown',e=>{if(armed&&e.key==='Escape') clear()})
  const actions={
    arm,connect,
    change:(id,key,v)=>change(n=>{n.nodes[id].params[key]=v},false),
    move:(id,x,y)=>{
      change(n=>Object.assign(n.nodes[id],{x,y}))
      document.querySelector('[data-node="'+id+'"] h3').focus({preventScroll:true})
    },
    remove:id=>change(n=>{
      delete n.nodes[id]
      n.links=n.links.filter(c=>![c.from,c.to].some(k=>k.startsWith(id+'.')))
    }),
    cut:to=>change(n=>{n.links=n.links.filter(c=>c.to!==to)}),
    gain:(to,v)=>change(n=>{n.links.find(c=>c.to===to).gain=v},false)
  }
  for(const label of ['Custom',...presets]) $('preset').add(new Option(label,label==='Custom'?'':label))
  $('preset').options[0].disabled=true
  $('preset').value='531'
  $('preset').onchange=e=>{
    const label=e.target.value
    change(n=>Object.assign(n,preset(label)))
    $('preset').value=label
    $('viewport').scrollTo(0,0)
  }
  for(const type of Object.keys(types)) if(!['Clock','Juggler'].includes(type)) $('nodeType').add(new Option(type,type))
  $('addNode').onclick=()=>{
    let i=1
    while(p.nodes['n'+i]) i++
    const id='n'+i, type=$('nodeType').value
    if(change(n=>{
      const slots=[554,16,286].map(x=>({x,y:Math.max(16,...[...$('board').querySelectorAll('article')]
        .filter(c=>Math.abs(n.nodes[c.dataset.node].x-x)<248).map(c=>n.nodes[c.dataset.node].y+c.offsetHeight+24))}))
      const {x,y}=slots.sort((a,b)=>a.y-b.y)[0]
      n.nodes[id]=make(type,x,y)
    })) document.querySelector('[data-node="'+id+'"] h3').focus()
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
