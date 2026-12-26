import test from 'node:test'
import assert from 'node:assert/strict'
import {windowLength} from './unmarked.mjs'

test('rotations and repeated periods require no extra sample within one class',()=>{
  assert.deepEqual(windowLength(['abab','baba']), {classes:1,singles:0,ticks:0})
  assert.deepEqual(windowLength(['aaaa','aaaa','bbbb']), {classes:2,singles:1,ticks:1})
  assert.deepEqual(windowLength(['0001','0000']), {classes:2,singles:2,ticks:4})
})

test('compare every pair of four-tick binary words at every offset',()=>{
  const words = Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0'))
  const rotations = s => Array.from({length:s.length},(_,i)=>s.slice(i)+s.slice(0,i))
  for (const x of words) for (const y of words) {
    const matches=rotations(x).flatMap(a=>rotations(y).map(b=>{
      let n=0
      while(n<4 && a[n]===b[n]) n++
      return n
    }))
    const longest=Math.max(...matches)
    assert.equal(windowLength([x,y]).ticks,longest===4?0:longest+1)
  }
})

test('fixed starting tick can be selected before recording', async()=>{
  const {bestBlock} = await import('./unmarked.mjs')
  assert.deepEqual(bestBlock(['0001','0000']), {classes:2, start:3, ticks:1})
  assert.deepEqual(bestBlock(['0001','0001']), {classes:1, start:0, ticks:0})
  assert.deepEqual(bestBlock(['0001','0010','0000']), {classes:3, start:2, ticks:2})
  assert.deepEqual(bestBlock(['1000','0001','0000']), {classes:3, start:3, ticks:2})
})
