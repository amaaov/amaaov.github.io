import test from 'node:test'
import assert from 'node:assert/strict'
import {arcs, counts, windows, radius, recoveredRadius, gapRadius, paired} from './harmonization.mjs'

test('an isolated change and the whole strip swept by moving it', () => {
  const traces = arcs(6, [0,2,4], 3)
  assert.deepEqual(windows(traces, 0), [true,false,true,true,false,true])
  const moved = ['001000', ...traces.slice(1)]
  assert.equal(counts(moved)[1], 0)
  assert.deepEqual(windows(['10','01'], 0), [false,false])
})

test('one phase, common rotation and independent phases have different limits', () => {
  assert.equal(radius(arcs(6, [0,2,4], 3)), 0.5)
  assert.equal(radius(arcs(6, [1,3,5], 3)), 0.5)
  assert.equal(radius(arcs(6, [1,2,4], 3)), 0)
  assert.equal(radius(arcs(6, [0,2,3], 3)), 0)
  assert.equal(radius(arcs(6, [0,2,5], 3)), 0)
  assert.equal(radius(arcs(6, [1,2,3], 3)), null)
  assert.equal(radius(['10','01']), 0)
  assert.equal(radius(['11','00','01']), Infinity)
})

test('the half-beat delay beyond the tie creates two opposite half-beat bouts', () => {
  const q = counts(arcs(12, [3,4,8], 6))
  assert.deepEqual(q.flatMap((v,i) => v===0 ? [i] : []), [2])
  assert.deepEqual(q.flatMap((v,i) => v===3 ? [i] : []), [8])
})

test('identical individual cycles and complete count trace admit different margins', () => {
  const [a,b] = paired
  assert.deepEqual(counts(a), [2,3,2,3,2,1,2,1])
  assert.deepEqual(counts(a), counts(b))
  assert.ok(a.every((s,i) => (s+s).includes(b[i]) && s.length===b[i].length))
  assert.deepEqual(paired.map(t => radius(t)), [0.5,1])
})

test('a short return by the same label need not constrain phase', () => {
  const traces = ['00001000000000','11111111100000','11000001111111']
  assert.equal(radius(traces), 1)
  assert.equal(recoveredRadius(traces), radius(traces))
  assert.equal(recoveredRadius(['111','000','010']), Infinity)
})

test('the deepest even band requires exact balance and the odd band permits motion', () => {
  assert.equal(gapRadius(8, [0,2,4,6], 4, 2), 0)
  assert.equal(gapRadius(10, [0,2,4,6,8], 5, 2), 0.5)
  assert.equal(gapRadius(10, [0,2,4,6,8], 3, 2), null)
})

test('the total length of the three openings counts mixed time twice, including packets', () => {
  for (let mask=0; mask<8; mask++) {
    const rows = [...mask.toString(2).padStart(3,'0')]
    const open = rows.filter((_,i) => windows(rows,i)[0])
    assert.equal(open.length, mask===0 || mask===7 ? 0 : 2)
  }
})

test('equal duty does not set the phase threshold', () => {
  // Opposite B and C cover one another for every phase of A.
  for (let shift=0; shift<12; shift++)
    assert.ok(counts(arcs(12,[shift,4,10],6)).every(q => q===1 || q===2))
})

test('short individual excursions raise the margin above the optimum for equal holds', () => {
  for (const k of [1,2,3,4]) {
    const n=2*k+1
    const order=[k,...Array.from({length:k},(_,i) => [i,i]).flat(),
      k,...Array.from({length:k},(_,i) => [k+1+i,k+1+i]).flat()]
    for (const gap of [3,5,11]) {
      const bits=Array.from({length:n},(_,i) => Number(i<k))
      const rows=bits.map(() => '')
      order.forEach((label,i) => {
        bits[label]^=1
        const length=order[i+1]===label ? 1 : gap
        bits.forEach((bit,j) => { rows[j]+=String(bit).repeat(length) })
      })
      const T=rows[0].length
      assert.equal(T,2*k+(n+1)*gap)
      assert.equal(radius(rows,k),gap/2)
      assert.equal(recoveredRadius(rows),gap/2)
      assert.ok(T/(4*n)<gap/2 && gap/2<T/(2*(n+1)))
    }
  }
})

test('all-free and all-held passages have the same guaranteed core under opposite shifts', () => {
  // At quarter-beat resolution this score has a four-tick rest and full hold.
  const baseline = arcs(24,[8,8,16],12)
  const q = counts(baseline)
  for (const sign of [0,3]) {
    const target = q.flatMap((v,i) => v===sign ? [i] : [])
    assert.equal(target.length,4)
    for (let e=0; e<=2; e++) {
      const shifts=Array.from({length:2*e+1},(_,i) => i-e)
      let core=target
      for (const a of shifts) for (const b of shifts) for (const c of shifts) {
        const moved=counts(arcs(24,[8+a,8+b,16+c],12))
        core=core.filter(t => moved[t]===sign)
      }
      assert.deepEqual(core,target.slice(e,4-e))
    }
  }
})

test('minimum duration and optimal radius on every three-label walk through twelve ticks', () => {
  // Relabelling and complement let us fix the first state. Adjacency includes waits.
  const cycle = ['100','110','010','011','001','101']
  for (let T=6; T<=12; T++) {
    const best = Array(Math.floor(T/2)+1).fill(-1)
    function walk(path) {
      const last = path.at(-1)
      if (path.length<T) {
        for (const step of [0,1,5]) walk([...path,(last+step)%6])
        return
      }
      if (![0,1,5].includes(last)) return
      const rows = [0,1,2].map(j=>path.map(i=>cycle[i][j]).join(''))
      if (rows.some(s=>!s.includes('1') || !s.includes('0'))) return
      let shortest = T
      for (const row of rows) {
        const times = path.flatMap((_,i)=>row[i]!==row.at(i-1) ? [i] : [])
        times.forEach((t,i)=>{ shortest = Math.min(shortest,(t-times.at(i-1)+T)%T) })
      }
      const d = 2*radius(rows)
      for (let u=1; u<=shortest; u++) best[u]=Math.max(best[u],d)
    }
    walk([0])
    for (let u=1; u<best.length; u++) {
      const bound = Math.max(T/6,(T-2*u)/4)
      assert.ok(best[u]<=bound)
      if (Number.isInteger(bound)) assert.equal(best[u],bound)
    }
  }
})
