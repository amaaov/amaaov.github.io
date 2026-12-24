import assert from 'node:assert/strict'
import {generate} from '../levels.mjs'
import {advance,paths,range,slots,swap} from '../states.mjs'
import {position} from '../play.mjs'
import {grids} from './grids.mjs'
import {questions} from './observations.mjs'
import {passing} from './passing.mjs'

// A BFS supplies distances. Count tied paths by walking the increasing
// distance edges. Track the first choice separately from later branches.
function routes(starts,width,step,keys){
  const tally={starts:starts.length,pairs:0,playable:0,tied:0,distinctFirst:0}
  for(const start of starts){
    const tree=paths(start,width,width)
    const ways=new Map([[start,1]]),first=new Map([[start,new Set()]])
    for(const [x,path] of tree){
      if(x!==start)tally.pairs++
      if(path.length>=2){
        tally.playable++
        if(ways.get(x)>1)tally.tied++
        if(first.get(x).size>1){
          tally.distinctFirst++
          const format=v=>typeof v==='string'?v:slots(v,width)
          tally.example??={start:format(start),target:format(x),moves:path.length,first:[...first.get(x)]}
        }
      }
      for(const k of keys(start)){
        const y=step(x,k)
        if(tree.get(y)?.length!==path.length+1)continue
        ways.set(y,(ways.get(y)??0)+ways.get(x))
        if(!first.has(y))first.set(y,new Set())
        for(const v of x===start?[k]:first.get(x))first.get(y).add(v)
      }
    }
  }
  return tally
}

function bridges(width){
  const states=range(1<<width).filter(i=>slots(i,width).split('1').length===4)
  const result=routes(states,width,advance,()=>range(width+1))
  assert.equal(result.pairs,states.length*(states.length-1))
  return result
}

function sample(offset){
  const seeds=range(500).map(i=>offset+i)
  const ladders=new Set(),orbits=new Set()
  const relay={2:0,3:0,4:0}
  let cuts=0,choice=0
  for(const seed of seeds){
    ladders.add(generate('ladder',seed).start)
    const l=generate('orbit',seed)
    orbits.add(l.word+'/'+l.target)
    const options=range(1<<l.word.length).map(mask=>range(l.word.length)
      .filter(i=>mask&(1<<i)&&l.word[i]!=='0').map(i=>i+1))
    const solutions=new Set(options.filter(a=>position(l,a).won).map(String))
    assert.ok(solutions.size)
    if(solutions.size>1)choice++
    if([...solutions].some(s=>s.length===1))cuts++
    for(const n of [2,3,4]){
      const r=generate('relay',seed,String(n)),moves=[]
      for(const legs of r.legs){
        const {at,tick,hint}=position(r,moves)
        let player=at
        for(let k=0;k<legs;k++)player=r.rounds[(tick+3*k)%4][player]
        assert.equal(hint,player+1)
        if(player===at)relay[n]++
        moves.push(hint)
      }
    }
  }
  return {...grids(seeds),orbit:{boards:orbits.size,oneTap:cuts,multipleSolutions:choice},
    relaySamePlayer:relay,ladder:routes([...ladders],5,swap,w=>range(w.length).slice(1))}
}

const data={batches:[sample(0),sample(10000)],bridges:[5,7].map(bridges),
  sixQueues:questions(),passing:[2,3,4].map(passing)}
console.log(JSON.stringify(data,null,2))
