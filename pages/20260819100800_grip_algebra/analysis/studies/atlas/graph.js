'use strict'
function network({version,nodes,edges,signals}) {
  if (version!==1) throw Error('Unsupported atlas')
  const ids = Object.keys(nodes)
  const adj = new Map(ids.map(id=>[id,[]]))
  for (const [a,b,kind,origin,n] of edges) {
    adj.get(a).push({id:b,kind,origin,n,out:true})
    adj.get(b).push({id:a,kind,origin,n,out:false})
  }
  const rank = ['next test','inspect contrast','context for','formal statement','cites']
  const order = e => rank.includes(e.kind) ? rank.indexOf(e.kind) : rank.length
  for (const items of adj.values()) items.sort((a,b)=>order(a)-order(b)||a.id.localeCompare(b.id))

  function path(a,b) {
    // All relations can be traversed backwards. Keep the actual edge direction.
    const queue=[a], seen=new Map([[a,null]])
    for (const id of queue) {
      if (id===b) {
        const steps=[]
        for (let k=b; k!==a;) {
          const [prev,edge]=seen.get(k)
          steps.unshift(edge)
          k=prev
        }
        return steps
      }
      for (const e of adj.get(id)) {
        if (seen.has(e.id)) continue
        queue.push(e.id)
        seen.set(e.id,[id,e])
      }
    }
    return null
  }

  function match(id,filter,strict=false) {
    if (filter==='all') return true
    if (!signals[id]) return false
    const [mentions,docs,uses]=signals[id]
    return filter==='repeat' ? mentions>(strict?2:1)*docs : docs===1 && uses===0 && (!strict||mentions===1)
  }
  function search(query,type,filter,strict=false) {
    const term=query.trim().toLowerCase()
    const quality = id => id.toLowerCase()===term ? 0 :
      id.startsWith('Q') ? 1 : nodes[id][1].toLowerCase().includes(term) ? 2 : 3
    const repeat = id => signals[id][0]-signals[id][1]
    return ids.filter(id=>(!type||type===nodes[id][0]) && match(id,filter,strict) &&
      [id,...nodes[id]].join(' ').toLowerCase().includes(term))
      .sort((a,b)=>quality(a)-quality(b) ||
        (filter==='repeat' && repeat(b)-repeat(a)) || a.localeCompare(b))
  }
  return {nodes,signals,adj,path,match,search}
}
if (typeof window!=='undefined') window.network=network
