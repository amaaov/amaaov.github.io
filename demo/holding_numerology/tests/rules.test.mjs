import test from 'node:test'
import assert from 'node:assert/strict'
import {search, inspect, grip, legal} from '../src/engine.mjs'

test('filters compose with the existing search and count before truncating',()=>{
  const counts={universal:159, selective:3680, binary:150, reorder:159}
  for(const [rule,count] of Object.entries(counts)) {
    const results=search({n:5,rule},1)
    assert.equal(results.count,count,rule)
    assert.equal(results.hits.length,1)
  }
  assert.equal(search({rule:'universal',mask:'441'}).count,1)
  assert.equal(search({rule:'reorder',mask:'2424'}).count,0)
  assert.equal(search({rule:'binary',mask:'72227',permute:true}).count,10)
  assert.equal(search({rule:'selective',mask:'72227',permute:true}).count,0)
})

test('height scaling preserves the release slots and expands the full residue set',()=>{
  for(const [s,good] of Object.entries({'55500':[0,1,2,3,4],34512:[0,1,2,3],53403:[0,1],513:[0,2]})){
    assert.deepEqual(inspect(s).scales,good)
    for(let k=1;k<=s.length;k++)assert.equal(legal(s,k),good.includes(k%s.length))
  }
})

test('the cyclic seam and the dwell breakpoint both matter',()=>{
  for(const [s,adjacent] of [['72227',1],['27272',0],['888222',2],['282828',0]]) {
    for(const d of [0,1,40,49,50,51,100]){
      const g=grip(s,d)
      assert.equal(g.durations[0],adjacent*Math.max(0,100-2*d))
      assert.equal(grip(s,d,false).durations[0],s.length*Math.max(0,100-2*d))
    }
  }
})

test('two exact readings recover the entire curve, one side alone misses differences',async()=>{
  const {recover}=await import('../src/engine.mjs')
  for(const [a,b,side] of [['0044','0404',0],['2266','2626',1]]){
    const same=side?100:0
    for(let d=Math.min(50,same);d<=Math.max(50,same);d++)
      assert.deepEqual(grip(a,d).byCount,grip(b,d).byCount)
    assert.notDeepEqual(grip(a,100-same).byCount,grip(b,100-same).byCount)
    for(const s of [a,b,'02','2','2292999','2299299','0246','0642','72227']){
      const {anchors}=recover(grip(s,49).byCount,grip(s,51).byCount)
      assert.deepEqual(anchors,[0,50,100].map(d=>grip(s,d).byCount.map(t=>t/100)))
    }
  }
  assert.throws(()=>recover([1,99],[1,99]))
})

test('two-digit alphabets reach the full 14 beats, with masks and other filters',()=>{
  assert.equal(search({n:14,rule:'binary'}).count,418)
  assert.equal(search({n:13,rule:'binary'}).count,0)
  assert.equal(search({mask:'2?????????????',rule:'binary',high:2}).count,1)
  assert.equal(search({mask:'2?????????????',rule:'binary',high:2,beauty:'palindrome'}).count,0)
  assert.equal(search({mask:'22299992229999',permute:true}).count,35)
  assert.throws(()=>search({mask:'0123456789',permute:true}))
})
