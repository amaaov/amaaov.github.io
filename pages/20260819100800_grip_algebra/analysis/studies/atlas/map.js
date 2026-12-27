'use strict'
function renderMap({current,nodes,adj,card,category,page}) {
  const edges=adj.get(current).filter(e=>!category||category===e.kind)
  const map=$('map')
  const compact=map.clientWidth<630
  const side=out=>edges.filter(e=>e.out===out)
  const size=5
  const pages=Math.max(1,...[true,false].map(out=>Math.ceil(side(out).length/size)))
  $('prev').disabled=page===0
  $('next').disabled=page>=pages-1
  $('page').textContent=(page+1)+' / '+pages
  const left=side(false).slice(page*size,(page+1)*size)
  const right=side(true).slice(page*size,(page+1)*size)
  const center=el('div','','center')
  const name=current.startsWith('file:')?nodes[current][1]:current
  center.append(el('strong',name),el('span',edges.length+' relations'))
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  map.replaceChildren(svg,center)
  const related=$('related')
  related.replaceChildren(el('h3','Connections on this page'))
  function place(x,left,top) {
    x.style.left=left+'px'
    x.style.top=top+'px'
  }
  const w=map.clientWidth
  const height=compact ? 112+(left.length+right.length)*65 : Math.max(left.length,right.length,3)*68+35
  map.style.height=height+'px'
  const cy=compact?left.length*65+56:height/2
  place(center,w/2,cy)
  function branch(e,i,array) {
    const button=card(e.id)
    button.className='branch'
    const tag=e.kind+(e.n>1?' ×'+e.n:'')
    button.prepend(el('small',(e.out?'→ ':'← ')+tag))
    button.setAttribute('aria-label',(e.out?'Outgoing ':'Incoming ')+tag+' · '+button.title)
    map.append(button)
    const bw=compact?w-58:Math.min(w*.35,300)
    button.style.width=bw+'px'
    const x=compact ? w-12-bw/2 : e.out?w-bw/2-14:bw/2+14
    const y=compact ? (e.out?cy+88+i*65:33+i*65) : cy+(i-(array.length-1)/2)*68
    place(button,x,y)
    const end=compact?x-bw/2:x+(e.out?-1:1)*bw/2
    const mid=compact?16:(w/2+end)/2
    const curve=document.createElementNS(svg.namespaceURI,'path')
    curve.setAttribute('d','M'+w/2+' '+cy+' C'+mid+' '+cy+' '+mid+' '+y+' '+end+' '+y)
    curve.setAttribute('stroke',e.out?'#23786a':'#b46339')
    if (e.origin==='atlas/README.md') curve.setAttribute('stroke-dasharray','4 4')
    svg.append(curve)
    const row=el('div','','row')
    row.append(card(e.id),link((e.out?'→ ':'← ')+tag+' · '+e.origin,'../'+e.origin))
    related.append(row)
  }
  left.forEach(branch)
  right.forEach(branch)
}

function paintSignals({signals,match,select,nodes}) {
  const strict=$('strict').checked
  const keys=Object.keys(signals)
  let repeated=0, faint=0, both=0
  $('tiles').replaceChildren(...keys.map(id=>{
    const [m,d,u]=signals[id]
    const red=match(id,'repeat',strict), ring=match(id,'faint',strict)
    repeated+=Number(red)
    faint+=Number(ring)
    both+=Number(red&&ring)
    const b=action(id,()=>select(id))
    b.classList.toggle('repeat',red)
    b.classList.toggle('faint',ring)
    b.title=nodes[id][1]+' · Mentions '+m+' / studies '+d+' / later questions '+u
    b.setAttribute('aria-label',id+' '+b.title+(red?' · repeated':'')+(ring?' · faint':''))
    b.onfocus=b.onmouseenter=()=>{$('preview').textContent=id+' · '+b.title}
    return b
  }))
  $('threshold').textContent=(strict
    ? 'Orange when repeats outnumber studies. Rings require exactly one mention.'
    : 'Orange for any repetition. Rings allow several mentions in the same study.')+
    ' Repeated '+repeated+' / faint '+faint+' / both '+both+'.'
  $('preview').textContent='Focus a question to inspect counts. Select it to open the record.'
}
