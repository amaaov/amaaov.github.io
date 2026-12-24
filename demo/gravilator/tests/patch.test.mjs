import test from 'node:test'
import assert from 'node:assert/strict'
import {preset, presets, make, link, validate, inputs} from '../patch/graph.mjs'
import {generate, choose, signal} from '../patch/engine.mjs'
import {compile} from '../compiler.mjs'
import {pose,observe} from '../model.mjs'

test('the queue, names and hand phase can close on different beats',()=>{
  const cascade=generate(preset('Cascade'))
  assert.deepEqual(cascade.word,[3])
  assert.equal(cascade.named,3)
  assert.equal(cascade.beats.length,6)
  assert.equal(cascade.scene.props.length,3)
  assert.equal(cascade.scene.period,240)
  assert.deepEqual(generate(preset('Flash')).word,[5,5,5,0,0])
  assert.deepEqual(generate(preset('531')).word,[5,3,1])
})

test('fixed inventory bends toward available destinations and forces empty slots to rest',()=>{
  assert.equal(choose([0,2,null,1],3,'Nearest'),2)
  assert.equal(choose([0,2,null,1],3,'Higher'),4)
  assert.equal(choose([0,2,null,1],3,'Lower'),2)
  assert.equal(choose([null,2,null,1],3,'Lower'),0)
  for(const name of presets){
    const result=generate(preset(name))
    const {word,scene}=result
    assert.equal(new Set(word.map((h,i)=>(h+i)%word.length)).size,word.length)
    assert.equal(word.reduce((a,b)=>a+b),scene.props.length*word.length)
    assert.deepEqual(observe(compile(result.code)),observe(scene))
    for(const beat of result.beats){
      if(!beat.thrown) continue
      const prop=scene.props[beat.id]
      assert.equal(pose(scene,prop,beat.at).held,null)
      assert.equal(pose(scene,prop,(beat.at+beat.flight)%scene.period).held,beat.to)
    }
  }
})

test('swing uses all intervening intervals, including at the seam',()=>{
  const p=preset('Cascade')
  p.nodes.clock.params.swing=50
  p.nodes.jug.params.dwell=30
  const {beats,scene}=generate(p)
  assert.deepEqual(beats.map(b=>b.at),[0,60,80,140,160,220])
  assert.deepEqual(beats.map(b=>b.flight),[116,76,116,76,116,76])
  assert.deepEqual(observe(scene).heldTicks,[108,120,12,0])
  assert.deepEqual(observe(scene).counts,{'α':108,'ακ':132,'κ':0})
})

test('a held two has no release pulse and distinct gates retain their labels',()=>{
  const p=preset('Cascade')
  p.nodes.jug.params.balls=2
  p.nodes.steps.params.values='2'
  const held=generate(p)
  assert.equal(signal(held,'Held',0),10)
  assert.equal(signal(held,'Sign',0),10)
  assert.equal(signal(generate(preset('531')),'Sign',0),5)
  assert.equal(signal(held,'Release R',0),0)
  p.nodes.jug.params.twos='Throw'
  const tossed=generate(p)
  assert.equal(signal(tossed,'Release R',0),10)
  assert.equal(signal(tossed,'Ball A',0),0)
  assert.equal(signal(tossed,'Ball B',0),10)
  assert.equal(signal(tossed,'Catch R',tossed.beats[0].flight),10)
})

test('cables replace an input, support fan-out and gain, and reject cycles and wrong port types',()=>{
  const p=preset('531')
  p.nodes.mix=make('Mixer',0,0)
  link(p,'steps.out','mix.a',0.5)
  link(p,'mix.out','jug.height')
  assert.equal(inputs(p)[0].request,3)
  assert.equal(p.links.filter(c=>c.to==='jug.height').length,1)
  assert.throws(()=>link(p,'mix.out','mix.b'),/cycle/)
  assert.throws(()=>link(p,'mix.out','jug.clock'),/clock/i)
  assert.throws(()=>link(p,'missing.out','mix.a'))
  validate(p)
  assert.deepEqual(generate(p).beats,generate(JSON.parse(JSON.stringify(p))).beats)
  p.nodes.clock.params.bpm=0
  assert.throws(()=>validate(p))
})

test('clock dividers sum swung gaps before the next trigger',()=>{
  const p=preset('Swing lab')
  link(p,'clock.half','jug.clock')
  assert.deepEqual(generate(p).beats.map(b=>b.length),Array(6).fill(80))
  link(p,'clock.third','jug.clock')
  assert.deepEqual(generate(p).beats.map(b=>b.length),[136,104,136,104,136,104])
})

test('generator modes, fallbacks and routing are explicit',()=>{
  const p=preset('531')
  p.nodes.steps.params.order='Reverse'
  assert.deepEqual(inputs(p).map(x=>x.request),[1,3,5])
  p.nodes.steps.params.order='Route'
  p.nodes.steps.params.route='442'
  assert.throws(()=>generate(p),/cells/)
  p.nodes.steps=make('LFO',0,0,{period:4,shape:'Ramp'})
  assert.deepEqual(inputs(p).map(x=>x.request),[0,3,5])
  p.links=p.links.filter(c=>c.to!=='steps.clock')
  assert.deepEqual(inputs(p).map(x=>x.request),[0,0,0])
  p.nodes.steps=make('Constant',0,0,{volts:6})
  link(p,'steps.out','jug.height',-1)
  assert.deepEqual(inputs(p).map(x=>x.request),[0,0,0])
  p.nodes.jug.params.ceiling=2
  assert.throws(()=>generate(p),/ceiling/)
  p.nodes.jug.params.ceiling=4
  p.nodes.clock.params.window=31
  p.nodes.clock.params.bpm=60
  assert.throws(()=>generate(p),/60 s/)
  assert.throws(()=>link(p,'jug.grip','jug.tempo'),/scope/)
  assert.throws(()=>link(p,'steps.out','jug.tempo',30),/gain/)
})

test('bending, hand gates, rests and nonzero loop offsets',()=>{
  const p=preset('Flash')
  p.nodes.steps.params.values='5'
  const r=generate(p)
  assert.equal(signal(r,'Bent',r.beats[3].at),10)
  assert.equal(signal(r,'Loop',0),10)
  assert.equal(signal(r,'Loop',1),0)
  assert.equal(signal(r,'Ball F',12),0)
  assert.equal(signal(r,'Hold L',r.beats[0].flight),10)
  assert.equal(signal(r,'Hold R',r.beats[0].flight),0)
})

test('a later release can have an earlier catch, with the same throw word',()=>{
  const r=generate(preset('Early catch'))
  assert.deepEqual(r.word,[3,3])
  assert.deepEqual(r.beats.map(b=>b.flight),[116,48,116,48,116,48])
  assert.equal(signal(r,'Catch R',8),10)
  assert.equal(signal(r,'Catch L',36),10)
  assert.equal(observe(r.scene).counts.α,24)
})

test('the active cell follows route, direction and divided clocks, even for equal heights',()=>{
  const p=preset('Patched 441')
  const positions=()=>inputs(p).map(b=>b.cells.steps)
  assert.deepEqual(positions(),[1,4,3])
  p.nodes.steps.params.order='Reverse'
  assert.deepEqual(positions(),[4,3,2])
  link(p,'clock.half','steps.clock')
  assert.deepEqual(positions(),[4,4,3])
})
