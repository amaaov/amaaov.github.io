import {equipment} from '../equipment.mjs'
import {lightControls,newLamp} from './light-controls.mjs'
import {handAt} from '../model.mjs'
import {parse,rewrite} from '../language.mjs'
import {compile} from '../compiler.mjs'
import {manipulator} from './tools.mjs'
import {pivot} from '../pendulum.mjs'
import {transform} from './world.mjs'
import {description,buildFields} from './fields.mjs'

const $=id=>document.getElementById(id)
const round=n=>Number(n.toFixed(5))
export function inspector(space,render,pause,scene,time,seek){
  const code=$('code'),picker=$('entity'),undo=[],redo=[]
  let rows=[],index=0,read,previous,example
  const lamps=lightControls(scene,()=>read(),select,()=>addObject('light'),render)
  const active=()=>document.body.classList.contains('scening')
  function mode(on){
    lamps.clearPreview()
    document.body.classList.toggle('scening',on)
    $('sceneMode').setAttribute('aria-pressed',on)
    if(on) $('scoreMode').setAttribute('aria-pressed',false)
  }
  function message(text=''){
    $('sceneError').hidden=!text
    $('sceneError').textContent=text
  }
  function select(indexToShow=index){
    index=Math.max(0,Math.min(indexToShow,rows.length-1))
    lamps.mark(index)
    picker.value=index
    message()
    const row=rows[index]
    $('toolHint').textContent=({scene:'Select an object in the view',hand:'Move the grip along an axis',
      source:'Move the emitter or edit the source fields',diabolo:'Move either stick by selecting its hand',
      light:'Direction follows the light rays',poi:'Move the hand or rotate and scale the head',toss:'Edit flight and release times below'})[row[0]]??'Drag a coloured axis or edit the fields'
    $('insertKey').hidden=!['mesh','key','grip','hand'].includes(row[0])
    $('removeObject').disabled=!index
    read=buildFields($('fields'),row,scene())
    $('sceneStatus').textContent='Apply writes this selection to your score.'
  }
  function refresh(){
    if(example!==$('example').value){
      example=$('example').value
      index=0
      undo.length=redo.length=0
    }
    previous=code.value
    rows=parse(previous).rows
    const keys=$('keys')
    keys.replaceChildren()
    rows.forEach(([kind,id,o],i)=>{
      if(!['key','grip'].includes(kind)) return
      const btn=document.createElement('button')
      btn.textContent='◆ '+id+' · '+o.at+' s'
      btn.setAttribute('aria-label',id+' key at '+o.at+' s')
      btn.onclick=()=>{select(i);seek(Math.round(o.at*100))}
      keys.append(btn)
    })
    lamps.list(rows)
    picker.replaceChildren(...rows.map((row,i)=>new Option(description(row),i)))
    $('sceneUndo').disabled=!undo.length
    $('sceneRedo').disabled=!redo.length
    select(index)
  }
  function open(){
    if(document.body.classList.contains('patching')) $('scoreMode').click()
    if(code.hasAttribute('aria-invalid')){
      code.focus()
      return false
    }
    if(previous!==code.value) undo.length=redo.length=0
    mode(true)
    refresh()
    render()
    return true
  }
  $('sceneMode').onclick=open
  for(const id of ['scoreMode','patchMode']) $(id).addEventListener('click',()=>{
    mode(false)
    if(id==='scoreMode') $('scoreMode').setAttribute('aria-pressed',true)
    render()
  })
  $('expand').onclick=()=>{
    const full=document.body.classList.toggle('expanded')
    $('expand').setAttribute('aria-pressed',full)
    $('expand').textContent=full?'Reduce':'Expand'
  }
  function write(source,next){
    pause()
    index=next
    previous=null
    code.value=source
    code.dispatchEvent(new Event('input'))
    $('sceneStatus').textContent='Score updated.'
  }
  function edit(changes,additions=[],next=index){
    const source=rewrite(code.value,changes,additions)
    try{compile(source)}catch(error){message(error.message);return}
    undo.push({source:code.value,index})
    if(undo.length>64) undo.shift()
    redo.length=0
    write(source,next)
  }
  function travel(from,to){
    to.push({source:code.value,index})
    const state=from.pop()
    write(state.source,state.index)
  }
  $('sceneUndo').onclick=()=>travel(undo,redo)
  $('sceneRedo').onclick=()=>travel(redo,undo)
  $('transformMode').onchange=render
  picker.onchange=()=>{
    select(Number(picker.value))
    const [kind,,o]=rows[index]
    if(['key','grip','toss'].includes(kind)) seek(Math.round(o.at*100))
    else render()
  }
  $('applyObject').onclick=()=>edit([[index,read()]])
  $('saveView').onclick=()=>{
    const {target,distance,yaw,pitch,lens,projection}=space.view()
    edit([[0,['scene',null,{...rows[0][2],target:target.map(round),distance:round(distance),
      yaw:round(yaw),pitch:round(pitch),lens,projection}]]])
  }
  $('removeObject').onclick=()=>{
    const [kind,id]=rows[index]
    const dep=kind==='mesh'?'key':kind==='hand'?'grip':scene().props.some(p=>p.kind===kind&&p.id===id)?'toss':null, changes=[[index,null]]
    rows.forEach(([k,name],i)=>{if(dep===k&&id===name) changes.push([i,null])})
    edit(changes,[],0)
  }
  $('addObject').onclick=()=>addObject($('addKind').value)
  function addObject(kind){
    let i=1
    while(rows.some(r=>r[1]===kind+i)) i++
    const hand=[...scene().hands.keys()].find(id=>!scene().releases.has(id))??scene().hands.keys().next().value
    if(!hand&&['ball','poi'].includes(kind)) return message('Add a hand first.')
    let id=kind+i, options={hand}
    const additions=[]
    if(kind==='source') options={type:'wind',position:space.view().target.map(round)}
    if(equipment[kind]){
      const grips=[...scene().hands.keys()].filter(h=>!scene().releases.has(h)&&!scene().drives.has(h))
      const target=space.view().target
      const grip=n=>{
        if(grips[n]) return grips[n]
        let label=id+'Grip'+n
        while(scene().hands.has(label)) label+='A'
        const at=target.map((x,j)=>round(Math.max(-9,Math.min(9,x+(j===0?(n?0.5:-0.5):0)))))
        additions.push(['hand',label,{at}])
        return label
      }
      options={hand:grip(0)}
      if(kind==='diabolo'){
        options.other=grip(1)
        const pos=h=>scene().hands.get(h)??additions.find(a=>a[1]===h)[2].at
        const span=Math.hypot(...pos(options.hand).map((x,i)=>x-pos(options.other)[i]))
        options.length=round(span+0.35)
      }
    }
    if(kind==='hand') options={at:[0,1,0]}
    if(kind==='mesh') options={shape:'box',position:space.view().target.map(round),radius:0.12}
    if(kind==='light') options=newLamp(space.view(),i)
    if(kind==='poi') options.length=0.6
    if(kind==='toss'){
      const ball=scene().props.find(p=>p.id===rows[index][1]&&(!p.tether||p.controlled)&&!p.other&&!p.parent)??scene().props.find(p=>(!p.tether||p.controlled)&&!p.other)
      if(!ball) return message('Add a throwable prop first.')
      id=ball.id
      const from=ball.flights.findLast(f=>f.at<time())?.to??ball.hand
      options={from,to:from,at:time()/100,flight:Math.min(0.5,scene().period/100)}
    }
    edit([],[...additions,[kind,id,options]],rows.length+additions.length)
  }
  $('insertKey').onclick=()=>{
    const [kind,id]=rows[index],s=scene()
    const hand=kind==='grip'||kind==='hand',key=hand?'grip':'key'
    const t=time(),existing=rows.findIndex(([k,name,o])=>k===key&&name===id&&o.at===t/100)
    if(existing>=0){select(existing);render();return}
    if(hand){
      if(!t)return message('Edit the hand position at zero. Choose a later time to add a grip key.')
      const position=pivot({...s,performer:null},id,t/100).map(round)
      edit([],[['grip',id,{at:t/100,position}]],rows.length)
      return
    }
    const o=transform(s.meshes.find(m=>m.id===id),t,s.period)
    for(const k in o) o[k]=o[k].map(round)
    edit([],[['key',id,{at:t/100,...o}]],rows.length)
  }
  const matches=item=>{
    const [kind,id]=rows[index]
    return (kind==='key'?'mesh':kind==='grip'?'hand':kind)===item.type&&id===item.id
  }
  return {
    lighting:s=>lamps.draft??s,
    selected:item=>active()&&rows.length>index&&matches(item),
    canMove:item=>!lamps.draft&&($('transformMode').value==='move'?!['poi','diabolo'].includes(item.type):!['hand','light','source'].includes(item.type)),
    select(item){
      if(!active()&&!open()) return
      select(rows.findIndex(([k,id])=>k===item.type&&id===item.id))
      render()
    },
    preview:(axis,value)=>manipulator(rows,index,axis,value,scene(),time()).preview,
    move:(axis,value)=>edit(manipulator(rows,index,axis,value,scene(),time()).changes),
    prepare(){
      if(!active()) return
      if(code.hasAttribute('aria-invalid')){
        mode(false)
        $('scoreMode').setAttribute('aria-pressed',true)
        return
      }
      if(previous!==code.value||example!==$('example').value) refresh()
    },
    readout(items,t){
      if(!active()) return
      const item=items.find(matches)
      const pos=item?.type==='hand'?handAt(scene(),item.id,t):item?.position
      $('coordinates').textContent=pos?pos.map((v,i)=>'XYZ'[i]+' '+v.toFixed(3)).join('  ·  ')+' m':
        'Time '+(t/100).toFixed(2)+' s'
    }
  }
}
