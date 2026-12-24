import {scopeTime} from './dials.mjs'
import {signal} from './engine.mjs'

const $=id=>document.getElementById(id)
const height=h=>h.toString(13)
function scope(card,p,result,seek){
  const canvas=card.querySelector('canvas'), label=card.querySelector('output')
  const cable=p.links.find(c=>c.to===card.dataset.node+'.source')
  if(!cable){
    label.value='Connect a source'
    return ()=>{}
  }
  const [id,key]=cable.from.split('.')
  const {scene,beats}=result, name=key==='grip'?p.nodes.jug.params.signal:key==='actual'?'Height':p.nodes[id].type
  scopeTime(canvas,scene.period-1,seek)
  const values=Array.from({length:scene.period},(_,t)=>{
    const b=beats.findLast(b=>b.at<=t)
    return cable.gain*(key==='grip'?signal(result,name,t):key==='actual'?b.h:b.outputs[id])
  })
  const low=Math.min(0,...values),high=Math.max(10,...values)
  const {width:w,height:h}=canvas
  const trace=document.createElement('canvas')
  trace.width=w
  trace.height=h
  const ctx=trace.getContext('2d')
  ctx.strokeStyle='#81f1d0'
  ctx.lineWidth=3
  ctx.beginPath()
  values.forEach((v,t)=>{
    const y=8+(h-16)*(high-v)/(high-low)
    ctx.lineTo(t*w/values.length,y)
    ctx.lineTo((t+1)*w/values.length,y)
  })
  ctx.stroke()
  const live=canvas.getContext('2d')
  return t=>{
    canvas.setAttribute('aria-valuenow',t)
    canvas.setAttribute('aria-valuetext',(t/100).toFixed(2)+' seconds')
    live.clearRect(0,0,w,h)
    live.drawImage(trace,0,0)
    live.fillStyle='#ff9969'
    live.fillRect(t*w/values.length,0,4,h)
    label.value=name+' · '+Number(values[t].toFixed(2))+' V'
  }
}

export function monitor(p,result,seek){
  const {word,named,beats,skipped}=result
  const scopes=[...document.querySelectorAll('[data-type="Scope"]')].map(card=>scope(card,p,result,seek))
  $('pattern').textContent=word.map(height).join('')
  $('periods').textContent='Queue '+word.length+' · Labels '+named+' · Full loop '+beats.length+' beats'+
    (skipped?' · Skipped '+skipped+' initial beats':'')
  $('beats').replaceChildren(...beats.map((b,i)=>{
    const btn=document.createElement('button')
    btn.textContent=height(b.h)
    btn.classList.toggle('bent',b.bent)
    btn.setAttribute('aria-label',`Beat ${i+1}, requested ${b.request}, actual ${b.h}`)
    btn.onclick=()=>seek(b.at)
    return btn
  }))
  const bang=$('bang')
  let current=-1
  $('nextBeat').onclick=()=>seek(beats[(current+1)%beats.length].at)
  return tick=>{
    for(const draw of scopes) draw(tick)
    const i=beats.findLastIndex(b=>b.at<=tick)
    if(i===current) return
    const buttons=$('beats').children
    buttons[current]?.removeAttribute('aria-current')
    current=i
    buttons[i].setAttribute('aria-current','step')
    bang.textContent='Bang · '+(i+1)
    const b=beats[i]
    for(const cell of document.querySelectorAll('.cells [aria-current]')) cell.removeAttribute('aria-current')
    for(const [id,index] of Object.entries(b.cells)){
      const row=document.querySelector('[data-node="'+id+'"] .cells')
      // The previous loop can keep playing while the user replaces the word.
      row.children[index-1]?.setAttribute('aria-current','step')
    }
    const action=b.id===null?'Rest':result.scene.props[b.id].id+' · '+b.from+
      (b.thrown?' → '+b.to+' in '+(b.flight/100).toFixed(2)+' s':' hold')
    $('currentBeat').textContent=`${i+1} · ${action} · Requested ${b.request}, got ${b.h}`
  }
}
