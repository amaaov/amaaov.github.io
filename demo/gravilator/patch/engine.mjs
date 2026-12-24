import {inputs} from './graph.mjs'
import {compile} from '../compiler.mjs'
import {fromJSON} from '../language.mjs'
import {pose} from '../model.mjs'

const names='ABCDEF'
export function choose(queue,request,policy){
  if(queue[0]===null) return 0
  const legal=[]
  for(let h=1;h<=queue.length;h++) if(queue[h]==null) legal.push(h)
  if(policy==='Lower') return legal.findLast(h=>h<=request)??legal[0]
  if(policy==='Higher') return legal.find(h=>h>=request)??legal.at(-1)
  return legal.reduce((a,b)=>Math.abs(a-request)<=Math.abs(b-request)?a:b)
}

function advance(queue,h){
  const id=queue.shift()
  queue.push(null)
  if(h) queue[h-1]=id
  return id
}

// Sample only at generator boundaries. A repeated mask discards the transient,
// but the occupied slots can still carry a permutation of the original labels.
function cycle(cv,jug){
  if(jug.balls>jug.ceiling) throw new Error('Raise the ceiling to at least the ball count.')
  const queue=Array.from({length:jug.ceiling},(_,i)=>i<jug.balls?i:null)
  const seen=new Map(), heights=[]
  while(true){
    const mask=queue.map(id=>Number(id!==null)).join('')
    const start=seen.get(mask)
    if(start) return {queue:start.queue,word:heights.slice(start.index),skipped:start.index}
    seen.set(mask,{queue:queue.slice(),index:heights.length})
    for(const {request} of cv){
      const h=choose(queue,request,jug.bend)
      heights.push(h)
      advance(queue,h)
    }
  }
}

export function generate(p){
  const cv=inputs(p), jug=p.nodes.jug.params
  const {queue,word,skipped}=cycle(cv,jug)
  const start=queue.slice(), beats=[]
  let named, period=0
  do{
    for(const h of word){
      const i=beats.length, step=cv[i%cv.length]
      const id=advance(queue,h)
      const length=step.base+(i%2?-1:1)*step.swing
      beats.push({...step,h,id,at:period,length,bent:h!==step.request,
        from:i%2?'L':'R',to:(i+h)%2?'L':'R',thrown:h>0 && (h!==2||jug.twos==='Throw')})
      period+=length
      if(period>6000) throw new Error('Loop exceeds 60 s. Shorten the window or raise the tempo.')
    }
    if(!named && queue.every((id,i)=>id===start[i])) named=beats.length
  }while(!named || beats.length%2 || beats.length%named)

  const rows=[['scene',null,{duration:period/100}],['hand','R',{at:[0.33,1,0]}],['hand','L',{at:[-0.33,1,0]}]]
  for(let id=0;id<jug.balls;id++) rows.push(['ball',names[id],{hand:beats.find(b=>b.id===id).from}])
  for(const [i,b] of beats.entries()){
    if(!b.thrown) continue
    let span=0
    for(let k=0;k<b.h;k++) span+=beats[(i+k)%beats.length].length
    b.flight=span-Math.min(Math.round(b.base*b.dwell/50),Math.floor(0.9*span))
    rows.push(['toss',names[b.id],{from:b.from,to:b.to,at:b.at/100,flight:b.flight/100}])
  }
  const code=fromJSON(JSON.stringify(rows))
  return {scene:compile(code),code,word,named,beats,skipped}
}

export function signal({scene,beats},name,tick){
  const [kind,key]=name.split(' ')
  if(kind==='Loop') return tick===0?10:0
  if(kind==='Bent') return beats.findLast(b=>b.at<=tick).bent?10:0
  if(kind==='Release'||kind==='Catch'){
    return beats.some(b=>b.thrown && (kind==='Release'?b.from===key&&b.at===tick:
      b.to===key&&(b.at+b.flight)%scene.period===tick))?10:0
  }
  const held=scene.props.map(p=>pose(scene,p,tick).held)
  if(kind==='Ball') return held[names.indexOf(key)]?10:0
  if(kind==='Hold') return held.includes(key)?10:0
  const count=held.filter(Boolean).length
  if(kind==='Held') return 10*count/held.length
  return count===held.length?10:count?5:0
}
