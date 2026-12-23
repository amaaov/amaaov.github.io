import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {parse,inspect,stack,scaleChart,numberFacts,traceLoss,directions,swaps,forbidden,report,scaledText,misses} from '../src/arithmetic.mjs'
import * as orig from '../src/engine.mjs'
const home=new URL('../',import.meta.url), src=name=>new URL(name,home)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const say=console.log
const check=(pattern,n,props)=>{
 const c=inspect(pattern)
 assert.equal(c.T,n,pattern);assert.equal(c.props,props,pattern)
 return c
}
for(const [w,t,b] of [
 ['3',1,3],['33',2,3],['531',3,3],['513',3,null],['210',3,null],['5340',4,3],
 ['55500',5,3],['441',3,3],['72227',5,4],['27272',5,4],['34512',5,3],['53403',5,3],
 ['2[22]',2,3],['24[54]',3,5],['5(2,4)1',4,3],['555001[22]2[23]',9,3],
 ['(4x,2x)',2,3],['(4x,2)',2,null],['([44],4)(0,0)([22],2)',6,3],
 ['(4,2x)*',4,3],['(4,2)!',1,6],['(4,4)!(4,4)!',2,8],['[25]550022[22]2',9,3],
 ['00',2,0],['0',1,0],['{12}',1,12],['a',1,10],['[12]',1,3],['2026',4,null],['2028',4,3]
])check(w,t,b)
for(const bad of ['','[0]','0x','[31','[30]','[]','(4,4','4!','!!','(2,)','??','(*','1.2','{10000}','x','***','(,3)'])assert.throws(()=>parse(bad))
for(const x of [0,1000,1.2,Infinity,-2])assert.throws(()=>inspect('3',x))
assert.equal(inspect('513').moment%6,0)
assert.equal(inspect('(4x,2)').timeError,0)
assert.equal(inspect('(4x,2)').handError,1)
assert.equal(inspect('5340',2).error,2)
assert.equal(inspect('5340',8).props,24)
assert.equal(scaledText(parse('5340'),8),'{40}{24}{32}0')
assert.deepEqual(scaleChart(parse('5340')).good,[0,1])
assert.deepEqual(scaleChart(parse('441')).good,[0])
assert.deepEqual(swaps(parse('513')).map(x=>x.word),['153','315','531'])
assert.equal(inspect(stack(parse('21'),parse('12'))).props,3)
assert.equal(inspect(stack(parse('21'),parse('12'),1)).balanced,false)
assert.equal(inspect(stack(parse('3'),parse('531'),2,true)).props,6)
assert.equal(inspect(stack(parse('55500'),parse('2[22]'),-7)).props,6)
assert.equal(misses(parse('2[22]')).length,0)
assert.equal(misses(parse('2T')).length,2)
assert.equal(traceLoss(parse('531'),0).cycleTicks,6)
assert.throws(()=>traceLoss(parse('513'),0))
assert.throws(()=>traceLoss(parse('2'),0))
assert.equal(traceLoss(parse('2'),0,1,false).after,1)
assert.equal(traceLoss(parse('[33]'),0).rows[0].candidates.length,2)
assert.deepEqual([3,33,333].map(n=>inspect(String(n)).root),[3,6,9])
for(let n=1;n<10001;n++){
 const f=numberFacts(n);assert.equal(f.kernel*f.squarePart**2,n)
 assert.equal(f.rad,f.factors.reduce((a,[p])=>a*p,1))
 assert.equal(n%f.rad,0)
}
for(const n of [24,96]){
 const f=numberFacts(n);assert.deepEqual([f.root,f.rad,f.kernel],[6,6,6])
}
say('Regression examples, malformed scores, hand conflicts, drops, integer properties and stacks passed.')
const target=JSON.parse(execFileSync('python3',[src('tests/census.py').pathname,'--json'],{encoding:'utf8'}))
let num=0,mods=0,compared=0,prime=0
for(let n=1;n<=5;n++){
 const hist={}, size=10**n
 for(let v=1;v<size;v++){
  const w=String(v).padStart(n,'0'),s=parse(w),r=scaleChart(s),f=forbidden(s),z=directions(s)
  let mask=0
  for(let k=1;k<=n;k++){
   const good=r.error[(k-1)%r.step]===0
   if(good)mask|=1<<(k-1)
   const vanilla=new Set([...w].map((x,i)=>(i+k*Number(x))%n)).size===n
   assert.equal(good,vanilla,w)
   assert.equal(good,!f.some(q=>k%q.m===q.r),w)
   assert.equal(good,r.good.includes(k%r.period),w)
   if(z){assert.equal(good,z.good.includes(k%n),w);prime++}
   mods++
  }
  if(z?.bound!==null&&z)assert(z.good.length<=z.bound)
  const pattern=orig.inspect(w)
  assert.equal(pattern.valid,!!(mask&1))
  assert.deepEqual(pattern.scales,Array.from({length:n},(_,k)=>k).filter(k=>r.good.includes(k%r.period)))
  compared++
  hist[mask]=(hist[mask]||0)+1;num++
 }
 assert.deepEqual(hist,target[n],String(n))
}
say(num+' nonempty decimal words checked, '+mods+' word/multiplier cases. Complete histograms agree with independent Python.')
say(prime+' comparisons with finite-field slopes.')
say(compared+' closure checks against the earlier number studies module.')
// Independently look back from each hand and each tick, allowing heights longer than the frame.
// A release that should reach time u must come from an earlier copy at exactly u-kh.
function oracle(s,k){
 const D=[]
 const lines=Array.from({length:s.P},(_,t)=>s.edges.filter(e=>e.t===t))
 for(let t=0;t<s.P;t++)for(const target of [0,1]){
  let count=0-lines[t].filter(e=>e.hand===target).length
  for(const height of new Set(s.edges.map(e=>e.h))){
   const at=((t-height*k)%s.P+s.P)%s.P
   for(const e of lines[at])if(e.h===height&&((e.hand!==target)===((k*height%2===1)!==e.x)))count++
  }
  D.push(count)
 }
 return D
}
const packets=['0','1','2','3','4','5','1x','[22]','[31]','(2,0)','(0,0)','(2x,2x)','(3,1)!','(4,2)!','(4,2)','([42],4)','([22],2)','([3x2],2x)!']
let tests=0,balanced=0,trace=0
for(const x of packets)for(const y of packets)for(const z of packets){
 const s=parse(x+y+z),c=scaleChart(s)
 for(let k=1;k<=s.P;k++){
  const a=inspect(s,k),D=oracle(s,k)
  assert.deepEqual(D,a.slots.map(v=>v.diff))
  assert.equal(sum(a.energy.map(e=>e.time+e.hand)),2*s.P*sum(D.map(x=>x*x)))
  assert(a.energy.every(e=>e.time>=0&&e.hand>=0))
  assert.equal(a.error,c.error[(k-1)%c.step])
  assert.equal(a.P*a.wraps+a.moment,a.S*(a.P/a.T))
  assert.equal(inspect(a.scaled).error,a.error)
  if(a.balanced){
   assert.equal(sum(a.parts.map(a=>a.props)),a.props)
   assert(a.parts.every(p=>Number.isInteger(p.props)))
   assert.equal(a.wraps,a.props);balanced++
   if(a.props>0){
    const l=traceLoss(s,0,k,false)
    assert.equal(l.cycleTicks%s.P,0)
    assert.equal(l.after+1,a.props);trace++
   }
  }
  tests++
 }
}
say(tests+' mixed packet/scale cases, '+balanced+' balanced, '+trace+' one-loss traces. Independent lookback, energy and component identities passed.')
const demo=[['531'],['513'],['441'],['5340',2],['5340',8],['34512'],['55500'],['53403'],['72227'],['27272'],['5(2,4)1'],['(4x,2)'],['(4x,2x)'],['24[54]'],['21',1,'12'],['21',1,'12',1],['[33]'],['555001[22]2[23]']]
const cases=demo.map(([a,k=1,b='',offset=0])=>report({a,b,k,offset}))
assert.deepEqual(cases,JSON.parse(readFileSync(src('data/examples.json'))))
say('Reproduced '+cases.length+' worked examples.')

