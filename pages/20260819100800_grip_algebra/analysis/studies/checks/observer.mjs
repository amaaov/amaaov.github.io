import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {gridSurvey} from './observer-grids.mjs'
import {tagTrials} from './observer-timing.mjs'

const range=n=>Array.from({length:n},(_,i)=>i)
function choose(n,k){
  let count=1
  for(let i=1;i<=k;i++) count=count*(n+1-i)/i
  return count
}

// A cut just before beat zero. Bit zero denotes a booking due now.
// Only the preceding H beats can have outstanding bookings.
function cut(word,H){
  let bits=0
  for(let i=-H;i<0;i++){
    const slot=i+Number(word[(i%word.length+word.length)%word.length])
    if(slot>=0){
      assert.equal(bits&(1<<slot),0)
      bits|=1<<slot
    }
  }
  return bits
}
function move(bits,h,m,rest=false){
  if(!(bits&1)||bits&(1<<h))return null
  const next=(bits|(1<<h))>>1
  // With a minimum flight m the next m positions cannot be filled later.
  const required=(1<<m)-1
  return rest||(next&required)===required?next:null
}
export function legal(word,throws,m,H,rest=false){
  let state=cut(word,H)
  for(const h of throws){
    if(h<m||h>H)return false
    state=move(state,h,m,rest)
    if(state===null)return false
  }
  return true
}

export function classes(m,b,H){
  const D=H-m,k=b-m
  const states=[]
  for(let mask=0;mask<2**D;mask++){
    if(range(D).filter(i=>mask&(1<<i)).length!==k)continue
    const state=(mask<<m)+(1<<m)-1
    const w=range(D).map(i=>mask&(1<<i)?H:m)
    assert.equal(cut(D?w:[m],H),state)
    assert.equal(w.reduce((s,v)=>s+v,0),D*b)
    assert.equal(w.reduce((s,v)=>move(s,v,m),state),state)
    states.push(state)
  }
  assert.equal(states.length,choose(D,k))
  // Minimize by finite legal continuations using the original heights.
  const edges=states.map(s=>range(D+1).map(j=>move(s,m+j,m)))
  let block=new Map(states.map(s=>[s,0]))
  const counts=[1]
  while(counts.at(-1)<states.length){
    const labels=new Map()
    const signature=row=>row.map(t=>{
      if(t===null)return '-'
      assert(block.has(t))
      return block.get(t)
    }).join(',')
    block=new Map(states.map((s,i)=>{
      const key=signature(edges[i])
      if(!labels.has(key))labels.set(key,labels.size)
      return [s,labels.get(key)]
    }))
    const r=counts.length
    assert.equal(labels.size,states.length-choose(D-r,k)+1)
    // Only the states with the entire r-slot tail prefix empty can tie.
    const empty=states.filter(s=>((s>>m)&((1<<r)-1))===0)
    assert.equal(new Set(empty.map(s=>block.get(s))).size,1)
    counts.push(labels.size)
  }
  assert.equal(counts.length-1,k===0?0:H-b)
  return counts
}

function survey(){
  let triples=0,states=0
  for(let H=1;H<=10;H++)for(let m=1;m<=H;m++)for(let b=m;b<=H;b++){
    states+=classes(m,b,H).at(-1)
    triples++
  }
  return {triples,states,example:classes(3,5,7),larger:classes(3,7,11)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify({queues:survey(),timing:tagTrials(),grids:gridSurvey()},null,2))
