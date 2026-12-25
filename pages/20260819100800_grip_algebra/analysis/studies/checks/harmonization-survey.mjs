import {cascades} from './harmonization-cascade.mjs'
import assert from 'node:assert/strict'
import {arcs, counts, windows, radius, gapRadius, recoveredRadius, paired} from './harmonization.mjs'

const range = n => Array.from({length:n}, (_,i) => i)
const binary = n => range(2**n).map(x => x.toString(2).padStart(n,'0'))

function* tuples(items, n, sorted=false, start=0) {
  if (!n) { yield []; return }
  for (let i=start; i<items.length; i++)
    for (const tail of tuples(items,n-1,sorted,sorted ? i : 0)) yield [items[i], ...tail]
}

// Direct rotations of complete tracks, with all phases in [0,d] ticks.
// A common rotation preserves the test. This oracle uses no fixed-label counts.
function byRotation(rows,k) {
  const T = rows[0].length
  for (let d=0; d<T; d++) {
    for (const moves of tuples(range(d+1),rows.length)) {
      if (!moves.includes(0) || !moves.includes(d)) continue
      const shifted = rows.map((s,i) => (s+s).slice(moves[i], moves[i]+T))
      if (counts(shifted).some(q => q<k || q>rows.length-k)) return d ? (d-1)/2 : null
    }
  }
  return Infinity
}

function rotationChecks(n,T,k) {
  let total=0, outside=0, zero=0, positive=0, unlimited=0
  for (const rows of tuples(binary(T),n)) {
    const r = byRotation(rows,k)
    assert.equal(radius(rows,k),r)
    total++
    if (r===null) outside++
    else if (!r) zero++
    else if (r===Infinity) unlimited++
    else positive++
  }
  return {n,T,k,total,outside,zero,positive,unlimited}
}

// Walk the central two ranks, including waits, repeated labels and the seam.
function recover(n,T) {
  const k = (n-1)/2
  const states = binary(n).filter(s => [k,k+1].includes([...s].filter(x => x==='1').length))
  const next = new Map(states.map(s => [s,states.filter(t =>
    range(n).filter(i => s[i]!==t[i]).length<=1)]))
  let total=0, finite=0
  function visit(path) {
    const options = next.get(path.at(-1))
    if (path.length<T) {
      for (const s of options) visit([...path,s])
    } else if (options.includes(path[0])) {
      const rows = range(n).map(i => path.map(s => s[i]).join(''))
      const r = radius(rows,k)
      assert.equal(recoveredRadius(rows),r)
      if (r!==Infinity) finite++
      total++
    }
  }
  for (const s of states) visit([s])
  return {n,T,total,finite}
}

function arcsSurvey(T) {
  let total=0
  for (let n=2; n<=6; n++) for (const starts of tuples(range(T),n,true))
    for (let d=1; d<T; d++) for (let k=1; 2*k<=n; k++) {
      const r = radius(arcs(T,starts,d),k)
      assert.equal(gapRadius(T,starts,d,k),r)
      if (r!==null) assert.ok(2*n*r<=n*Math.min(d,T-d)-k*T)
      total++
    }
  return {T,total}
}

function cube(n) {
  const results=[]
  for (let k=1; 2*k<=n; k++) {
    const states = binary(n)
    const depth = s => {
      const q = [...s].filter(bit => bit==='1').length
      return Math.min(q,n-q)
    }
    const inside = s => depth(s)>=k
    const flip = (s,i) => s.slice(0,i)+(s[i]==='0'?'1':'0')+s.slice(i+1)
    // Breadth first from every forbidden state, ignoring the proposed buffer.
    const queue = states.filter(s => !inside(s))
    const distance = new Map(queue.map(s => [s,0]))
    let tests=0
    for (const s of queue) {
      for (let i=0; i<n; i++) {
        const next = flip(s,i)
        assert.equal(windows([...s],i,k)[0], inside(s) && inside(next))
        if (!distance.has(next)) {
          distance.set(next,distance.get(s)+1)
          queue.push(next)
        }
        tests++
      }
      if (inside(s)) assert.equal(distance.get(s)-1,depth(s)-k)
    }
    const width=n-2*k
    let orders=0
    function visit(s,bits) {
      assert.ok(inside(s))
      if (!bits.length) orders++
      for (const i of bits) visit(flip(s,i),bits.filter(x => x!==i))
    }
    visit('0'.repeat(n-k)+'1'.repeat(k),range(width))
    assert.equal(orders,range(width).reduce((p,i) => p*(i+1),1))
    results.push({k,tests,width,orders})
  }
  return results
}

const phases = range(7).map(halfTicks => {
  const rows = arcs(12,[halfTicks,4,8],6)
  const q = counts(rows)
  const pure = Math.min(1,Math.max(0,halfTicks/2-1))
  assert.equal(q.filter(x => x===0).length,2*pure)
  assert.equal(q.filter(x => x===3).length,2*pure)
  return {delay:halfTicks/2, counts:q.join(''), free:pure, held:pure, mixed:6-2*pure}
})
const matched = paired.map(rows => {
  const r = byRotation(rows,1)
  assert.equal(radius(rows),r)
  return {rows, counts:counts(rows).join(''), radius:r}
})
const report = {
  phases, matched, cascades:cascades(),
  rotations:[rotationChecks(3,4,1),rotationChecks(4,3,1),rotationChecks(4,3,2)],
  central:[recover(3,8),recover(5,6)],
  equalArcs:arcsSurvey(8),
  cube:range(9).map(i => ({n:i+2, bands:cube(i+2)}))
}
console.log(JSON.stringify(report,null,2))
