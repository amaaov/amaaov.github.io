import {flightCuts} from './flight-cuts.mjs'
import assert from 'node:assert/strict'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {observe,pose} from '../../../../../demo/gravilator/model.mjs'
import {occupancyState} from '../../../holding.js'
import {witness} from './assembly-scores.mjs'

function measure(code){
  const s=compile(code),obs=observe(s),n=s.props.length
  const singles=Array(n).fill(0),pairs=Array(n*(n-1)/2).fill(0),slots=[]
  for(let t=0;t<s.period;t++){
    const row=s.props.map(p=>Number(pose(s,p,t).held!==null))
    if(t%100===0) slots.push(row.join(''))
    assert.equal(row.join(''),slots.at(-1))
    assert.equal(occupancyState(row),obs.signs[t])
    let k=0
    for(let i=0;i<n;i++){
      singles[i]+=row[i]
      for(let j=i+1;j<n;j++) pairs[k++]+=row[i]*row[j]
    }
  }
  return {slots,singles,pairs,counts:obs.counts,histogram:obs.heldTicks}
}

function compare(mode){
  const [a,b]=[false,true].map(f=>measure(witness(f,mode)))
  assert.deepEqual(a.singles,b.singles)
  assert.deepEqual(a.pairs,b.pairs)
  assert.deepEqual([a.counts.ακ,b.counts.ακ],mode==='fixed'?[400,300]:[300,300])
  return {even:a,odd:b}
}

const library={scores:0,ticks:0,rootFlights:0,immediateRethrows:0,rootReleases:0,
  signWords:0,withAssemblies:[],withSimultaneousRethrows:[]}
const words=new Set()
for(const [name,code] of Object.entries(examples)){
  const s=compile(code),trace=observe(s),roots=s.props.filter(p=>!p.parent)
  const ticks=Array(s.props.length+1).fill(0)
  const rootTicks=Array(roots.length+1).fill(0)
  let rethrows=0,releases=0,flights=0
  // Independently mark free intervals, including across the cyclic seam.
  const bits=new Map()
  for(const p of roots){
    const row=new Uint8Array(s.period).fill(1)
    bits.set(p,row)
    const landings=new Set(p.flights.map(f=>(f.at+f.duration)%s.period))
    for(const f of p.flights){
      flights++
      if(landings.has(f.at)) rethrows++
      for(let j=0;j<f.duration;j++) row[(f.at+j)%s.period]=0
    }
    for(let t=0;t<s.period;t++) if(row.at(t-1)&&!row[t]) releases++
  }
  assert.equal(flights,releases+rethrows)
  for(const p of s.props) if(p.parent) bits.set(p,bits.get(p.parent))
  for(let t=0;t<s.period;t++){
    const row=roots.map(p=>bits.get(p)[t])
    rootTicks[row.reduce((a,b)=>a+b,0)]++
    assert.equal(occupancyState(row),trace.signs[t])
    let held=0
    for(const p of s.props){
      const bit=bits.get(p)[t]
      assert.equal(Number(pose(s,p,t).held!==null),bit)
      held+=bit
    }
    ticks[held]++
  }
  assert.deepEqual(ticks,trace.heldTicks)
  if(roots.length!==s.props.length) library.withAssemblies.push({name,rootTicks,partTicks:ticks})
  if(rethrows) library.withSimultaneousRethrows.push({name,rethrows})
  words.add(trace.signs.join(','))
  library.scores++
  library.ticks+=s.period
  library.rootFlights+=flights
  library.rootReleases+=releases
  library.immediateRethrows+=rethrows
}
library.signWords=words.size

const roots=compare('roots'),copy=compare('copy'),fixed=compare('fixed')
for(const key of ['even','odd']) assert.deepEqual(roots[key].counts,copy[key].counts)
const cuts=Array.from({length:8},(_,i)=>flightCuts(i+1))
const cutSchedules=cuts.reduce((total,row)=>total+row.schedules,0)
const gate=examples['Turning gate']
const turn=[250,180].map(speed=>compile(gate.replace('[0,250,0]',`[0,${speed},0]`)))
const flags=s=>Array.from({length:s.period},(_,t)=>s.props.map(p=>pose(s,p,t).held))
assert.deepEqual(flags(turn[0]),flags(turn[1]))
assert.ok(turn[0].impacts.length>0&&turn[1].impacts.length===0)
const gateImpacts=turn.map(s=>({spin:s.props[0].options.spin[1],impacts:s.impacts,counts:observe(s).counts}))
console.log(JSON.stringify({library,roots,copy,fixed,cuts,cutSchedules,gateImpacts},null,2))
