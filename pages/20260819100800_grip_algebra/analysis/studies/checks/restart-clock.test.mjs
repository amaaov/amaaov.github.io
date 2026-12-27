import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyObjectEvent, objectRelation} from '../../../object_relation.js'
import {occupancyState} from '../../../holding.js'

// Ticks run even while the episode is empty. Catch times are absolute.
function times(open, spacing, ready, ticks) {
  const result = []
  for (let t=0; t<ticks; t++) {
    if (t >= ready && open[t%open.length]) {
      result.push(t)
      ready = t+spacing
    }
  }
  return result
}

test('retiring the prop and admitting a new one need not change the clock', () => {
  const held = {retained:true, returnDue:false}
  const out = applyObjectEvent(held,'dump')
  const incoming = {retained:false, returnDue:true}
  const sign = p => occupancyState(objectRelation(p)==='abandoned' ? [] : [p.retained])
  assert.deepEqual([held,out,incoming].map(sign),['κ','∅','α'])
  assert.deepEqual([held,held,applyObjectEvent(held,'throw')].map(sign),['κ','κ','α'])
  // The same fresh α observation with different inherited recovery.
  assert.deepEqual(times([true],2,0,8),[0,2,4,6])
  assert.deepEqual(times([true],2,1,8),[1,3,5,7])
  // A common unavailable tick removes that difference.
  assert.deepEqual(times([false,true],2,0,8),times([false,true],2,1,8))
})

test('fixed opportunity words cover the sharp synchronization bound', () => {
  const rows = readFileSync(new URL('../restart_clock.txt',import.meta.url),'utf8')
    .trim().split('\n').map(line => line.split(' ').map(Number))
  let i=0
  for (let p=1;p<=8;p++) for (let s=1;s<=2*p;s++) {
    const [period,spacing,words,unique,multiple,latest,pairs,merged] = rows[i++]
    assert.deepEqual([period,spacing,words],[p,s,2**p])
    assert.equal(unique+multiple,words)
    assert.equal(pairs,words*s*(s-1)/2)
    assert.ok(merged >= unique*s*(s-1)/2 && merged <= pairs)
    if (s>p) assert.equal(unique,1)
    if (s===p) assert.equal(unique,1+p)
    if (s===2) assert.equal(multiple,1)
    assert.ok(latest <= (s-1)*p)
    if (p===s+1) assert.equal(latest,(s-1)*p)
  }
  assert.equal(i,rows.length)
})

test('neighboring spacings have different numbers of long-run calendars', () => {
  for (const p of [7,31,37]) {
    const open = Array.from({length:p}, (_,i) => i!==p-1)
    for (const [s,expected] of [[p-1,1],[p,p-1],[p+1,p]]) {
      const cut = (s-1)*p
      const window = p*p
      const histories = Array.from({length:s},(_,r) => times(open,s,r,cut+window))
      const tails = histories.map(ts => ts.filter(t => t>=cut))
      assert.equal(new Set(tails.map(ts => ts.join(','))).size,expected)
      if (s===p-1) {
        assert.ok(histories.at(-2).includes(cut-p))
        assert.ok(!histories.at(-1).includes(cut-p))
        assert.ok(histories.at(-1).includes(cut-p+1))
        assert.equal(tails.at(-1)[0],cut)
      }
    }
  }
})

test('resuming a shifted external schedule can exceed the common-input bound', () => {
  const phase = [true,true,true,false,false,false]
  const shifted = phase.slice(3).concat(phase.slice(0,3))
  assert.equal(times(phase,1,0,3).length,3)
  assert.equal(times(shifted,1,0,3).length,0)
  assert.equal(times(phase,1,0,6).length,times(shifted,1,0,6).length)
})
