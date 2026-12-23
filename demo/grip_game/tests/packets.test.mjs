import test from 'node:test'
import assert from 'node:assert/strict'
import {seededRandom,siteswapFeatures} from '../../../pages/20260819100800_grip_algebra/siteswap_generator.js'
import {ballCounts,generatePattern,holdPattern} from '../generator.mjs'
import {compile,Round,sample} from '../engine.mjs'

// Independently reconstruct the packets from the throws since the start,
// without assuming a previous cycle was already in flight.
function play(word){
  const p=compile(word)
  const round=new Round(p,150)
  assert.equal(round.notes.length,24)
  assert.ok(round.next.t>=1.5,word)
  const arrivals=new Map()
  const last=round.notes.at(-1).t
  for(let offset=0;offset<=last;offset+=p.cycle){
    for(const a of p.launches){
      const t=offset+a.beat+a.flight
      if(t>last)continue
      if(!arrivals.has(t))arrivals.set(t,[[],[]])
      arrivals.get(t)[a.to].push(a.id)
    }
  }
  assert.deepEqual(round.notes.map(n=>n.t),[...arrivals.keys()].sort((a,b)=>a-b),word)
  for(const n of round.notes){
    const lanes=arrivals.get(n.t)
    assert.deepEqual(n.lanes.map(ids=>ids.slice().sort()),lanes.map(ids=>ids.sort()),word)
    const mask=Number(lanes[0].length>0)+2*Number(lanes[1].length>0)
    assert.equal(n.mask,mask,word)
    if(mask===3){round.input(n.t-.01,1);round.input(n.t+.01,2)}
    else round.input(n.t,mask)
  }
  assert.equal(round.perfect,24)
  assert.ok(round.cleared)
  return p
}

for(const timing of ['async','sync','hybrid']){
  for(const holds of ['on','off'])for(const multiplex of ['on','off']){
    test([timing,'holds',holds,'multiplex',multiplex].join(' '),()=>{
      const random=seededRandom(189)
      for(const count of ballCounts){
        let last=''
        for(let i=0;i<4;i++){
          const word=generatePattern(count,last,random,{timing,holds,multiplex})
          const f=siteswapFeatures(word)
          assert.equal(f.objectCount,count,word)
          assert.equal(f.timing,timing,word)
          assert.equal(f.holdTokenCount>0,holds==='on',word)
          assert.equal(f.multiplexPacketShare>0,multiplex==='on',word)
          assert.notEqual(word,last)
          last=word
          const p=play(word)
          assert.equal(p.launches.some(a=>p.launches.some(b=>a!==b&&a.beat===b.beat&&a.from===b.from)),multiplex==='on',word)
          if(timing!=='async')assert.ok(p.events.some(e=>e.mask===3),word)
          for(const a of p.actions){
            assert.equal(sample(p,a.beat)[a.id].held,a.kind==='hold')
            assert.equal(sample(p,a.beat+a.h)[a.id].a.from,a.to)
          }
        }
      }
    })
  }
}

test('default generation visits all clocks, held twos, crossed twos, rests and multiplexes',()=>{
  const random=seededRandom(124)
  const timings=new Set()
  let word='',hold=false,cross=false,rest=false,multi=false,carry=false,shortPair=false,odd=false
  for(let i=0;i<80;i++){
    word=generatePattern(4,word,random)
    const f=siteswapFeatures(word)
    timings.add(f.timing)
    hold||=f.holdTokenCount>0
    cross||=word.includes('2x')
    rest||=f.zeroTokenCount>0
    multi||=f.multiplexPacketShare>0
    shortPair||=word.includes('!')
    odd||=f.periodBeats===5
    const p=compile(word)
    carry||=p.actions.some(a=>a.kind==='hold'&&p.launches.some(b=>a.beat===b.beat&&a.from===b.from))
    for(const a of p.actions.filter(a=>a.h===2)){
      assert.equal(a.kind,a.from===a.to?'hold':'throw')
    }
  }
  assert.deepEqual(timings,new Set(['async','sync','hybrid']))
  assert.ok(hold&&cross&&rest&&multi&&carry&&shortPair&&odd)
})

test('warm-up only scores launched balls when a packet straddles the cycle seam',()=>{
  const p=play('(4,8)(4,4)')
  assert.equal(new Round(p).next.mask,1)
  assert.equal(new Round(p).notes[2].mask,3)
})

test('multiplex routes retain distinct source and destination sockets',()=>{
  const p=play('([44],4)(0,0)([22],2)')
  assert.deepEqual(p.launches.map(a=>a.slot),[0,1,0])
  assert.deepEqual(p.launches.map(a=>a.toSlot),[0,1,0])
  assert.deepEqual(p.stats.shares,[7/12,0,5/12])
})

test('full retention and simultaneous release reach both occupancy boundaries at every count',()=>{
  for(const count of ballCounts){
    const hold=compile(holdPattern(count))
    assert.equal(hold.count,count)
    assert.deepEqual(hold.stats.shares,[0,0,1])
    const round=new Round(hold)
    assert.equal(round.notes.length,8)
    round.tick(0,3)
    round.tick(8,3)
    assert.equal(round.perfect,8)
    const flash=play(holdPattern(count,true))
    assert.equal(flash.events[0].ids.length,count)
    assert.deepEqual(flash.stats.shares,[7/12,0,5/12])
  }
})

test('reject invalid generators and malformed saved packets',()=>{
  for(const word of ['(2,2','(4,4)+','[33]'.repeat(12),'[2]x','(4,4)<script>','x000000000']){
    assert.throws(()=>compile(word),word)
  }
  for(const name of ['timing','holds','multiplex']){
    assert.throws(()=>generatePattern(3,'',Math.random,{[name]:'invalid'}))
  }
  assert.throws(()=>holdPattern(8))
})
