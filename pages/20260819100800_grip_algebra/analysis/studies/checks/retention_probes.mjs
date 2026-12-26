// Given the period and prop count, how many fixed camera ticks distinguish
// every pair that the entire recording distinguishes? Phase zero is marked.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {nearest, observe, pose} from '../../../../../demo/gravilator/model.mjs'

export function minimumTicks(rows) {
  const traces = [...new Map(rows.map(row => [JSON.stringify(row), row])).values()]
  if (traces.length < 2) return []
  const masks = Array(traces[0].length).fill(0n)
  let pairs = 0
  for (const [i, a] of traces.entries()) for (const b of traces.slice(0,i)) {
    assert.equal(a.length, b.length)
    const bit = 1n << BigInt(pairs++)
    for (let t=0; t<a.length; t++) if(a[t] !== b[t]) masks[t] |= bit
  }
  // One representative per partition. Branch on a pair still indistinguishable.
  const cuts = new Map()
  masks.forEach((mask,t) => {if (mask && !cuts.has(mask)) cuts.set(mask,t)})
  const masksByPair = Array.from({length:pairs},(_,i) => {
    const bit = 1n << BigInt(i)
    return {bit, options:[...cuts.keys()].filter(m=>m & bit)}
  }).sort((a,b)=>a.options.length-b.options.length)
  const cache = new Map([[0n, []]])
  function solve(left) {
    if (cache.has(left)) return cache.get(left)
    const {options} = masksByPair.find(({bit})=>left & bit)
    // For the current unresolved pairs a superset costs the same as a subset.
    const maximal = []
    for (const mask of options) {
      const rest = left & ~mask
      if (maximal.some(x => (x.rest & rest) === x.rest)) continue
      for(let j=maximal.length-1;j>=0;j--)
        if((maximal[j].rest & rest) === rest) maximal.splice(j,1)
      maximal.push({rest,t:cuts.get(mask)})
    }
    let best
    for (const {rest,t} of maximal) {
      const trial = [t, ...solve(rest)]
      if (!best || trial.length < best.length) best = trial
      if (best.length <= 2) break // a one-tick solution dominates all others
    }
    cache.set(left, best)
    return best
  }
  const ticks = solve((1n << BigInt(pairs))-1n).sort((a,b)=>a-b)
  const keys = new Set(traces.map(row => JSON.stringify(ticks.map(t => row[t]))))
  assert.equal(keys.size,traces.length)
  return ticks
}

export function records(scene) {
  const sign = observe(scene).signs
  const holder = [], held = [], count = []
  for (let t=0; t<scene.period; t++) {
    const hands = scene.props.map(p => pose(scene,p,t).held)
    assert.ok(!hands.includes(undefined))
    const bits = hands.map(h => Number(h !== null))
    holder.push(JSON.stringify(hands))
    held.push(bits.join(''))
    const q = bits.reduce((x,y)=>x+y,0)
    count.push(q)
    assert.equal(sign[t], !bits.length ? '∅' : !q ? 'α' : q === bits.length ? 'κ' : 'ακ')
  }
  return {sign,count,held,holder}
}

export function catalogue() {
  const groups = new Map()
  let ticks = 0
  for (const code of Object.values(examples)) {
    const scene = compile(code)
    const key = [scene.period,scene.props.length].join('/')
    if (!groups.has(key)) groups.set(key,[])
    groups.get(key).push(records(scene))
    ticks += scene.period
  }
  return {groups,ticks}
}

function census() {
  const {groups,ticks} = catalogue()
  const scenes = ['Cascade','Fixed hands'].map(key => compile(examples[key]))
  assert.deepEqual(records(scenes[0]),records(scenes[1]))
  const distance = scenes.map(scene => nearest(scene,70).distance)
  assert.ok(Math.abs(distance[0]-0.26)<1e-10 && distance[1]<1e-10)
  const layers = {}
  for(const name of ['sign','count','held','holder']) {
    let classes = 0, singles = 0, maximum = 0
    const hardest = {}, histogram = {}
    let sixProps
    for(const [key,group] of groups) {
      const rows = group.map(row => row[name])
      const sizes = new Map()
      for(const row of rows) {
        const label = JSON.stringify(row)
        sizes.set(label, 1 + (sizes.get(label) ?? 0))
      }
      classes += sizes.size
      singles += [...sizes.values()].filter(n => n===1).length
      const probes = minimumTicks(rows)
      if(key === "600/6") sixProps = {classes:sizes.size,probes}
      histogram[probes.length] = (histogram[probes.length] ?? 0)+1
      if(probes.length>maximum) {
        maximum = probes.length
        Object.assign(hardest,{key,examples:rows.length,classes:sizes.size,probes})
      }
    }
    layers[name] = {classes,singles,histogram,hardest,sixProps}
  }
  return {examples:Object.keys(examples).length,ticks,groups:groups.size,layers}
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(census(),null,2))
