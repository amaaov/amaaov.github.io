import {library} from './history.mjs'
import {paint,pending,finished} from './boards.mjs'
import {route} from './labyrinth.mjs'

const $=id=>document.getElementById(id)
const rules={
  crossword:'Use the clue, ball count and crossings to find a pattern with one landing per beat. Underlined digits are fixed. Tap a crossing again or press Space on it to change direction. Open Throw hint to see the digits in ascending order. Hint fills one cell.',
  sudoku:'Fill each row, column and 3 × 3 box with 1 to 9. Read rows from left to right and columns from top to bottom. Both must form five-ball patterns. The strips show which beats already have a landing. A double underline marks a conflict.',
  labyrinth:'Move through openings to the flag. Dots show your path. At a gate choose the missing pair of throws. All three choices have the same sum, but only one fills every landing slot. Hint takes one step toward the exit or opens the current gate.'
}
const sessions=new Map()
const warnings=new Map()
let game,book,l,s
function open(){
  game=location.hash.slice(1)
  if(!Object.hasOwn(rules,game))game='crossword'
  document.body.dataset.game=game
  document.title='Siteswap '+game
  $('title').textContent=game
  $('rules').textContent=rules[game]
  $('storage').textContent=warnings.get(game)??''
  for(const a of document.querySelectorAll('nav a'))a.setAttribute('aria-current',a.hash==='#'+game?'page':'false')
  if(!sessions.has(game))sessions.set(game,library(game,text=>{
    warnings.set(game,text)
    $('storage').textContent=text
  }))
  book=sessions.get(game)
  load()
}
function load(){
  l=book.level
  $('levels').replaceChildren(...book.levels.map(({seed})=>new Option('Seed '+seed,seed)))
  $('levels').value=book.record.seed
  render()
}
function render(){
  const {past,now,future}=book.record
  s=now
  const help=paint(l,s),won=finished(l,s)
  $('undo').disabled=!past.length
  $('redo').disabled=!future.length
  $('hint').disabled=$('check').disabled=won
  document.body.classList.toggle('won',won)
  const fixed=l.givens?.includes(s.at)
  for(const key of document.querySelectorAll('[data-key]'))key.disabled=fixed
  $('status').textContent=won?'Solved! Regenerate a level to play again.':
    fixed&&!s.checked?'This throw is fixed. Select a different cell.':help
  if(won&&l.gates){
    $('task').innerHTML='<div class="label">All gates open</div><h2>Exit reached</h2>'
    $('keys').replaceChildren()
  }
}
function select(i,change=true){
  if(l.cells[i]==null)return
  if(l.clues){
    const hits=l.clues.flatMap((c,j)=>c.ids.includes(i)?[j]:[])
    if(!hits.includes(s.clue))s.clue=hits[0]
    else if(change&&s.at===i&&hits.length>1)s.clue=hits.find(j=>j!==s.clue)
  }
  s.at=i
}
function walk(i){
  if(pending(l,s)||finished(l,s))return
  if(!l.cells[s.at].includes(i)){
    $('status').textContent='Choose a neighbouring tile through an open passage.'
    return
  }
  book.edit(a=>{a.at=i;a.steps++})
  render()
}
function answer(k){
  const gate=pending(l,s)
  if(!gate)return
  book.edit(a=>{
    if(gate.words[k]===gate.word){a.open++;a.answer=null}
    else a.answer=k
  })
}
function enter(key){
  if(l.gates){if(['1','2','3'].includes(key))answer(Number(key)-1);return}
  if(l.givens.includes(s.at)||!l.clues&&key==='0')return
  book.edit(a=>{
    const v=key==='clear'?null:Number(key)
    a.values[a.at]=v
    a.checked=false
    if(l.clues&&v!==null){
      const ids=l.clues[a.clue].ids
      const next=ids.slice(ids.indexOf(a.at)+1).find(i=>a.values[i]===null)??ids.find(i=>a.values[i]===null)
      if(next!=null)a.at=next
    }
  })
}
function hint(){
  if(l.gates){
    const gate=pending(l,s)
    if(gate)answer(gate.words.indexOf(gate.word))
    else walk(route(l.cells,s.at,l.exit)[1])
    return
  }
  const i=[s.at,...(l.clues?.[s.clue].ids??[]),...l.cells.keys()].find(i=>s.values[i]!==l.cells[i])
  if(i==null)return
  book.edit(a=>{
    a.values[i]=l.cells[i]
    a.at=i
    if(l.clues&&!l.clues[a.clue].ids.includes(i))a.clue=l.clues.findIndex(c=>c.ids.includes(i))
    a.checked=false
  })
}
function focusCell(){
  $('grid').children[s.at].focus({preventScroll:true})
}
$('levels').onchange=e=>{book.select(Number(e.target.value));load()}
$('new').onclick=()=>{book.fresh();load()}
document.querySelector('main').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.id==='new')return
  const {i,turn,clue,walk:delta,key,answer:k}=b.dataset
  if(delta!=null||i!=null&&l.gates)return walk(delta!=null?s.at+Number(delta):Number(i))
  if(i!=null)select(Number(i))
  else if(turn||clue!=null){
    s.clue=turn?(s.clue+Number(turn)+l.clues.length)%l.clues.length:Number(clue)
    const ids=l.clues[s.clue].ids
    s.at=ids.find(i=>s.values[i]===null)??ids[0]
  }else if(key)enter(key)
  else if(k!=null)answer(Number(k))
  else if(b.id==='hint')hint()
  else if(b.id==='check')s.checked=!s.checked
  else book.step(b.id==='redo')
  if(i!=null||turn||clue!=null||b.id==='check')book.save()
  render()
  if(clue!=null)$('grid').scrollIntoView({block:'nearest'})
  if(i!=null||clue!=null)focusCell()
  else if(!b.isConnected&&e.detail===0){
    const attr=key?'key':turn?'turn':'answer'
    const control=document.querySelector('[data-'+attr+'="'+b.dataset[attr]+'"]')
    if(control)control.focus()
    else focusCell()
  }
})
document.addEventListener('keydown',e=>{
  if(e.target.matches('select,input,textarea')||e.altKey||e.isComposing)return
  const k=e.key.toLowerCase(),d={arrowleft:-1,arrowright:1,arrowup:-l.size,arrowdown:l.size}[k]
  if(k==='z'||k==='y')book.step(k==='y'||e.shiftKey)
  else if(e.ctrlKey||e.metaKey)return
  else if(d){
    if(l.gates){e.preventDefault();walk(s.at+d);focusCell();return}
    let i=s.at
    while(true){
      if(Math.abs(d)===1&&Math.floor(i/l.size)!==Math.floor((i+d)/l.size))break
      i+=d
      if(i<0||i>=l.cells.length)break
      if(l.cells[i]!==null){select(i,false);book.save();break}
    }
  }else if(/^\d$/.test(k))enter(k)
  else if(!l.gates&&['delete','backspace'].includes(k))enter('clear')
  else return
  e.preventDefault()
  render()
  focusCell()
})
window.addEventListener('hashchange',open)
open()
