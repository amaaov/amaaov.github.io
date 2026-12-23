import test from 'node:test'
import assert from 'node:assert/strict'
import {reading} from './precision.mjs'

const gcd = (x,y) => y ? gcd(y,x%y) : x
const sum = row => row.reduce((s,v)=>s+v,0)

// Allow heights above nine. Assign each free slot to a remaining release.
function complete(mask) {
  const n = mask.length, free = new Set(Array.from({length:n},(_,i)=>i))
  for (const [i,h] of [...mask].entries()) {
    if (h!=='R') assert(free.delete((i+Number(h))%n))
  }
  const slots = free.values()
  return [...mask].map((h,i)=>h==='R' ? (slots.next().value-i+2*n-3)%n+3 : Number(h))
}

function profile(row) {
  assert.equal(new Set(row.map((h,i)=>(i+h)%row.length)).size,row.length)
  const mask = row.map(h=>h>2?'R':h).join('')
  return ['2','0','22','20','00'].map(k=>row.filter((_,i)=>(mask+mask).startsWith(k,i)).length)
}

test('construct a first exact ambiguity for rational pairs with unrestricted heights', () => {
  for (const [left,right,length] of [[25,75,12],[49,51,204],[17,83,204],[16,92,1904],[17,93,7604]]) {
    const x=50-left, y=right-50
    const p=x/gcd(50,x), u=y/gcd(50,y)
    const b=p*u/gcd(p,u), a=b*(50-x)/x, c=b*(50-y)/y
    const t=a+b+1, z=c+b+1
    const low = complete('2R'.repeat(t)+'R0'.repeat(z))
    const high = complete('2'.repeat(a+1)+'RR'+'0'.repeat(c+1)+'20'.repeat(b)+'R'.repeat(t+z-2))
    assert.equal(low.length,length)
    assert.equal(high.length,length)
    const smaller = sum(low)<sum(high)?low:high
    smaller[smaller.findIndex(h=>h>2)] += Math.abs(sum(low)-sum(high))
    assert.equal(sum(low),sum(high))
    const f=profile(low), g=profile(high)
    assert.deepEqual(f,[t,z,0,0,0])
    assert.deepEqual(g,[t,z,a,b,c])
    for (const d of [left,right]) assert.deepEqual(reading(length,f,d),reading(length,g,d))
  }
})
