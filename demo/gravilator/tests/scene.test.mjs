import test from 'node:test'
import assert from 'node:assert/strict'
import { examples } from '../examples.mjs'
import { compile } from '../compiler.mjs'
import { closestTick, nearest, handAt, pose, flightPoint, observe, sample } from '../model.mjs'

const cascade = examples.Cascade
const near = (x,y) => assert.ok(Math.abs(x-y)<1e-10, x+' differs from '+y)

test('each of the three named balls crosses twice, including catches in the next loop',()=>{
  const scene = compile(cascade)
  assert.equal(scene.props.length,3)
  for(const ball of scene.props) {
    assert.equal(ball.flights.length,2)
    for(const f of ball.flights) {
      assert.notEqual(f.from,f.to)
      const end=(f.at+f.duration)%scene.period
      assert.equal(pose(scene,ball,f.at).held,null)
      assert.equal(pose(scene,ball,end-1).held,null)
      assert.equal(pose(scene,ball,end).held,f.to)
      for(const [u,hand] of [[0,f.from],[1,f.to]]) {
        flightPoint(scene,f,u).forEach((v,i)=>near(v,handAt(scene,hand,u ? end : f.at)[i]))
      }
    }
  }
  const trace = observe(scene)
  assert.deepEqual(trace.counts,{'α':120,'ακ':120,'κ':0})
  assert.equal(sample(trace,40,0).counts.α,6)
  assert.equal(sample(trace,40,20).counts.α,0)
  assert.equal(sample(trace,40,20).balanced,false)
  assert.equal(sample(trace,20,0).balanced,true)
})

test('gravity changes the parabola, preserving bookings',()=>{
  for (const g of [1.62,9.81,15]){
    const scene=compile(cascade.replace('9.81',g))
    const f=scene.props[0].flights[0]
    const [x,y]=flightPoint(scene,f,0.5)
    near(x,-0.13)
    near(y,scene.hands.get(f.from)[1]+g/8)
    assert.equal(observe(scene).counts.α,120)
  }
})

test('tether motion preserves the handle and the radius',()=>{
  const scene=compile(examples.Poi)
  const prop=scene.props[0]
  for(let t=0;t<scene.period;t++){
    const {held,position}=pose(scene,prop,t)
    assert.equal(held,'R')
    near(Math.hypot(...position.map((v,i)=>v-scene.hands.get(held)[i])),0.6)
  }
  assert.equal(observe(scene).counts.κ,scene.period)
})

const base = `Gravilator.scene(duration: 2) do
  hand "R", at: [0.3,1,0]
  hand "L", at: [-0.3,1,0]
  ball "A", hand: "R"
  ball "B", hand: "R"
  toss "A", from: "R", to: "L", at: 0, flight: 0.6
  toss "A", from: "L", to: "R", at: 1, flight: 0.6
end`
const withB=at=>base.replace('end',`  toss "B", from: "R", to: "R", at: ${at}, flight: 0.4
end`)

test('simultaneous arrivals at one hand keep their identities',()=>{
  const s=compile(withB(1.2))
  assert.deepEqual(s.props.map(p=>pose(s,p,159).held),[null,null])
  assert.deepEqual(s.props.map(p=>pose(s,p,160).held),['R','R'])
})

test('reject malformed fields, inconsistent ownership and overlapping flights',()=>{
  for(const [from,to] of [['at: 1','at: 0.5'],['at: 1','at: 1.6'],['at: 1','at: 1.001'],
    ['to: "L"','to: "R"'],['hand: "R"','hand: "L"'],['"B"','"A"'],['duration: 2','duration: 0'],
    ['0.3','Infinity'],['from: "R"','from: "X"'],['toss','drop']]){
    assert.throws(()=>compile(base.replace(from,to)),/Line /)
  }
  assert.throws(()=>compile(''))
})

