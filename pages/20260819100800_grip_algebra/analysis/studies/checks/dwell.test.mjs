import test from 'node:test'
import assert from 'node:assert/strict'
import { scheduleEvents } from '../../../siteswap.js'
import { occupancyProfile } from '../../../../../demo/holding_calculator/occupancy.mjs'
import { profile, cycleKey, census, dwellTicks, pairTicks } from './dwell.mjs'

test('the 423 lesson and the written word disagree even about visiting all-free',()=>{
  const a=profile('423'), b=profile('(4,2)(4x,2)*')
  assert.deepEqual(a.cells,[[0,1],[1,2],[1,1]])
  assert.deepEqual(b.cells,[[1,1],[1,2],[1,1],[1,2],[1,1],[1,2],[1,1],[1,2]])
  assert.equal(occupancyProfile('423').measure(.25).distribution.at(-1),1/6)
  assert.equal(occupancyProfile('(4,2)(4x,2)*').measure(.25).distribution.at(-1),0)
})

test('shifting a retained two between hands leaves the labelled bits unchanged',()=>{
  const a=profile('42'), b=profile('[42]0')
  assert.deepEqual(a.cells,b.cells)
  // The scheduler assigns the permanent hold index 1 in a and 2 in b.
  assert.deepEqual(a.bits,[b.bits[0],b.bits[2],b.bits[1]])
  const goal=profile('(4,2)(4x,2)*')
  assert.equal(a.count,goal.count)
  assert.ok(a.bits.some(track=>track.every(Boolean)))
  assert.ok(!goal.bits.some(track=>track.every(Boolean)))
  assert.notDeepEqual(a.holds,b.holds)
  assert.notEqual(a.route,b.route)
  assert.notEqual(a.live,b.live)
})

test('a minimum flight time can split the same count trace',()=>{
  const [shower,descending,columns]=['51','531','441'].map(profile)
  assert.equal(shower.count,descending.count)
  assert.notEqual(shower.clipped,descending.clipped)
  assert.equal(descending.clipped,columns.clipped)
  assert.notEqual(descending.route,columns.route)
  assert.equal(scheduleEvents('531').cycleLength,6)
  assert.equal(scheduleEvents('441').cycleLength,18)
})

test('reduce repetition and phase, preserving time direction and beat boundaries',()=>{
  assert.equal(cycleKey([2,1,2,1]),cycleKey([1,2]))
  assert.notEqual(cycleKey([1,2,3]),cycleKey([3,2,1]))
  assert.notEqual(cycleKey([[0,1]]),cycleKey([[1,0]]))
  assert.equal(profile('[43]14').route,profile('4[34]1').route)
  assert.equal(census(['3','333','441','531'].map(profile)).routes,3)
})

test('extend the same short observation to a feasible long dwell',()=>{
  const a=profile('423'), b=profile('(4,2)(4x,2)*')
  assert.notEqual(a.sign,b.sign)
  assert.equal(a.longSign,b.longSign)
  assert.notEqual(a.longCount,b.longCount)
  assert.equal(profile('51').longCount,null)
})

test('a packet splits the same short signs at longer dwell, with no change in mean',()=>{
  const a=profile('423'), b=profile('[43]20')
  assert.equal(b.route,profile('20[43]').route)
  assert.equal(a.sign,b.sign)
  assert.notEqual(a.count,b.count)
  assert.notEqual(a.longSign,b.longSign)
  const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,`${x} vs ${y}`)
  for(const [word,packet] of [['423',false],['[43]20',true],['42',false],['(4,2)(4x,2)*',false]]){
    const calc=occupancyProfile(word), {cells}=profile(word)
    for(let i=0;i<=40;i++){
      const d=i/20, m=calc.measure(d/2)
      const ticks=dwellTicks(cells,i)
      for(let q=0;q<=3;q++)close(m.distribution[3-q],ticks.filter(v=>v===q).length/ticks.length)
      for(const [j,q] of ticks.entries()){
        const t=(j+.5)/20
        assert.equal(q,3-m.segments.find(s=>s.start<=t&&t<s.end).unheld)
      }
      if(word==='423'||packet){
        close(3-m.average,(2+2*d)/3)
        close(m.a,Math.max(1-d,0)/3)
        close(m.k,packet?Math.max(d-1,0)/3:0)
        if(d<=1)close(m.distribution[2],2/3)
      }
    }
  }
})

test('unequal catch advances separate the roles of the four and the three',()=>{
  const beat=20
  for(const word of ['423','[43]20']){
    const {events}=scheduleEvents(word,true,2)
    const launches=events.filter(e=>e.beat>=0&&!e.hold)
    assert.equal(launches.length,2)
    for(let four=0;four<=2*beat;four++)for(let three=0;three<=2*beat;three++){
      const q=Array(3*beat).fill(3)
      for(const event of launches){
        const flight=event.height*beat-(event.height===4?four:three)
        for(let t=0;t<flight;t++)q[(event.beat*beat+t)%q.length]--
      }
      const packet=word==='[43]20'
      assert.deepEqual(pairTicks(packet,four,three),q)
      const empty=Math.max(0,Math.min(beat-four,packet?3*beat-three:2*beat-three))
      const full=packet?Math.max(0,Math.min(four-beat,three)):0
      assert.equal(q.reduce((a,b)=>a+b),2*beat+three+four)
      for(const [t,count] of q.entries()){
        assert.equal(count===0,t<empty)
        assert.equal(count===3,t>=3*beat-full)
      }
    }
  }
})
