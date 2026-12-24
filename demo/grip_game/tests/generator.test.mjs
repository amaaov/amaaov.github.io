import test from 'node:test'
import assert from 'node:assert/strict'
import {seededRandom} from '../../../pages/20260819100800_grip_algebra/siteswap_generator.js'
import {generatePattern} from '../generator.mjs'
import {compile,Round,sample,macro} from '../engine.mjs'
import {Sounds} from '../audio.mjs'

const rhythm=word=>{
  const p=compile(word)
  return Array.from({length:20},(_,i)=>{
    const packet=p.events.find(e=>e.due===i%p.cycle)
    return packet?packet.lanes.map(lane=>lane.length):[0,0]
  })
}

test('regenerating changes the catch rhythm and gives time to see the first throw',()=>{
  const random=seededRandom(852)
  for(const count of [3,4,5,6,7]){
    let previous=''
    for(let i=0;i<20;i++){
      const word=generatePattern(count,previous,random)
      if(previous)assert.notDeepEqual(rhythm(word),rhythm(previous))
      assert.ok(new Round(compile(word)).next.t>=1.5)
      previous=word
    }
  }
})

for(const count of [3,4,5,6,7]){
  test(count+' balls keep their identities through generated rounds and the cycle seam',()=>{
    const random=seededRandom(321+count)
    const words=new Set()
    let previous=''
    for(let i=0;i<24;i++){
      const word=generatePattern(count,previous,random)
      assert.notEqual(word,previous)
      previous=word
      words.add(word)
      if(/^\d+$/.test(word)){
        const heights=Array.from(word,Number)
        assert.equal(heights.reduce((s,h)=>s+h,0),word.length*count)
        assert.equal(new Set(heights.map((h,i)=>(h+i)%word.length)).size,word.length)
      }
      const pattern=compile(word)
      assert.equal(pattern.actions.reduce((s,a)=>s+a.h,0),pattern.cycle*count)
      const slots=pattern.actions.map(a=>[a.beat,a.from,a.slot])
      const landings=pattern.actions.map(a=>[(a.beat+a.h)%pattern.cycle,a.to,a.toSlot])
      assert.deepEqual(landings.sort(),slots.sort())
      assert.equal(pattern.routes.length,count)
      assert.equal(pattern.stats.occ.length,count+1)
      assert.equal(new Set(pattern.launches.map(a=>a.id)).size,count)
      const shares=[0,0,0]
      let pairs=0
      for(let t=0;t<pattern.cycle;t+=.5){
        const balls=sample(pattern,t)
        const held=balls.filter(b=>b.held).length
        shares[held===0?0:held===count?2:1]+=.5/pattern.cycle
        pairs+=(count-held)*(count-held-1)/4/pattern.cycle
        assert.deepEqual(balls,sample(pattern,t+pattern.cycle))
      }
      shares.forEach((v,j)=>assert.ok(Math.abs(v-pattern.stats.shares[j])<1e-8))
      assert.ok(Math.abs(pairs-pattern.stats.pairs)<1e-8)
      const round=new Round(pattern,150)
      assert.equal(round.notes.length,24)
      for(const note of round.notes){
        const before=sample(pattern,note.t-.01,true)
        const caught=sample(pattern,note.t,true)
        let mask=0
        for(const id of note.ids){
          assert.equal(before[id].held,false)
          assert.equal(caught[id].held,true)
          mask|=1<<caught[id].side
        }
        assert.equal(mask,note.mask)
        round.input(note.t,note.mask)
      }
      assert.equal(round.perfect,24)
      assert.ok(round.cleared)
    }
    assert.ok(words.size>=4)
  })
}
test('all held depends on the selected number of balls',()=>{
  assert.equal(macro(3,5),1)
  assert.equal(macro(5,5),2)
})
test('invalid saved patterns and unsupported ball counts are rejected',()=>{
  for(const word of ['<img>','0000','99999','4544','3'.repeat(100)])assert.throws(()=>compile(word))
  for(const count of [2,8,4.5])assert.throws(()=>generatePattern(count))
})
test('every catch has a playable note, including the sixth and seventh balls',()=>{
  const sound=new Sounds(true),keys=[]
  sound.voice=event=>keys.push(event.key)
  sound.play([0,1,2,3,4,5,6],1,false)
  assert.equal(keys.length,7)
  assert.ok(keys.every(Number.isFinite))
})

test('basic siteswaps produce playable catch packets with the indicated ball count',async()=>{
  const {siteswaps}=await import('../../siteswaps.mjs')
  for(const [count,word] of siteswaps){
    if(count<3)continue
    const pattern=compile(word)
    assert.equal(pattern.count,count,word)
    assert.ok(new Round(pattern).next.t>0,word)
  }
})
