import {dial} from './dials.mjs'
import {types,clamp} from './graph.mjs'

const $=id=>document.getElementById(id)
const board=$('board'), cords=$('cords')
const labels={bpm:'BPM',window:'Window',swing:'Swing %',dwell:'Dwell %',values:'Heights',height:'Default',signal:'Grip',twos:'Twos'}
const sockets={beat:'Beat',half:'÷2',third:'÷3'}
const name=(id,n)=>n.type+(id.match(/^n(\d+)$/)?.[1]?' '+id.slice(1):'')
const title=(p,port)=>name(port.split('.')[0],p.nodes[port.split('.')[0]])+' · '+port.split('.')[1]
const socket=port=>board.querySelector('[data-port="'+port+'"]')
const svg=()=>document.createElementNS('http://www.w3.org/2000/svg','path')
const center=(el,r)=>{
  const box=el.getBoundingClientRect()
  return [box.x+box.width/2-r.x,box.y+box.height/2-r.y]
}
function wire(el,[x,y],[a,b],bottom){
  if(a<x && y>b+140){
    const lane=bottom??y+138
    el.setAttribute('d',`M${x},${y} q14,0 14,14 V${lane-10} q0,10 -10,10 H${a-4} q-10,0 -10,-10 V${b+14} q0,-14 14,-14`)
    return
  }
  if(a>x+300){
    el.setAttribute('d',`M${x},${y} q14,0 14,-14 V16 q0,-10 10,-10 H${a-24} q10,0 10,10 V${b-14} q0,14 14,14`)
    return
  }
  if(a<x && b>y+140){
    // Leave the source on the right, turn through the gap above the target.
    const lane=b-78
    el.setAttribute('d',`M${x},${y} q14,0 14,14 V${lane-10} q0,10 -10,10 H${a-4} q-10,0 -10,10 V${b-14} q0,14 14,14`)
    return
  }
  const d=Math.max(25,Math.abs(a-x)*0.46)
  el.setAttribute('d',`M${x},${y} C${x+d},${y} ${a-d},${b} ${a},${b}`)
}
export function layout(p){
  const cards=[...board.querySelectorAll('article')]
  board.style.width=Math.max(0,...cards.map(c=>c.offsetLeft+c.offsetWidth+16))+'px'
  board.style.height=Math.max(0,...cards.map(c=>c.offsetTop+c.offsetHeight+16))+'px'
  const r=board.getBoundingClientRect()
  cords.replaceChildren(...p.links.map(({from,to})=>{
    const path=svg()
    path.setAttribute('class',from.startsWith('clock.')?'pulse':'')
    const source=socket(from)
    const bottom=source.closest('article').getBoundingClientRect().bottom-r.top
    wire(path,center(source.firstChild,r),center(socket(to).firstChild,r),bottom+10)
    return path
  }))
}

