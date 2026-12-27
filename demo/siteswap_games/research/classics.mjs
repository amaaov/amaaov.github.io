import {advance,booking,paths,slots,range} from '../states.mjs'

// A vector carries one queue per possible origin. A failed origin stays null.
// Breadth first search keeps a shortest representative of each answer pattern.
function probesFor(initial){
  const todo=new Map([[String(initial),{states:initial,path:''}]]),probes={}
  for(const {states,path} of todo.values())for(const h of [3,4,5,6,7]){
    const next=states.map(s=>{
      const t=s===null?null:advance(s,h)
      return (t&7)===7?t:null
    })
    const answers=next.map(s=>Number(s!==null)).join('')
    if(!answers.includes('1'))continue
    if(answers.includes('0'))probes[answers]??=path+h
    if(!todo.has(String(next)))todo.set(String(next),{states:next,path:path+h})
  }
  return Object.fromEntries(Object.entries(probes).map(([answer,t])=>[t,answer]))
}

export function deduction(words){
  if(words.length>8)throw RangeError('The pair mask supports at most eight queues.')
  const states=words.map(booking),probes=probesFor(states)
  const rows=range(words.length)
  function optimize(cost){
    const memo=new Map()
    function tree(ids){
      if(ids.length===1)return {cost:0,word:words[ids[0]]}
      if(memo.has(String(ids)))return memo.get(String(ids))
      let best={cost:Infinity}
      for(const [test,answers] of Object.entries(probes)){
        const split=d=>ids.filter(i=>answers[i]===d)
        if(!split('1').length||!split('0').length)continue
        const yes=tree(split('1')),no=tree(split('0'))
        const total=cost(test)+Math.max(yes.cost,no.cost)
        if(total<best.cost)best={cost:total,test,yes,no}
      }
      memo.set(String(ids),best)
      return best
    }
    // A fixed panel must distinguish every unordered pair of origins.
    const pairs=rows.flatMap(i=>rows.slice(i+1).map(j=>[i,j]))
    const full=(1<<pairs.length)-1
    const panels=new Map([[0,{cost:0,tests:[]}]])
    for(const [t,bits] of Object.entries(probes)){
      const mask=pairs.reduce((m,[i,j],k)=>bits[i]===bits[j]?m:m|(1<<k),0)
      for(const [covered,p] of panels){
        const union=covered|mask,total=p.cost+cost(t)
        if(total<(panels.get(union)?.cost??Infinity))
          panels.set(union,{cost:total,tests:[...p.tests,t]})
      }
    }
    return {adaptive:tree(rows),fixed:panels.get(full)}
  }
  return {words,queues:states.map(s=>slots(s,7)),probes,questions:optimize(()=>1),digits:optimize(t=>t.length)}
}

export function returns(){
  const original=[],remix=[],columns=['012','021','102','120','201','210']
  for(const a of columns)for(const b of columns)for(const c of columns)for(const d of columns){
    const rounds=[a,b,c,d]
    const totals=range(3).map(i=>rounds.map(r=>r[i]).sort().join(''))
    const bag=rounds.slice().sort().join('.')
    const group=totals.join('.')==='0012.0112.0122'?original:bag==='012.021.102.120'?remix:null
    if(!group)continue
    // Follow all three launch classes over twelve beats, then repeat the map.
    const next=range(3).map(start=>range(3).map(player=>{
      for(let t=start;t<12;t+=3)player=Number(rounds[t%4][player])
      return player
    }).join(''))
    const order=next.every(row=>row==='012')?1:next.every(row=>[...row].every((v,i)=>+row[v]===i))?2:3
    group.push({code:rounds.join('.'),next,beats:12*order})
  }
  return {original,remix}
}

export function openings(){
  function winning(state,visited){
    const seen=visited.concat(state)
    return range(6).filter(h=>{
      const next=advance(state,h)
      return next!==null&&!seen.includes(next)&&winning(next,seen).length===0
    })
  }
  const states=[...paths(7,5).keys()]
  return Object.fromEntries(states.map(s=>[slots(s,5),winning(s,[])]))
}
