import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const load = name => readFileSync(new URL('../'+name+'.txt',import.meta.url),'utf8')
  .trim().split('\n').map(line=>line.split(' '))

test('phase five forces a larger omission gap than seven at the same three-tick rest', () => {
  // Put the rest at 0,1,2 instead of rooting the word at a contact.
  for (const [q,expected] of [[5,10],[7,8]]) {
    let best = Infinity
    for (let mask=0;mask<65536;mask+=8) {
      const right = ((mask<<q) | (mask>>(16-q))) & 65535
      if (right & (mask|7)) continue
      const x = Array.from({length:16},(_,i)=>i).filter(i=>mask&(1<<i))
      if (x.length!==4) continue
      const twice = x.concat(x.map(t=>t+16))
      if (x.some((t,i)=>twice[i+1]-t<2)) continue
      best = Math.min(best,Math.max(...x.map((t,i)=>twice[i+2]-t)))
    }
    assert.equal(best,expected)
  }
})

test('fixed-duration optima agree with the prior 112 rows and all monotonicity checks', () => {
  const cases = load('rest_cost')
  const seen = new Set()
  const lookup = (a,b,q) => cases.find(([n,x,y,p])=>+n===16 && x===a && y===b && +p===q).slice(4).map(Number)
  for (const [period,a,b,q,...scores] of cases) {
    const n = Number(period), k = a.length
    const key = [period,a,b,q].join('/')
    assert.ok(!seen.has(key))
    seen.add(key)
    assert.equal(scores.length,n-[...a,...b].reduce((s,c)=>s+Number(c),0)+2)
    assert.equal(scores.at(-1),'-1')
    let previous = 0
    for (const value of scores.map(Number)) {
      if (value === -1) previous = Infinity
      else {
        assert.ok(value>=previous && value<=n && k*value>=2*n)
        previous=value
      }
    }
  }
  for (const [q,r,count,opt] of load('contact_rhythm').map(row=>row.map(Number))) {
    assert.equal(lookup('1111','1111',q)[r],count ? opt : -1)
  }
  assert.deepEqual(lookup('1122','1122',7).slice(0,3),[11,11,-1])
  assert.deepEqual(lookup('1212','1212',7).slice(0,3),[11,11,11])
  assert.equal(lookup('1122','2211',5)[2],-1)
  assert.equal(lookup('1122','1122',5)[2],9)
})

test('the exact continuous optimum rounds up to the discrete result', () => {
  const ticks = load('rest_cost')
  const fractions = load('rest_fraction')
  assert.equal(ticks.length,fractions.length)
  for (const [i,row] of ticks.entries()) {
    const [period,a,b,q,...scores] = row
    const [n,x,y,phase,...values] = fractions[i]
    assert.deepEqual([n,x,y,phase],[period,a,b,q])
    assert.equal(values.length,scores.length)
    for (const [j,value] of values.entries()) {
      if (value==='-1') { assert.equal(scores[j],'-1'); continue }
      const [num,den] = value.split('/').map(Number)
      assert.ok(den>=1 && den<=a.length)
      assert.equal(Math.ceil(num/den),Number(scores[j]))
    }
  }
})

function* allocations(k,total) {
  if (k===1) { yield [total]; return }
  for (let first=0;first<=total;first++) {
    for (const tail of allocations(k-1,total-first)) yield [first,...tail]
  }
}

function bound(k,total,r) {
  const scale = k*(k+1)
  const odd = k%2 ? 2*k*(total+r) : 0
  return [4*scale+Math.max(r*scale,2*total*(k+1),odd),scale]
}

test('phase one matches all small allocations and the continuous solver', () => {
  for (let k=2;k<=8;k++) for (let total=0;total<=8;total++) {
    const best = Array(total+1).fill(Infinity)
    for (const y of allocations(k,total)) {
      const cost = 4+Math.max(...y.map((v,i)=>v+y[(i+1)%k]))
      for (let r=0;r<=Math.max(...y);r++) best[r]=Math.min(best[r],cost)
    }
    assert.deepEqual(best,best.map((_,r)=>{
      const [num,den] = bound(k,total,r)
      return Math.ceil(num/den)
    }))
  }
  for (const [period,a,b,q,...scores] of load('rest_fraction')) {
    if (+q!==1 || a!==b || !/^1+$/.test(a)) continue
    for (const [r,value] of scores.slice(0,-1).entries()) {
      const [num,den] = value.split('/').map(Number)
      const [v,d] = bound(a.length,Number(period)-2*a.length,r)
      assert.equal(num*d,v*den)
    }
  }
})

test('replay the intact rest and each single omission at the claimed optima', () => {
  for (const [q,holds,x,r,w] of [
    [5,'1111',[3,5,9,15],3,10],
    [7,'1111',[4,6,12,14],3,8],
    [7,'1212',[0,2,8,13],2,11]
  ]) {
    const occupied = new Set()
    for (const [i,t] of x.entries()) {
      assert.ok((x[i+1]??x[0]+16)-t>Number(holds[i]))
      for (const shift of [0,q]) for (let j=0;j<Number(holds[i]);j++) {
        const tick = (t+shift+j)%16
        assert.ok(!occupied.has(tick))
        occupied.add(tick)
      }
    }
    const free = Array.from({length:16},(_,i)=>occupied.has(i)?'X':'_').join('')
    assert.ok(free.repeat(2).includes('_'.repeat(r)))
    const costs = x.map(drop=>{
      const y = x.filter(t=>t!==drop)
      return Math.max(...y.map((t,i)=>(y[i+1]??y[0]+16)-t))
    })
    assert.equal(Math.max(...costs),w)
  }
})
