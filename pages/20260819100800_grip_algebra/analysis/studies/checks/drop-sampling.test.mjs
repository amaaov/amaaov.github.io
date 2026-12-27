import test from 'node:test'
import assert from 'node:assert/strict'

// Enumerate all complete event words. Each observation block is counted once
// per word, even if several props could have supplied the same event.
function visit(h, f, steps, signs, bits, drops, record) {
  if (h + f === 0) {
    if (!steps) record(signs, bits, drops)
    return
  }
  if (steps < h + f) return
  function move(a, b, cost) {
    const sign = Number(a>0) + 2*Number(b>0)
    visit(a, b, steps-1, signs+sign, bits+(a%2), drops+cost, record)
  }
  if (h) { move(h-1,f+1,0); move(h-1,f,0) }
  if (f) { move(h+1,f-1,0); move(h,f-1,1) }
}

test('the middle parity readings suffice and each is individually necessary', () => {
  for (let n=1; n<=6; n++) for (let length=n; length<=n+6; length++) {
    const needed = new Set()
    const reduced = new Map(), complete = new Map()
    visit(n,0,length,'','',0,(signs,bits,drops) => {
      const key = signs + (n<4 || length<n+2 ? '' : bits.slice(2,length-2))
      if (reduced.has(key)) assert.equal(reduced.get(key),drops)
      reduced.set(key,drops)
      for (let i=0; i<length; i++) {
        const flipped = bits.slice(0,i) + (1-Number(bits[i])) + bits.slice(i+1)
        const other = complete.get(signs+flipped)
        if (other !== undefined && other !== drops) needed.add(i+1)
      }
      complete.set(signs+bits,drops)
    })
    const expected = new Set()
    if (n>=4 && length>=n+2) for (let i=3; i<=length-3; i++) expected.add(i)
    assert.deepEqual(needed,expected)
  }
})
