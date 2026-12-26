import assert from 'node:assert/strict'
import test from 'node:test'
import {minimumTicks} from './retention_probes.mjs'

test('identical full observations need no extra samples',()=>{
  assert.deepEqual(minimumTicks([[2,1],[2,1]]),[])
})

test('cross-check minimum fixed samples against every subset of four ticks',()=>{
  for(let subset=1;subset<256;subset++){
    const rows=[]
    for(let i=0;i<8;i++) if(subset & 1<<i)
      rows.push([i&1, (i>>1)&1, i>>2, ((i&1)^(i>>2))])
    const selected=minimumTicks(rows)
    const distinct=ticks=>new Set(rows.map(row=>ticks.map(t=>row[t]).join(''))).size
    assert.equal(distinct(selected),rows.length)
    for(let mask=0;mask<16;mask++){
      const ticks=[0,1,2,3].filter(i=>mask & 1<<i)
      if(ticks.length<selected.length) assert.ok(distinct(ticks)<rows.length)
    }
  }
})