export function paint(p,{change,move,connect,arm,remove,cut,gain,locked}){
  board.querySelectorAll('article').forEach(el=>el.remove())
  const used=new Set(p.links.flatMap(c=>[c.from,c.to]))
  for(const [id,n] of Object.entries(p.nodes)){
    const spec=types[n.type], heading=name(id,n)
    const card=document.createElement('article')
    card.dataset.node=id
    card.dataset.type=n.type
    const position=(x,y)=>{card.style.left=x+'px';card.style.top=y+'px'}
    position(n.x,n.y)
    const fixed=['jug','clock'].includes(id)
    card.innerHTML=`<h3 tabindex="0">${heading}</h3>`+(fixed?'':`<button class="remove" aria-label="Remove ${heading}">×</button>`)+
      '<div class="ports"><div></div><div></div></div>'
    if(!fixed) card.querySelector('.remove').onclick=()=>remove(id)
    const h=card.firstChild
    h.onkeydown=e=>{
      if(locked())return
      const delta={ArrowUp:[0,-16],ArrowDown:[0,16],ArrowLeft:[-16,0],ArrowRight:[16,0]}[e.key]
      if(!delta||getComputedStyle(card).position!=='absolute') return
      e.preventDefault()
      move(id,clamp(n.x+delta[0]/(e.shiftKey?16:1),0,4000),clamp(n.y+delta[1]/(e.shiftKey?16:1),0,4000))
    }
    h.onpointerdown=e=>{
      if(locked()||e.shiftKey||e.button||getComputedStyle(card).position!=='absolute') return
      h.setPointerCapture(e.pointerId)
      card.style.zIndex=3
      const group=[...board.querySelectorAll('article.selected')].filter(el=>el!==card)
      let x=n.x,y=n.y
      h.onpointermove=t=>{
        x=clamp(Math.round(n.x+t.clientX-e.clientX),0,4000)
        y=clamp(Math.round(n.y+t.clientY-e.clientY),0,4000)
        position(x,y)
        for(const peer of group)peer.style.transform='translate('+(x-n.x)+'px,'+(y-n.y)+'px)'
        layout(p)
      }
      h.onlostpointercapture=()=>{
        h.onpointermove=null
        if(!card.isConnected)return
        for(const peer of group)peer.style.transform=''
        position(n.x,n.y)
        card.style.zIndex=''
        layout(p)
      }
      h.onpointerup=()=>{card.style.zIndex='';if(x!==n.x||y!==n.y) move(id,x,y)}
    }
    for(const dir of ['in','out']) for(const key of spec[dir]??[]){
      const port=id+'.'+key, b=document.createElement('button')
      b.dataset.port=port
      b.className=dir+(used.has(port)?' wired':'')
      b.innerHTML='<i></i>'+(sockets[key]??key)
      b.setAttribute('aria-label',heading+' '+key+' '+(dir==='in'?'input':'output'))
      b.onclick=()=>arm(port,dir)
      b.onpointerdown=e=>{
        if(e.button) return
        b.setPointerCapture(e.pointerId)
        const ghost=svg(),r=board.getBoundingClientRect(),start=center(b.firstChild,r)
        b.onpointermove=t=>{
          if(Math.hypot(t.clientX-e.clientX,t.clientY-e.clientY)<7) return
          cords.append(ghost)
          const end=[t.clientX-r.x,t.clientY-r.y]
          if(dir==='out') wire(ghost,start,end)
          else wire(ghost,end,start)
        }
        b.onlostpointercapture=()=>{ghost.remove();b.onpointermove=null}
        b.onpointerup=t=>{
          const other=document.elementFromPoint(t.clientX,t.clientY)?.closest('[data-port]')
          if(!other||other===b||other.classList.contains(dir)) return
          const to=other.dataset.port
          if(dir==='out') connect(port,to)
          else connect(to,port)
        }
      }
      const cable=dir==='in' && p.links.find(c=>c.to===port)
      if(cable){
        const source=document.createElement('small')
        source.textContent='← '+title(p,cable.from)
        b.append(source)
        b.setAttribute('aria-description',source.textContent)
      }
      card.querySelector('.ports').children[dir==='in'?0:1].append(b)
    }
    if(n.type==='Clock'){
      const bang=document.createElement('button')
      bang.id='bang'
      bang.setAttribute('aria-label','Advance clock one beat')
      bang.title='Advance one beat'
      bang.onclick=()=>$('nextBeat').click()
      card.append(bang)
    }
    if(n.type==='Scope') card.insertAdjacentHTML('beforeend','<canvas width="440" height="156"></canvas><output></output>')
    for(const [key,f] of Object.entries(spec.fields)){
      const label=document.createElement('label')
      label.textContent=labels[key]??key[0].toUpperCase()+key.slice(1)
      const input=document.createElement(f.options?'select':'input')
      input.dataset.field=id+'.'+key
      if(f.options) for(const option of f.options) input.add(new Option(option,option))
      else if(f.pattern) Object.assign(input,{maxLength:8,spellcheck:false,autocapitalize:'off'})
      else if(n.type==='Toggle'){
        input.type='checkbox'
        input.checked=Boolean(n.params[key])
      }else Object.assign(input,{type:n.type==='Slider'?'range':'number',min:f.min,max:f.max,step:f.step})
      input.value=n.params[key]
      if(['range','number'].includes(input.type))dial(label,input,f,(v,drag)=>change(id,key,v,drag))
      else{
        input.onchange=()=>change(id,key,input.type==='checkbox'?Number(input.checked):input.value)
        label.append(input)
      }
      card.append(label)
    }
    if(n.type==='Steps') cells(card,heading)
    board.append(card)
  }
  $('wires').replaceChildren(...p.links.map(({from,to,gain:value})=>{
    const row=document.createElement('div')
    const dest=title(p,to)
    row.innerHTML=`<span>${title(p,from)} → ${dest}</span><button aria-label="Disconnect ${dest}">Disconnect</button>`
    row.lastChild.onclick=()=>cut(to)
    if(!from.startsWith('clock.')){
      const control=document.createElement('input')
      Object.assign(control,{type:'number',min:-2,max:2,step:0.1,value})
      control.setAttribute('aria-label','Gain to '+dest)
      control.onchange=()=>gain(to,control.valueAsNumber)
      row.firstChild.after(control)
    }
    return row
  }))
  layout(p)
}

// Keep the compact word and the individual touch controls in sync.
function cells(card,heading){
  const values=card.querySelector('[data-field$=".values"]')
  const row=document.createElement('div')
  row.className='cells'
  values.parentNode.after(row)
  function fill(){
    row.replaceChildren(...[...values.value].map((v,i)=>{
      const cell=document.createElement('select')
      cell.setAttribute('aria-label',heading+' cell '+(i+1))
      for(const k of '0123456789abc') cell.add(new Option(k,k))
      cell.value=v
      cell.onchange=()=>{
        values.value=values.value.slice(0,i)+cell.value+values.value.slice(i+1)
        values.onchange()
      }
      return cell
    }))
  }
  values.addEventListener('input',fill)
  fill()
}
