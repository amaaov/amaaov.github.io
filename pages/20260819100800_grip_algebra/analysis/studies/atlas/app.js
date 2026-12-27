'use strict'
const $ = id=>document.getElementById(id)
function el(tag,text,style) {
  const x=document.createElement(tag)
  if (text) x.textContent=text
  if (style) x.className=style
  return x
}
function link(text,url) {
  const a=el('a',text)
  a.href=url
  return a
}
function action(text,fn) {
  const button=el('button',text)
  button.onclick=fn
  return button
}
function init(data) {
  const {nodes,signals,adj,path,search,match}=window.network(data)
  let current, filter='all', page=0, start=null, route=null, category=''
  const display=id=>id.startsWith('file:') ? nodes[id][0] : id
  const types=[...new Set(Object.values(nodes).map(n=>n[0]))].sort()
  for (const t of types) $('type').add(new Option(t,t))
  $('totals').textContent=adj.size+' records · '+data.edges.length+' relations'
  function select(id) {
    if (start) {
      route={from:start,to:id,steps:path(start,id)}
      start=null
    }
    const hash='#'+encodeURIComponent(id)
    if (location.hash!==hash) location.hash=hash
    else show()
  }
  function card(id) {
    const b=action('',()=>select(id))
    b.title=id+' · '+nodes[id][1]
    b.append(el('b',display(id)),el('span',nodes[id][1]))
    if (id===current) b.setAttribute('aria-current','true')
    return b
  }
  function results() {
    const matches=search($('query').value,$('type').value,filter,$('strict').checked)
    $('count').textContent=matches.length+' records'
    $('method').textContent={
      all:'Browse records or select an observation to compare counts.',
      repeat:'Extra ID mentions within the same study, ranked by excess. Repetition can reflect exposition.',
      faint:'ID in one study and absent from other question scopes. Check the topic and publication date.'
    }[filter]
    if ($('strict').checked && filter!=='all')
      $('method').textContent=filter==='repeat'?'More repeat mentions than distinct studies.':'One ID mention and no later question uses.'
    for (const b of document.querySelectorAll('[data-filter]'))
      b.setAttribute('aria-pressed',String(filter===b.dataset.filter))
    $('list').replaceChildren(...matches.map(id=>{
      const b=card(id)
      if (filter!=='all') {
        const [m,d,u]=signals[id]
        b.lastChild.append(el('small','Mentions '+m+' · Studies '+d+' · Uses '+u))
      }
      return b
    }))
    if (!matches.length) $('list').append(action('Clear search and filters',()=>reset('all')))
    $('list').scrollTop=0
  }
  function reset(mode) {
    filter=mode
    $('type').value=mode==='all'?'':'Question'
    $('query').value=''
    results()
  }
  $('query').oninput=results
  $('type').onchange=()=>{filter='all';results()}
  for (const b of document.querySelectorAll('[data-filter]')) b.onclick=()=>reset(b.dataset.filter)
  $('overview').onclick=()=>{
    $('field').hidden=!$('field').hidden
    $('overview').setAttribute('aria-expanded',String(!$('field').hidden))
  }
  $('strict').onchange=()=>{results();paintSignals({signals,match,select,nodes})}
  paintSignals({signals,match,select,nodes})
  $('weight').onclick=()=>select('obs:weight')
  $('clock').onclick=()=>select('obs:clock')
  $('trace').onclick=()=>{
    if (start||route) { start=route=null; drawPath(); return }
    start=current
    reset('all')
    drawPath()
    $('query').focus()
  }
  function drawPath() {
    $('trace').textContent=start?'Cancel path':route?'Clear path':'Find a path'
    const box=$('route')
    box.replaceChildren()
    if (start) box.textContent='From '+start+' · Search and choose a destination.'
    if (!route) return
    const {from,steps}=route
    if (!steps) {box.textContent='No path between these records.';return}
    box.append(el('p',steps.length+' steps · Shortest connection in either direction. Arrows retain their recorded direction.'))
    box.append(action(from,()=>select(from)))
    for (const e of steps) {
      box.append(el('span',e.out?' — '+e.kind+' → ':' ← '+e.kind+' — '),action(e.id,()=>select(e.id)))
    }
  }

  function show() {
    let id
    try { id=decodeURIComponent(location.hash.slice(1)) } catch { id=location.hash }
    if (id && !adj.has(id)) {
      $('error').hidden=false
      $('error').replaceChildren('Unknown record. ',link('Open Q80','#Q80'))
      document.querySelector('main').hidden=true
      return
    }
    $('error').hidden=true
    document.querySelector('main').hidden=false
    current=id||'Q80'
    const [kind,title,body,origin,url]=nodes[current]
    document.title=current+' · '+title+' · Research atlas'
    $('label').textContent=current+'   /   '+kind
    $('heading').textContent=title
    $('read').replaceChildren(el('h3',kind==='Counterexample'?'Rejected assertion · witness':'Record'),
      ...body.split('\n').map(s=>el('p',s)),link('Open source ↗',url), ' · ',link('Register ↗','../'+origin),el('br'))
    if (kind==='Literature') {
      $('read').append(el('p','This record lists publication details. See the source for access and reuse terms.'))
    }
    const demos='../../../../../demo/'
    if (current==='Q80'||current==='Q87') {
      $('read').append(link('Try the catch choices',demos+'holding_topology_animator/index.html#rescue'),el('br'))
    }
    if (current==='Q89'||current==='Q91') {
      $('read').append(link('Try the recovery clock',demos+'holding_calculator/index.html#restart'),el('br'))
    }
    $('signals').replaceChildren()
    if (signals[current]) {
      const [m,d,u]=signals[current]
      $('signals').textContent='ID mentions · '+m+'   /   Studies · '+d+'   /   Later questions · '+u
      const row=adj.get(current).find(e=>e.kind==='check scope')
      $('read').append(link('Check scope ↗',nodes[row.id][4]))
    }
    const next=adj.get(current).find(e=>e.out && e.kind==='next test')
    if (next) $('read').append(el('h3','Next test'),el('p',nodes[next.id][2]),card(next.id))
    const types=[...new Set(adj.get(current).map(e=>e.kind))]
    $('relation').replaceChildren(new Option('All relations',''),...types.map(t=>new Option(t,t)))
    category=''
    page=0
    drawPath()
    for (const b of $('list').children) b.setAttribute('aria-current',String(b.title.startsWith(current+' · ')))
    renderMap({current,nodes,adj,card,category,page})
    if (id) {
      $('heading').focus({preventScroll:true})
      document.querySelector('article').scrollIntoView({block:'start'})
    }
  }
  const draw=()=>renderMap({current,nodes,adj,card,category,page})
  $('relation').onchange=()=>{category=$('relation').value;page=0;draw()}
  $('next').onclick=()=>{page++;draw()}
  $('prev').onclick=()=>{page--;draw()}
  window.addEventListener('hashchange',show)
  window.addEventListener('resize',()=>{if(current) draw()})
  results()
  show()
}
try { init(window.holdingAtlas) }
catch (error) {
  $('error').hidden=false
  $('error').textContent='The atlas could not load. Check records.js and the local scripts, then reload.'
  throw error
}
