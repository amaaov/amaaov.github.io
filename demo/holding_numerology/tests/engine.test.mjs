import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect,prime,search,grip,legal,reduction,dateParts,routing} from '../src/engine.mjs'

const words=(opts)=>search(opts,Infinity).hits.map(x=>x.s)
const sum=arr=>arr.reduce((x,y)=>x+y,0)

// Independent oracle. For each beat look backward to count physical arrivals.
// A 0 requires no arrival. This never uses the permutation or bit-mask tests.
function arrivalCheck(s){
  const n=s.length
  for(let i=0;i<n;i++){
    let count=0
    for(let j=1;j<=9;j++)if(+s[(i-j+10*n)%n]===j)count++
    if(count!==Number(+s[i]>0))return false
  }
  return true
}
// Direct integration over a fine grid, using previous copies of the loop.
function heldOracle(s,d,hold) {
  const b=sum(Array.from(s,Number))/s.length
  const byCount=Array(b+1).fill(0)
  for(let q=0;q<s.length*100;q++){
    let held=b
    for(let j=Math.floor(q/100)-9;j<=Math.floor(q/100);j++){
      const h=Number(s[(j+s.length*10)%s.length])
      if(h && !(hold && h===2) && q+0.5<(j+h)*100-2*d)held--
    }
    byCount[held]++
  }
  return byCount
}
test('landing test agrees with independent arrival counts on all 111,110 strings of lengths 1–5',()=>{
  let checked=0
  for(let n=1;n<=5;n++){
    let count=0
    for(let x=0;x<10**n;x++){
      const s=String(x).padStart(n,'0')
      const expected=arrivalCheck(s)
      assert.equal(legal(s),expected,s)
      checked++
      if(expected && x){
        count++
        assert.equal(reduction(s).sum%n,0)
      }
    }
    assert.equal(search({n},0).count,count)
  }
  assert.equal(checked,111110)
})
test('every one of the four opening patterns passes both prime tests',()=>{
  assert.deepEqual(words({n:5,beauty:'palindrome',primality:'both'}),['16661','72227','72727','94949'])
  assert.deepEqual(inspect('72227').slots,[2,3,4,0,1])
  assert.deepEqual(inspect('72227').queue,['1110001','1100011','1100110','1101100','1111000'])
  assert.equal(inspect('27272').cyclePrime,true)
  assert.equal(inspect('27272').integerPrime,false)
  assert.equal(inspect('2011').cyclePrime,false)
  assert.equal(inspect('2011').integerPrime,true)
  assert.equal(inspect('531').cyclePrime,true)
  assert.equal(inspect('441').cyclePrime,true)
  assert.equal(inspect('44404413').cyclePrime,false)
  assert.equal(inspect('333').cyclePrime,false)
  assert.equal(inspect('3').cyclePrime,true)
  assert.equal(inspect('003').integerPrime,true)
})
test('ordinary decimal prime predicate agrees with small-divisor enumeration',()=>{
  for(let n=0;n<10000;n++) {
    let v=n>=2
    for(let d=2;d*d<=n;d++)if(!(n%d))v=false
    assert.equal(prime(n),v)
  }
})
test('unheld, held and empty examples respect dwell boundaries',()=>{
  assert.deepEqual(grip('3',40).shares,[.2,.8,0])
  assert.deepEqual(grip('3',50).shares,[0,1,0])
  assert.deepEqual(grip('3',75).shares,[0,1,0])
  assert.deepEqual(grip('02').shares,[0,0,1])
  assert.deepEqual(grip('2',40,false).shares,[.2,.8,0])
  assert.deepEqual(grip('55500',40).shares,[.52,.48,0])
  assert.deepEqual(grip('55500',75).shares,[.30,.70,0])
  assert.equal(grip('531',51),null)
  assert.ok(grip('531',50))
  assert.equal(inspect('0').empty,true)
  assert.equal(inspect('0').valid,false)
  assert.equal(inspect('543').valid,false)
  assert.throws(()=>grip('543'))
  assert.throws(()=>grip('02',110))
  assert.throws(()=>inspect('abba'))
  assert.throws(()=>routing('543'))
})
test('time-integrated grip agrees with direct counting for 1,000+ realizations',()=>{
  let runs=0
  const samples=words({n:4}).filter((_,i)=>i%5===0).concat(['3','441','531','2028','02','55500','72227','27272','20380111','20261125223358','9999999','0808'])
  for(const s of samples)for(const d of [0,1,25,40,49,50,51,75,99,100])for(const hold of [true,false]){
    const g=grip(s,d,hold)
    if(!g){assert.ok(s.includes('1') && d>50);continue}
    assert.deepEqual(g.byCount,heldOracle(s,d,hold),s)
    assert.equal(sum(g.durations),s.length*100)
    assert.equal(g.byCount[0],g.durations[0])
    assert.equal(g.byCount.at(-1),g.durations[2])
    assert.ok(Math.abs(g.mean+sum(g.flight)/g.ticks-inspect(s).b)<1e-10)
    const rotate=grip(s.slice(1)+s[0],d,hold)
    assert.deepEqual(g.shares,rotate.shares)
    assert.equal(g.mirror,rotate.mirror)
    runs++
  }
  assert.ok(runs>1000)
})
test('two sevens, three twos give two phase classes and different grip shares',()=>{
  const all=words({mask:'72227',permute:true})
  const canonical=s=>Array.from(s,(_,i)=>s.slice(i)+s.slice(0,i)).sort()[0]
  assert.equal(all.length,10)
  assert.equal(new Set(all.map(canonical)).size,2)
  assert.equal(all.filter(s=>prime(+s)).length,3)
  for(const s of all){
    assert.equal(inspect(s).cyclePrime,true)
    assert.equal(inspect(s).root,2)
    assert.deepEqual(inspect(s).slots,[2,3,4,0,1])
    assert.equal(grip(s,40).shares[0],(s+s).includes('77')?.04:0)
    assert.equal(grip(s,50).shares[0],0)
    assert.equal(grip(s,40,false).shares[0],.2)
  }
  assert.deepEqual(grip('72227').byCount,[20,200,280,0,0])
  assert.deepEqual(grip('27272').byCount,[0,240,260,0,0])
  assert.equal(grip('72227').mean,grip('27272').mean)
})
test('trace the binary landing states by shifting the queue and appending the new throw',()=>{
  for(const s of words({n:4}).concat(['72227','20380111','55500','531','3','20261125223358'])){
    const m=inspect(s)
    for(let i=0;i<m.n;i++){
      const state=Array.from(m.queue[i],Number)
      assert.equal(sum(state),m.b)
      assert.equal(state.shift(),Number(m.a[i]>0))
      state.push(0)
      if(m.a[i])state[m.a[i]-1]++
      assert.equal(state.join(''),m.queue[(i+1)%m.n])
    }
  }
  assert.equal(routing('3').route,6)
  assert.equal(routing('3333').route,6)
  assert.equal(routing('72227').route,20)
  assert.equal(routing('2028').route,8)
})
test('calendar, both prime meanings, year conflict and the date with four clock matches',()=>{
  assert.ok(dateParts('2000-02-29'))
  assert.ok(dateParts('0001-01-01'))
  assert.equal(dateParts('1900-02-29'),null)
  assert.equal(dateParts('2027-02-29'),null)
  assert.equal(dateParts('0000-01-01'),null)
  assert.equal(dateParts('2024-04-31'),null)
  const c={kind:'calendar',from:2000,to:2099}
  assert.equal(search(c).count,236)
  assert.equal(search({...c,order:'dmy'}).count,174)
  assert.equal(search({...c,order:'mdy'}).count,236)
  assert.equal(search({...c,primality:'cycle'}).count,135)
  assert.equal(search({...c,primality:'integer'}).count,12)
  assert.equal(search({...c,primality:'both'}).count,8)
  assert.equal(search({...c,primality:'both'}).hits[0].s,'20380111')
  assert.deepEqual(words({...c,scope:'year',from:2026,to:2030}),['2028'])
  for(const order of ['ymd','dmy','mdy'])assert.equal(search({...c,from:2026,to:2026,order}).count,0)
  assert.equal(search({...c,scope:'clock',day:'2026-11-25'}).count,4)
  assert.equal(inspect('20261125223358').b,3)
  assert.throws(()=>search({...c,scope:'clock',day:'2026-02-29'}))
})
test('root and master filters always agree with complete candidate lists',()=>{
  for(const n of [1,2,3,4,5,11]) {
    const o={n,beauty:'palindrome'}
    const all=words(o)
    for(const root of [1,2,3,4,5,6,7,8,9,11,22,33]) {
      assert.deepEqual(words({...o,root}),all.filter(s=>reduction(s).chain.includes(root)))
    }
  }
  assert.equal(search({n:11,beauty:'palindrome',root:22}).count,7)
  assert.equal(search({n:11,beauty:'palindrome',root:33}).count,24)
  assert.equal(search({n:0,b:3,primality:'integer'}).count,1)
  assert.equal(search({n:5,b:3,primality:'integer'}).count,0)
})
test('bounded masks, permutations, grip filters, phase symmetry and result cap',()=>{
  assert.equal(search({mask:'2026??'}).count,8)
  assert.deepEqual(words({mask:'2026??',b:3}),['202617','202626','202671','202680'])
  assert.equal(search({n:8},1).hits.length,1)
  assert.throws(()=>search({n:9}))
  assert.throws(()=>search({mask:'22??',permute:true}))
  const o={n:4,high:6}, all=words(o)
  assert.deepEqual(words({...o,beauty:'grip'}),all.filter(s=>grip(s).mirror))
  assert.deepEqual(words({...o,beauty:'reverse'}),all.filter(s=>legal([...s].reverse().join(''))))
  assert.deepEqual(words({...o,regime:'mixed'}),all.filter(s=>grip(s).shares[1]===1))
  assert.deepEqual(words({...o,regime:'all'}),all.filter(s=>grip(s).shares.every(x=>x>0)))
  assert.deepEqual(words({...o,regime:'feasible',dwell:75}),all.filter(s=>!s.includes('1')))
})
