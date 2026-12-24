import {available,duplicate,fixed,insert,remove} from './objects.mjs'
import {clamp} from './graph.mjs'

const $=id=>document.getElementById(id)
const board=$('board'),box=$('objectBox'),text=$('objectText')
const heading=id=>board.querySelector('[data-node="'+id+'"] h3')
const selected=()=>[...board.querySelectorAll('article.selected')].map(c=>c.dataset.node)

function position(p){
  const cards=[...board.querySelectorAll('article')]
  const slots=[554,16,286].map(x=>({x,y:Math.max(16,...cards
    .filter(c=>Math.abs(p.nodes[c.dataset.node].x-x)<248).map(c=>p.nodes[c.dataset.node].y+c.offsetHeight+24))}))
  return slots.sort((a,b)=>a.y-b.y)[0]
}

export function panel({change,armed,clear,message,undo,redo}){
  let locked=false
  const editing=['preset','nodeType','addNode','arrange','loadPatch','newObject']
  function select(ids){
    for(const card of board.querySelectorAll('article'))
      card.classList.toggle('selected',ids.includes(card.dataset.node))
    $('duplicate').disabled=locked||!ids.length||ids.some(fixed)
  }
  function focus(ids){
    select(ids)
    const target=heading(ids[0])??$('viewport')
    target.focus({preventScroll:true})
    if(ids.length)target.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function sync(){
    $('undo').disabled=locked||!undo.length
    $('redo').disabled=locked||!redo.length
    for(const id of editing)$(id).disabled=locked
    for(const el of document.querySelectorAll('#board [data-port],#board .remove,#wires button'))
      el.disabled=locked
    select(selected())
  }
  function toggle(){
    locked=!locked
    box.hidden=true
    clear()
    document.body.classList.toggle('performing',locked)
    $('perform').setAttribute('aria-pressed',locked)
    if(!locked&&document.activeElement.matches('#board h3'))select([document.activeElement.parentNode.dataset.node])
    sync()
  }
  function prompt(){
    box.hidden=false
    text.focus()
    text.select()
  }
  function add(command){
    let id
    const port=armed()?.port
    if(change(next=>{
      const {x,y}=position(next)
      id=insert(next,command,x,y,port)
    })){
      box.hidden=true
      text.value=''
      focus([id])
      message('Added '+heading(id).textContent+(port?' · Connected to '+port:'')+'.')
    }
  }
  $('perform').onclick=toggle
  $('newObject').onclick=prompt
  $('cancelObject').onclick=()=>{box.hidden=true;clear();$('viewport').focus()}
  box.onsubmit=e=>{e.preventDefault();add(text.value)}
  for(const type of available)$('nodeType').add(new Option(type,type))
  $('addNode').onclick=()=>add($('nodeType').value)
  $('duplicate').onclick=()=>{
    const ids=selected()
    let copies
    if(change(n=>{copies=duplicate(n,ids)}))focus(copies)
  }
  board.addEventListener('focusin',e=>{
    if(locked||!e.target.matches('h3'))return
    const id=e.target.parentNode.dataset.node
    if(!selected().includes(id))select([id])
  })
  board.addEventListener('pointerdown',e=>{
    if(locked)return
    if(e.target===board){clear();select([]);return}
    if(!e.target.matches('h3'))return
    const id=e.target.parentNode.dataset.node,group=selected()
    if(e.shiftKey){
      e.preventDefault()
      select(group.includes(id)?group.filter(k=>k!==id):[...group,id])
    }else if(!group.includes(id))select([id])
  },true)
  function move(id,x,y){
    if(locked)return
    const group=selected(),ids=group.includes(id)?group:[id]
    if(change(n=>{
      const delta=(key,value)=>clamp(value-n.nodes[id][key],
        Math.max(...ids.map(k=>-n.nodes[k][key])),Math.min(...ids.map(k=>4000-n.nodes[k][key])))
      const dx=delta('x',x),dy=delta('y',y)
      for(const k of ids){n.nodes[k].x+=dx;n.nodes[k].y+=dy}
    }))focus([id,...ids.filter(k=>k!==id)])
  }
  function erase(){
    const ids=selected()
    if(ids.length&&change(n=>remove(n,ids)))focus([])
  }
  return {sync,move,locked:()=>locked,prompt,erase,select}
}
