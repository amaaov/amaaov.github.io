import test from 'node:test'
import assert from 'node:assert/strict'
import {compile,chart,Round,sample,mod} from '../engine.mjs'
import {schedules,dwellSweep} from '../data.mjs'
import expected from './expected.json' with {type:'json'}

function fraction(s){const [a,b=1]=s.split('/').map(Number);return a/b}
function close(a,b){assert.ok(Math.abs(a-b)<1e-8, a+' and '+b+' differ')}
const numbers=text=>text?text.split(';').map(fraction):[]
const sorted=list=>list.slice().sort((a,b)=>a-b)

for (const [index,{word}] of schedules.entries()){
  const p=compile(index)
  test(word+' matches the reference fixture',()=>{
    const s=p.stats,x=expected[word]
    assert.equal(p.cycle,+x.protocol_cycle_beats)
    numbers(x.occupancy_shares_exact).forEach((v,i)=>close(v,s.occ[i]))
    assert.equal(p.events.length,+x.capture_packet_count)
    assert.equal(Math.max(0,...p.events.map(e=>e.ids.length)),+x.max_capture_packet)
    assert.equal(s.spans.length,+x.alpha_entry_count)
    const durations=sorted(numbers(x.alpha_bout_lengths_seconds_exact))
    assert.equal(durations.length,s.spans.length)
    sorted(s.spans).forEach((b,i)=>close(.4*b,durations[i]))
    close(s.pairs,fraction(x.airborne_pair_exposure_exact))
    close(s.concentration,fraction(x.release_concentration_exact))
    close(s.shares.reduce((acc,b)=>acc+b,0),1)
  })
  test(word+' has half-open intervals, object conservation and exact wrapping',()=>{
    for(const a of p.actions) {
      if(a.kind==='empty')continue
      const start=sample(p,a.beat)[a.id]
      assert.equal(start.held,a.kind==='hold')
      assert.equal(start.a.from,a.from)
      const caught=sample(p,a.beat+a.flight)[a.id]
      assert.ok(caught.held)
      assert.equal(caught.side,a.to)
      if(a.kind==='throw') assert.equal(sample(p,a.beat+a.flight-.00001)[a.id].held,false)
      assert.equal(sample(p,a.beat+a.h)[a.id].a.from,a.to)
    }
    for(let i=-1;i<=p.cycle*10;i++){
      const state=t=>sample(p,t).map(b=>[b.id,b.held,b.side])
      assert.deepEqual(state(i/10),state(i/10+p.cycle))
    }
    for (const n of chart(p)) {
      const current=sample(p,n.t,true)
      const waiting=sample(p,n.t-.001,true)
      for(const id of n.ids) {
        assert.equal(current[id].held,true)
        assert.ok((1<<current[id].side)&n.mask)
        if(!n.sustain) assert.equal(waiting[id].held,false)
      }
    }
  })
  test(word+' can be cleared at every selectable tempo with both input methods',()=>{
    for(const bpm of [50,75,100,125,150])for(const split of [true,false]){
      const r=new Round(p,bpm)
      if(p.hold){
        r.tick(0,3)
        for(let i=1;i<=8*50;i++)r.tick(i/50,3)
      }else for(const n of r.notes) {
        r.tick(n.t-.3)
        if(split && n.mask===3){r.input(n.t-.02,1);r.input(n.t+.02,2)}
        else r.input(n.t,n.mask)
      }
      assert.equal(r.lives,3)
      assert.equal(r.perfect,r.notes.length)
      assert.equal(r.bestCombo,r.notes.length)
      assert.ok(r.cleared)
    }
  })
  test(word+' expires in normal play but allows recovery in practice',()=>{
    for(const practice of [true,false]){
      const r=new Round(p,75,practice)
      r.tick(100)
      assert.equal(r.cleared,practice)
      assert.equal(r.missed,practice?r.notes.length:3)
      assert.equal(r.score,0)
      assert.ok(r.ended)
    }
  })
}
test('Cascade reproduces the eight reference dwell scenarios',()=>{
  for(const [i,duty] of dwellSweep.entries()){
    const s=compile(0,duty).stats
    close(s.shares[0],[.5,.3,.1,0,0,0,0,0][i])
    assert.equal(s.spans.length/2,duty<.5?3:0)
    s.spans.forEach(span=>close(span*.4,(1-2*duty)*.4))
  }
})
test('Double arrivals require two distinct lanes and one missed packet costs one heart',()=>{
  const r=new Round(compile(5))
  r.input(3.41,1);r.input(3.49,1);r.tick(3.9)
  assert.equal(r.lives,2);assert.equal(r.index,1)
  r.input(9.5,3);assert.equal(r.score,300)
  r.input(15.7,3);assert.equal(r.good,1)
})
test('Early, wrong, valid and late input remain independent of the model clock',()=>{
  const r=new Round(compile(0))
  r.input(2.5,1);r.input(2.52,2)
  assert.equal(r.missed,1);assert.equal(r.lives,2)
  r.input(3.51,1);assert.equal(r.perfect,1)
  r.input(4.05,2);assert.equal(r.missed,2);assert.equal(r.index,2)
  r.input(4.69,2);assert.equal(r.good,1)
  r.tick(6);assert.ok(r.ended&&!r.cleared)
})
test('A held 2 has no releases and needs sustained two-pad input',()=>{
  const r=new Round(compile(4))
  r.tick(0,3);r.tick(.72,1);r.tick(2,3);r.tick(8)
  assert.ok(r.cleared)
  assert.equal(r.good,1);assert.equal(r.missed,1);assert.equal(r.perfect,6)
})
