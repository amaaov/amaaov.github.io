import assert from 'node:assert/strict'
import {range} from '../states.mjs'
import {network} from '../passing.mjs'
import {compile} from '../../gravilator/compiler.mjs'
import {puzzleScore} from '../../gravilator/puzzle.mjs'

function permutations(a){
  if(!a.length)return [[]]
  return a.flatMap(i=>permutations(a.filter(j=>j!==i)).map(p=>[i,...p]))
}

function singleCycle(p){
  let j=0
  for(let i=1;i<p.length;i++){
    j=p[j]
    if(j===0)return false
  }
  return true
}

function counts(rounds){
  const n=rounds[0].length
  const grid=range(n).map(()=>Array(n).fill(0))
  for(const p of rounds)for(let i=0;i<n;i++)grid[i][p[i]]++
  return grid
}

// At 12 beats each ball has made four flights. Follow one launch
// class in order 0,3,2,1. The other classes start at cyclic shifts.
function period([a,b,c,d]){
  const players=range(a.length)
  const next=players.map(j=>b[c[d[a[j]]]])
  let current=next
  for(let order=1;order<=4;order++){
    if(current.every((v,i)=>v===i))return order*12
    current=current.map(i=>next[i])
  }
  assert.fail('Unexpected permutation order for at most four players')
}

export function passing(n){
  const players=range(n),perms=permutations(players),boards=new Map()
  // The generator plants an identity and an n-cycle. Their positions
  // disappear from the puzzle, so enumerate all solutions independently.
  for(const cycle of perms.filter(singleCycle))for(const x of perms)for(const y of perms){
    const grid=counts([players,cycle,x,y])
    boards.set(String(grid),{grid,solutions:0,examples:new Map()})
  }
  for(const a of perms)for(const b of perms)for(const c of perms)for(const d of perms){
    const rounds=[a,b,c,d]
    const board=boards.get(String(counts(rounds)))
    if(!board)continue
    board.solutions++
    const beats=period(rounds)
    if(!board.examples.has(beats))board.examples.set(beats,rounds)
  }
  const all=[...boards.values()]
  const solutions=all.map(b=>b.solutions)
  assert.ok(Math.min(...solutions)>0)
  const mixed=all.filter(b=>b.examples.size>1)
  const profile={}
  for(const {examples} of all){
    const key=[...examples.keys()].sort().join('/')
    profile[key]=(profile[key]??0)+1
  }
  const out={players:n,boards:all.length,solutions:[Math.min(...solutions),Math.max(...solutions)],
    multiplePeriods:mixed.length,periodSets:profile}
  const {grid,examples}=mixed[0]??all[0]
  out.totals=grid
  out.replays={}
  for(const [beats,rounds] of examples){
    const level={n,totals:grid},moves=[]
    for(const j of rounds.flat()){
      assert.ok(network(level,moves).actions.includes(j+1))
      moves.push(j+1)
    }
    const {won,score}=network(level,moves)
    assert.ok(won)
    assert.equal(compile(puzzleScore(score)).period,36*beats)
    out.replays[beats]=score
  }
  return out
}
