import {scan} from './observer-timing.mjs'
import assert from 'node:assert/strict'
import {occupancyProfile} from '../../../../../demo/holding_calculator/occupancy.mjs'
import {generate} from '../../../../../demo/siteswap_games/levels.mjs'

const indices=Array.from({length:9},(_,i)=>i)
const distinct=a=>new Set(a).size===9
function allRows(){
  const rows=[]
  function append(a){
    if(a.length===9){rows.push(a);return}
    for(const v of indices){
      if(a.includes(v)||a.some((u,j)=>(u+j)%9===(v+a.length)%9))continue
      append([...a,v])
    }
  }
  append([])
  return rows
}

function classify(words,observe){
  const groups=Object.values(Object.groupBy(words,observe))
  const histogram={}
  for(const g of groups)histogram[g.length]=(histogram[g.length]??0)+1
  return histogram
}
function describe(words){
  const grips=w=>w.replace(/[^2]/g,'.')
  const parity=w=>[...w].map(c=>c%2).join('')
  return {total:words.length,grip:classify(words,grips),parity:classify(words,parity),
    gripAndParity:classify(words,w=>grips(w)+parity(w))}
}

// Try a single cell's crossing direction at a time after seeing all held twos.
function depth(words){
  if(words.length===1)return 0
  let best=Infinity
  const partitions=new Set()
  for(let j=0;j<81;j++){
    const bits=words.map(w=>w[j]%2)
    if(!bits.includes(1)||!bits.includes(0)||partitions.has(bits.join('')))continue
    partitions.add(bits.join(''))
    best=Math.min(best,1+Math.max(...[0,1].map(x=>depth(words.filter((_,i)=>bits[i]===x)))))
  }
  return best
}

export function gridSurvey(){
  const rows=allRows()
  const triples=r=>[0,3,6].map(i=>new Set(r.slice(i,i+3).map(v=>v%3)).size)
  const byTwo=new Map()
  for(const row of rows){
    const w=row.map(v=>v+1)
    assert.deepEqual(scan(w,10,1,9).decoded,w)
    // Independently check the two-position proxy against actual timed
    // occupancies. A ratio of 1/4 is a half-beat advance in this model.
    const trace=JSON.stringify(occupancyProfile(w.join(''),true).measure(.25).segments)
    const at=w.indexOf(2)
    if(byTwo.has(at))assert.equal(trace,byTwo.get(at))
    byTwo.set(at,trace)
  }
  assert.equal(new Set(byTwo.values()).size,9)
  const bands=rows.filter(r=>triples(r).every(n=>n===1))
  const stacks=rows.filter(r=>triples(r).every(n=>n===3))
  const grids=new Set()
  for(const a of bands)for(const b of stacks)for(const [x,y] of [[a,b],[b,a]]){
    const board=x.map(i=>y.map(j=>1+(i+j)%9))
    for(const i of indices){
      for(const line of [board[i],board.map(r=>r[i])]){
        assert(distinct(line))
        assert(distinct(line.map((v,k)=>(v+k)%9)))
      }
      const top=3*Math.floor(i/3),left=i%3*3
      assert(distinct(board.slice(top,top+3).flatMap(r=>r.slice(left,left+3))))
    }
    grids.add(board.flat().join(''))
  }
  for(let seed=0;seed<100;seed++)assert(grids.has(generate('sudoku',seed).cells.join('')))
  const groups=Object.values(Object.groupBy([...grids],w=>w.replace(/[^2]/g,'.')))
  const queries={}
  for(const g of groups){
    const d=depth(g)
    assert(Number.isFinite(d))
    queries[d]=(queries[d]??0)+1
  }
  return {rows:describe(rows.map(r=>r.map(v=>v+1).join(''))),bands:bands.length,stacks:stacks.length,
    boards:describe([...grids]),queries}
}
