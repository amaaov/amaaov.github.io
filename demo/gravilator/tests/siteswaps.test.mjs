import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults} from '../space/properties.mjs'
import {siteswaps} from '../../siteswaps.mjs'
import {scheduleEvents} from '../../../pages/20260819100800_grip_algebra/siteswap.js'
import {occupancyProfile} from '../../holding_calculator/occupancy.mjs'
import {compile} from '../compiler.mjs'
import {observe,pose,nearest,closestTick} from '../model.mjs'
import {descriptions,examples} from '../examples.mjs'
import {presets,preset} from '../patch/graph.mjs'
import {generate} from '../patch/engine.mjs'

const patterns=Object.entries(descriptions).filter(([,d])=>d.word)

// Compare beats including rests, hands, simultaneous packets and holds.
// Forget label permutations, the starting hand, phase and repeated periods.
function signature(events,cycle){
  const frames=Array.from({length:cycle},()=>[[],[]])
  for(const e of events) frames[e.beat][e.fromHand].push([e.height,e.toHand!==e.fromHand])
  const keys=frames.map(pair=>pair.map(lane=>JSON.stringify(lane.sort())))
  const n=keys.findIndex((_,i)=>i>0&&cycle%i===0&&keys.every((k,j)=>String(k)===String(keys[j%i])))
  const unit=n<0?keys:keys.slice(0,n)
  return unit.flatMap((_,i)=>{
    const rotated=unit.slice(i).concat(unit.slice(0,i))
    return [JSON.stringify(rotated),JSON.stringify(rotated.map(([a,b])=>[b,a]))]
  }).sort()[0]
}

test('the library includes basic solo siteswaps once, reusing the original cascade',()=>{
  const words=patterns.map(([,d])=>d.word)
  assert.deepEqual([...words].sort(),siteswaps.map(([,word])=>word).sort())
  for(const [count,word] of siteswaps) assert.equal(scheduleEvents(word).ballCount,count,word)
  for(const word of ['1','02','2','300','40','31','330','501','3','51','423','441','531','55500','(4,2x)*',
    '(4,4)(4,0)','[44]040','4','(4,4)','53','534','552','633','642','53444','(4x,2)*','(6x,4)*','645','5','97531','6','7'])
    assert.ok(words.includes(word),'missing '+word)
  assert.equal(descriptions.Cascade.word,'3')
  const seen=new Map()
  for(const [name,{word}] of patterns){
    const {events,cycleLength}=scheduleEvents(word,true,100)
    const key=signature(events.filter(e=>e.beat>=0&&e.beat<cycleLength),cycleLength)
    assert.ok(!seen.has(key),name+' repeats '+seen.get(key))
    seen.set(key,name)
  }
})

test('compiled throws, landings, identities and time held agree across the loop seam',()=>{
  for(const [name,{word}] of patterns){
    const scene=compile(examples[name])
    const {events,ballCount,cycleLength}=scheduleEvents(word,true,100)
    const step=scene.period/cycleLength
    assert.equal(scene.props.length,ballCount,name)
    assert.ok(Number.isInteger(step/2),name)
    const loop=events.filter(e=>e.beat>=0&&e.beat<cycleLength)
    assert.equal(scene.props.flatMap(p=>p.flights).length,loop.filter(e=>!e.hold).length,name)
    const hands=word==='3'?['R','L']:['L','R']
    for(const e of loop){
      const prop=scene.props[e.ball], at=e.beat*step
      if(e.hold){
        for(let i=0;i<2*step;i++) assert.equal(pose(scene,prop,(at+i)%scene.period).held,hands[e.fromHand],name)
        continue
      }
      const f=prop.flights.find(f=>f.at===at)
      assert.deepEqual([f.from,f.to,f.duration],[hands[e.fromHand],hands[e.toHand],(e.height-0.5)*step],name)
      assert.equal(pose(scene,prop,(at+f.duration)%scene.period).held,f.to,name)
    }
    const distribution=occupancyProfile(word).measure(0.25).distribution
    assert.deepEqual(observe(scene).heldTicks,distribution.map(x=>Math.round(x*scene.period)).reverse(),name)
    if(ballCount===1) continue
    const distance=nearest(scene,closestTick(scene)).distance
    assert.ok(distance>=(scene.props[0].options.radius??defaults.radius)*2,name+' clearance '+distance)
  }
})

test('different routes can have the same complete holding trace',()=>{
  const traces=new Map()
  for(const [name,{word}] of patterns) traces.set(word,observe(compile(examples[name])).signs.join(','))
  assert.equal(new Set(traces.values()).size,44)
  assert.equal(traces.get('51'),traces.get('531'))
})

test('basic step presets reproduce their requested heights without bending',()=>{
  for(const [, {word}] of patterns){
    if(!/^\d+$/.test(word)||['3','55500','441','7'].includes(word)) continue
    assert.ok(presets.includes(word),word)
    assert.equal(generate(preset(word)).word.join(''),word)
  }
})
