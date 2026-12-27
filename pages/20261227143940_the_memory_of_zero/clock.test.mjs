import test from 'node:test'
import assert from 'node:assert/strict'
import {compare} from './clock.js'

test('equal totals can come entirely from different ticks', () => {
  const steady = compare(2, 1, 'open')
  assert.equal(steady.merge, null)
  assert.equal(steady.calendars, 2)
  assert.deepEqual(steady.ticks.slice(0,8), [1,2,1,2,1,2,1,2])
  const skip = compare(2, 1, 'skip')
  assert.equal(skip.merge, 1)
  assert.equal(skip.calendars, 1)
  assert.deepEqual(skip.ticks.slice(0,6), [0,3,0,3,0,3])
})

test('one blocked tick in 31, with a sharp late merger', () => {
  const late = compare(30, 29, 'cycle')
  assert.equal(late.merge, 899)
  assert.equal(late.ticks.findLastIndex(t => t===1 || t===2), 869)
  assert.deepEqual(late.ticks.slice(868,870), [1,2])
  assert.equal(late.ticks[899], 3)
  assert.equal(late.calendars, 1)
  assert.equal(compare(31, 1, 'cycle').calendars, 30)
  assert.equal(compare(31, 1, 'cycle').merge, null)
  assert.equal(compare(31, 30, 'cycle').merge, 31)
  assert.equal(compare(32, 1, 'cycle').calendars, 31)
})

// Independent absolute deadlines. Count distinct catch histories over the
// 64 ticks after the merger deadline. A common catch forces agreement.
test('all controls obey the prefix invariant and merger deadline', () => {
  for (const mode of ['open', 'skip', 'cycle']) for (let s=1; s<=32; s++) {
    const tails = new Set()
    const deadline = mode==='cycle' ? (s-1)*31 : 1
    let size
    for (let r=0; r<s; r++) {
      const result = compare(s, r, mode)
      let a=0, b=r, lead=0, merge=null
      const tail=[]
      for (let t=0; t<result.ticks.length; t++) {
        assert.equal(result.recovery[0][t], Math.max(a-t,0))
        assert.equal(result.recovery[1][t], Math.max(b-t,0))
        const open = mode==='cycle' ? t%31!==30 : mode!=='skip'||t>0
        if (merge===null && Math.max(a,t)===Math.max(b,t)) merge=t
        const first = open && t>=a, second = open && t>=b
        if (first) a=t+s
        if (second) b=t+s
        lead += Number(first)-Number(second)
        assert.ok(lead===0 || lead===1)
        assert.equal(result.ticks[t], Number(first)+2*Number(second))
        if (second && t>=deadline) tail.push(t)
      }
      assert.equal(result.merge,merge)
      assert.ok(merge===null || merge<=deadline)
      assert.ok(tail.length>0)
      tails.add(tail.join(','))
      size = result.calendars
    }
    assert.equal(tails.size,size)
  }
})