let scanCount=0
for(const x of ['21','531','(4x,2)','[22]3','513','5340','0'])for(const y of ['12','513','5(2,4)1','(2x,2)','55500','0','24[54]'])for(let k=1;k<=4;k++){
 const r=report({a:x,b:y,k})
 for(const {offset,mirror,error,peak} of r.phaseSearch.points){
  const z=inspect(stack(parse(x),parse(y),offset,mirror),k)
  assert.deepEqual([error,peak],[z.error,z.peak]);scanCount++
 }
}
say(scanCount+' layer phases and hand assignments agree with direct reconstruction.')
// All aligned cyclic shifts of a vanilla score form a constant multiplex.
let rotateCount=0
for(let n=1;n<=4;n++)for(let v=1;v<10**n;v++){
 const w=String(v).padStart(n,'0')
 let s=parse(w)
 for(let i=1;i<n;i++)s=stack(s,parse(w.slice(i)+w.slice(0,i)))
 assert.equal(inspect(s).props,sum([...w].map(Number)));rotateCount++
}
say(rotateCount+' rotation stacks closed with the predicted inventory.')

const families=execFileSync(process.execPath,[src('tests/families.mjs').pathname],{encoding:'utf8'})
assert.deepEqual(JSON.parse(families),JSON.parse(readFileSync(src('data/families.json'))))
say('Reproduced the two-height census, dwell profiles and timing examples.')
