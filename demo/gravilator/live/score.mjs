import {numbers} from './numbers.mjs'

const $=id=>document.getElementById(id)
const code=$('code'),slider=$('liveValue'),strip=$('releases')

export function liveScore(edit,seek){
  let tokens=[],target,original,bounds,writing=false,buttons=[],last=-1
  function select(t,highlight=false){
    if(!t)return
    if(target!==t){
      original=code.value.slice(t.start,t.end)
      bounds={min:t.min,max:t.max,step:t.step}
    }
    target=t
    Object.assign(slider,bounds,{value:t.value})
    $('liveLabel').textContent='L'+t.line+' · '+t.key+(t.axis?' '+t.axis:'')
    $('liveNumber').value=code.value.slice(t.start,t.end)
    $('liveReset').disabled=$('liveNumber').value===original
    if(highlight){
      code.setSelectionRange(t.start,t.end)
      // A declaration can wrap onto many lines on mobile. Measure the
      // prefix at the editor's actual text width, only on explicit jumps.
      const copy=code.cloneNode(false)
      copy.removeAttribute('id')
      copy.setAttribute('aria-hidden','true')
      copy.style.cssText='position:fixed;visibility:hidden;min-height:0;height:0;width:'+(code.clientWidth+2)+'px'
      copy.value=code.value.slice(0,t.end)
      code.after(copy)
      code.scrollTop=copy.scrollHeight-code.clientHeight/2
      copy.remove()
    }
  }
  function follow(){
    if(writing||code.hidden||!tokens.length)return
    const pos=code.selectionStart
    const t=tokens.find(n=>n.start<=pos&&pos<=n.end)
    if(t)select(t)
  }
  function write(value){
    const t=target
    if(!t)return
    const text=String(value)
    if(text===code.value.slice(t.start,t.end))return
    const scroll=code.scrollTop
    writing=true
    try{
      code.setRangeText(text,t.start,t.end,'select')
      code.scrollTop=scroll
      const delta=text.length-(t.end-t.start)
      for(const token of tokens)if(token.start>t.start){
        token.start+=delta
        token.end+=delta
      }
      t.end=t.start+text.length
      t.value=Number(text)
      select(t)
      edit()
    }finally{writing=false}
  }
  function step(dir){
    if(!target)return
    const n=target.value+dir*bounds.step
    write(Number(Math.max(bounds.min,Math.min(bounds.max,n)).toFixed(6)))
  }
  function next(dir){
    if(tokens.length)select(tokens[(tokens.indexOf(target)+dir+tokens.length)%tokens.length],true)
  }
  slider.oninput=()=>write(slider.value)
  $('liveReset').onclick=()=>write(original)
  $('livePrev').onclick=()=>next(-1)
  $('liveNext').onclick=()=>next(1)
  for(const name of ['selectionchange','click','keyup','select'])code.addEventListener(name,follow)
  code.onkeydown=e=>{
    if(e.isComposing)return
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
      e.preventDefault()
      if(!code.hasAttribute('aria-invalid'))$('play').click()
    }else if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.startsWith('Arrow')){
      e.preventDefault()
      follow()
      if(['ArrowUp','ArrowDown'].includes(e.key))step(e.key==='ArrowUp'?1:-1)
      else next(e.key==='ArrowRight'?1:-1)
    }
  }
  function update(tick){
    last=tick
    if(strip.hidden||!buttons.length)return
    const at=(buttons.findLast(b=>b.tick<=tick)??buttons.at(-1)).tick
    for(const b of buttons){
      const on=b.tick===at
      if(on!==b.active){
        if(on)b.node.setAttribute('aria-current','step')
        else b.node.removeAttribute('aria-current')
        b.active=on
      }
    }
  }
  function sync(){
    if(!writing){
      tokens=numbers(code.value)
      target=null
      select(tokens.find(t=>t.key==='gravity')??tokens[0])
      follow()
    }
    $('liveScore').hidden=code.hidden||!tokens.length
    strip.hidden=code.hidden||code.hasAttribute('aria-invalid')
    if(strip.hidden)return
    const times=new Map(tokens.filter(t=>t.key==='at'&&!t.axis).map(t=>[t.line,Math.round(t.value*100)]))
    const events=tokens.filter(t=>t.key==='flight'&&times.has(t.line))
      .map(t=>({t,tick:times.get(t.line)})).sort((a,b)=>a.tick-b.tick)
    strip.hidden=!events.length
    buttons=events.map(({t,tick})=>{
      const node=document.createElement('button')
      node.textContent=(tick/100)+' s'
      node.setAttribute('aria-label','Release at '+tick/100+' seconds, line '+t.line)
      node.onclick=()=>{seek(tick);select(t,true)}
      return {node,tick,active:false}
    })
    strip.replaceChildren(...buttons.map(b=>b.node))
    update(last)
  }
  return {sync,update}
}