test('one tick of separation changes an exchange sign, a tie changes only identity',()=>{
  for(const gap of [-1,0,1]){
    const s=compile(withB((60+gap)/100))
    const trace=observe(s)
    assert.equal(trace.signs[59],gap<0?'α':'ακ')
    assert.equal(trace.signs[60],gap>0?'κ':'ακ')
  }
})

test('cascade keeps the three ball centres apart throughout the sampled loop',()=>{
  const s=compile(cascade)
  for(let t=0;t<s.period;t++){
    const points=s.props.map(p=>pose(s,p,t).position)
    for(const [i,p] of points.entries()) for(const q of points.slice(i+1)){
      assert.ok(Math.hypot(...p.map((v,k)=>v-q[k]))>0.1,'collision at tick '+t)
    }
  }
})

test('fixed and moving hands have identical grips but different clearance',()=>{
  const moving=compile(cascade), fixed=compile(examples['Fixed hands'])
  assert.deepEqual(observe(fixed),observe(moving))
  for(let t=0;t<moving.period;t++){
    const grips=s=>s.props.map(p=>pose(s,p,t).held)
    assert.deepEqual(grips(fixed),grips(moving))
  }
  const point=(s,i)=>pose(s,s.props[i],70).position
  const gap=s=>Math.hypot(...point(s,0).map((v,k)=>v-point(s,1)[k]))
  near(gap(fixed),0)
  near(gap(moving),0.26)
})

test('moving hands need strictly alternating events and time to travel',()=>{
  assert.throws(()=>compile(cascade.replace('0.4, flight: 1','0.4, flight: 0.4')),/moving hand/)
  assert.throws(()=>compile(cascade.replace('end','ball "D", hand: "L"\nend')),/fixed hand/)
  assert.throws(()=>compile(examples.Poi.replace('length: 0.6','length: 0')),/length/)
})

test('sampling checks the exact shares at every phase, including the seam',()=>{
  for (const code of Object.values(examples)){
    const trace=observe(compile(code)), n=trace.signs.length
    for(let h=1;h<=n;h++){
      if (n%h) continue
      let all=true
      for(let phase=0;phase<h;phase++){
        const {counts}=sample(trace,h,phase)
        for(const [sign,total] of Object.entries(trace.counts)){
          let hits=0
          for(let t=phase;t<n;t+=h) if(trace.signs[t]===sign) hits++
          assert.equal(counts[sign],hits)
          if (hits*h!==total) all=false
        }
      }
      assert.equal(sample(trace,h,0).balanced,all)
    }
  }
  assert.throws(()=>sample(observe(compile(cascade)),7,0),RangeError)
})

test('nearest pair is measured before projection, including the depth axis',()=>{
  const scene=compile(`Gravilator.scene(duration: 1) do
hand "L", at: [0,1,1]
hand "R", at: [0,1,0]
ball "A", hand: "L"
ball "B", hand: "R"
ball "C", hand: "R"
toss "C", from: "R", to: "R", at: 0, flight: 0.8
end`)
  near(nearest(scene,40).distance,9.81*0.8**2/8)
  const t=closestTick(scene)
  assert.deepEqual(nearest(scene,t),{tick:0,pair:'B + C',distance:0})
  assert.equal(nearest(compile(examples.Toss),0),null)
  assert.equal(closestTick(compile(examples.Toss)),0)
  const fixed=compile(examples['Fixed hands'])
  near(nearest(fixed,closestTick(fixed)).distance,0)
  const moving=compile(cascade)
  assert.ok(nearest(moving,closestTick(moving)).distance>0.24)
})

test('offset changes reuse neither modified results nor stale custom observations',()=>{
  const trace=observe(compile(cascade))
  sample(trace,40,0).counts.α=-1
  assert.equal(sample(trace,40,0).counts.α,6)
  const signs=['α','κ']
  assert.equal(sample({signs},2,0).balanced,false)
  signs[0]='κ'
  assert.equal(sample({signs},2,0).balanced,true)
})
