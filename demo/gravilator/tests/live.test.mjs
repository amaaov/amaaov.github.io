import test from 'node:test'
import assert from 'node:assert/strict'
import {preset,inputs,link,validate} from '../patch/graph.mjs'
import {insert,duplicate} from '../patch/objects.mjs'
import {numbers} from '../live/numbers.mjs'
import {convert} from '../language.mjs'

test('typed objects take arguments, use the clock, and patch from a selected socket',()=>{
  const p=preset('531')
  const steps=insert(p,'steps 441',10,20,'jug.height')
  assert.deepEqual(inputs(p).map(b=>b.request),[4,4,1])
  assert.equal(p.nodes[steps].params.values,'441')
  const mix=insert(p,'mixer -1',0,0,steps+'.out')
  const slider=insert(p,'slider 2.5',0,0,mix+'.b')
  link(p,mix+'.out','jug.height')
  assert.deepEqual(inputs(p).map(b=>b.request),[6,6,3])
  const gate=insert(p,'toggle 1',0,0,'jug.height')
  assert.equal(inputs(p)[0].request,10)
  p.nodes[gate].params.on=0
  assert.equal(inputs(p)[0].request,0)
  assert.equal(inputs(p)[0].outputs[slider],2.5)
  const lfo=insert(p,'lfo triangle 4',0,0,'clock.half')
  assert.equal(p.nodes[lfo].params.shape,'Triangle')
  assert.equal(inputs(p)[2].outputs[lfo],5)
  validate(JSON.parse(JSON.stringify(p)))
})

test('incompatible sockets and malformed commands cannot alter the original graph',()=>{
  for(const [text,port] of [['',null],['clock',null],['steps 12x',null],['slider 13',null],
    ['toggle 2',null],['scope 1',null],['random walk 8 bad',null],['scope','clock.beat'],['mixer','jug.actual']]){
    const p=preset('531'),before=structuredClone(p)
    assert.throws(()=>insert(p,text,4,4,port))
    assert.deepEqual(p,before)
  }
})

test('duplicate a group with internal cables and no borrowed destinations',()=>{
  const p=preset('531')
  const first=insert(p,'constant 4',0,0)
  const second=insert(p,'mixer 0',8,8,first+'.out')
  link(p,second+'.out','jug.height')
  const [a,b]=duplicate(p,[first,second])
  assert.ok(p.links.some(c=>c.to===b+'.a'&&c.from===a+'.out'))
  assert.ok(!p.links.some(c=>c.from===b+'.out'))
  p.nodes[first].params.volts=5
  assert.equal(inputs(p)[0].outputs[b],4)
  assert.throws(()=>duplicate(p,['clock']))
})

test('score controls track exact scalar and vector spans in Ruby and Elixir',()=>{
  const ruby='Gravilator.scene(duration: 2, gravity: 9.81) do # 3\n  hand "H1", at: [-0.3, 1, 0]\n  ball :P2, hand: "H1", color: "123456"\n  toss :P2, from: "H1", to: "H1", at: 0, flight: 0.6 # flight: 2\nend'
  for(const text of [ruby,convert(ruby,'elixir')]){
    const tokens=numbers(text)
    assert.deepEqual(tokens.map(t=>text.slice(t.start,t.end)),['2','9.81','-0.3','1','0','0','0.6'])
    assert.equal(tokens.at(-1).key,'flight')
    assert.equal(tokens.at(-1).step,0.01)
    assert.ok(tokens[2].min<0)
    assert.equal(tokens[2].axis,'x')
    assert.equal(tokens[3].axis,'y')
  }
})

test('the live preset puts both gestures on the connected juggler',()=>{
  const p=preset('Live controls')
  const before=inputs(p)[0]
  p.nodes.gate.params.on=1
  p.nodes.slide.params.volts+=1
  const after=inputs(p)[0]
  assert.ok(after.base<before.base)
  assert.equal(after.dwell,before.dwell+5)
})

test('a Slider cannot store a different value from the visible control',()=>{
  assert.throws(()=>insert(preset('531'),'slider 1.234',0,0),/volts/)
  const p=preset('531')
  const id=insert(p,'slider 2.3',0,0)
  assert.equal(p.nodes[id].params.volts,2.3)
})
