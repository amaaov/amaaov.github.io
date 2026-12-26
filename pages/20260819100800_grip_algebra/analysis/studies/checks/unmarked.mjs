// The release phase is unknown. A sample is a consecutive run of ticks.
import {pathToFileURL} from 'node:url'
import {catalogue} from './retention_probes.mjs'

function rotations(word) {
  const doubled = word+word
  return Array.from({length:word.length}, (_,i)=>doubled.slice(i,i+word.length))
}

export function windowLength(rows) {
  const n = rows[0]?.length
  if (!n || rows.some(r=>r.length!==n)) throw new RangeError('expected one positive period')
  if (rows.length === 1) return {classes:1,singles:1,ticks:0}
  // Encode each distinct whole-tick observation as a single code unit.
  const alphabet = new Map()
  const encode = x => {
    if (!alphabet.has(x)) alphabet.set(x,alphabet.size)
    if (alphabet.size > 65536) throw new RangeError('too many tick values')
    return String.fromCharCode(alphabet.get(x))
  }
  const owner = new Map(), sizes = []
  for (const row of rows) {
    const word = Array.from(row,encode).join('')
    if (!owner.has(word)) {
      for (const r of rotations(word)) owner.set(r,sizes.length)
      sizes.push(0)
    }
    sizes[owner.get(word)]++
  }
  let ticks = 0
  const sorted = [...owner.keys()].sort()
  for (let j=1; j<sorted.length; j++) {
    const a=sorted[j-1], b=sorted[j]
    if (owner.get(a) === owner.get(b)) continue
    let i=0
    while (i<n && a[i]===b[i]) i++
    ticks = Math.max(ticks,i+1)
  }
  return {classes:sizes.length, singles:sizes.filter(x=>x===1).length, ticks}
}

// With a marked clock, each distinct pair gives a lower bound at each start.
// Sweep two copies backwards to find the next mismatch, including wraparound.
export function bestBlock(rows) {
  const traces = [...new Map(rows.map(r=>[JSON.stringify(r),r])).values()]
  const n=traces[0]?.length
  if (!n || traces.some(r=>r.length!==n)) throw new RangeError('expected one positive period')
  const need=Array(n).fill(0)
  for(const [i,a] of traces.entries()) for(const b of traces.slice(0,i)) {
    let run=0
    for(let t=2*n-1; t>=0; t--) {
      run = a[t%n]===b[t%n] ? run+1 : 0
      if(t<n) need[t]=Math.max(need[t],run+1)
    }
  }
  const ticks=Math.min(...need)
  return {classes:traces.length, start:need.indexOf(ticks), ticks}
}

function census() {
  const {groups,ticks} = catalogue()
  const layers = {}
  for(const name of ['sign','count','held','holder']) {
    let classes=0, singles=0, needWindow=0, fullPeriod=0, longest={ticks:0}
    let sixProps
    for (const [key,group] of groups) {
      const rows=group.map(record=>record[name])
      const stats=windowLength(rows)
      classes+=stats.classes
      singles+=stats.singles
      if (stats.ticks) needWindow++
      if (stats.ticks===rows[0].length) fullPeriod++
      if (stats.ticks>longest.ticks) longest={key, ...stats}
      if (key==='600/6') sixProps={...stats, markedBlock:bestBlock(rows)}
    }
    layers[name]={classes,singles,needWindow,fullPeriod,longest,sixProps}
  }
  return {ticks,groups:groups.size,layers}
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(census(),null,2))
