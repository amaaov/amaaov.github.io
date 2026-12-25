import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples,descriptions} from '../examples.mjs'
import {pose,handAt,observe} from '../model.mjs'
import {world} from '../space/world.mjs'
import {generate} from '../generate/score.mjs'
import {turnAt} from '../spin.mjs'
import {add} from '../space/camera.mjs'

const library=Object.keys(examples).filter(name=>descriptions[name].family==='Body turns')
const close=(v,w,eps=1e-8)=>assert.ok(Math.hypot(...add(v,w,-1))<eps,v+' != '+w)
test('closed no-beats repeat, free pendulums still need an initial-state reset',()=>{
  assert.equal(compile(examples['Poi 3 · backward cascade']).finite,false)
  assert.equal(compile(examples['Inverted drop']).finite,true)
})

test('pirouette changes the body-relative plane without reversing the three poi',()=>{
  const s=compile(examples['Poi 3 · pirouette · backward to forward'])
  const flights=s.props.flatMap(p=>p.flights).sort((a,b)=>a.at-b.at)
  assert.equal(flights.length,36)
  const directions=['backward','sideways','forward','sideways']
  for(const [i,direction] of directions.entries()){
    const stage=flights.slice(9*i,9*i+6)
    assert.ok(stage.every(f=>f.direction===direction))
    assert.equal(new Set(stage.map(f=>f.duration)).size,1+i%2)
  }
  for(const p of s.props){
    for(let t=0;t<s.period;t++){
      assert.ok(turnAt(p,t+1,s.period)<turnAt(p,t,s.period))
      const q=pose(s,p,t),r=add(q.position,q.handle,-1)
      assert.ok(Math.abs(r[0])<1e-8)
      assert.ok(Math.abs(Math.hypot(...r)-p.length)<1e-8)
    }
  }
  for(const id of s.hands.keys()){
    // Compare matched release instants. During the drive, world-space
    // cord acceleration shifts each hand away from its rest orbit.
    const t=flights.find(f=>f.from===id).at
    const [x,y,z]=handAt(s,id,t)
    close(handAt(s,id,t+s.period/2),[-x,y,-z])
  }
})

test('turns close and throws meet moving grips while airborne centres obey gravity',()=>{
  assert.ok(library.length>0)
  for(const name of library){
    const s=compile(examples[name]),w=world(s)
    assert.equal(s.finite,false,name)
    const last=w.frame(s.period)
    w.frame(0).forEach((item,i)=>close(item.position,last[i].position))
    for(const p of s.props)for(const f of p.flights){
      const grip=t=>{const q=pose(s,p,t);return q.handle??q.position}
      close(grip(f.at),handAt(s,f.from,f.at))
      const end=(f.at+f.duration)%s.period
      close(grip(end),handAt(s,f.to,end))
      for(const t of [f.at,end]){
        const v=dt=>add(grip(t+dt),grip(t),-1).map(x=>100*x/dt)
        close(v(0.0001),v(-0.0001),0.0001)
      }
      const center=u=>{
        const q=pose(s,p,(f.at+u*f.duration)%s.period)
        return p.controlled?add(q.position,q.handle).map(x=>x/2):q.position
      }
      const mid=add(center(0),center(1)).map(x=>x/2)
      close(center(0.5),add(mid,[0,s.gravity*(f.duration/100)**2/8,0]))
    }
  }
})

test('front and back flips invert the performer in opposite senses during a flash',()=>{
  for(const move of ['frontflip','backflip']){
    const s=compile(examples['Ball 3 · flash · '+move]),w=world(s)
    const sign=move==='frontflip'?-1:1
    const head=t=>w.frame(t).find(x=>x.type==='head').position
    const a=100*s.options.begin,d=100*s.options.span
    assert.ok(head(a+d/4)[2]*sign>0)
    assert.ok(head(a+d/2)[1]<head(a)[1])
    assert.ok(observe(s).signs.slice(a,a+d).every(x=>x==='α'))
  }
})

test('all four prop families have both kinds of turns and flashes',()=>{
  for(const kind of ['Ball','Ring','Club','Poi']){
    const scores=library.filter(n=>n.startsWith(kind+' 3 · '))
    for(const move of ['cascade · frontflip','cascade · backflip','flash · frontflip','flash · backflip','flash · pirouette','cascade · pirouette']){
      assert.ok(scores.some(name=>name.includes(move)))
    }
    const half=compile(examples[scores.find(n=>n.includes('cascade · pirouette · 2'))])
    assert.equal(half.performer(half.period/2).heading,180)
    assert.equal(half.performer(half.period).heading,360)
  }
})

test('generator indexes each spin independently, without changing the route',()=>{
  for(const route of library){
    const draw=seed=>generate({pattern:'turn',route,seed:String(seed),spins:['any','-1.5','half']})
    const words=new Set()
    for(let i=1;i<=16;i++){
      const {variations,code,spins}=draw(i)
      assert.equal(variations,16)
      assert.equal(spins[1],-1.5)
      words.add(spins.join(','))
      if(i===1||i===16){
        const s=compile(code)
        assert.deepEqual(s.props.map(p=>p.flights[0].turns),spins)
        assert.equal(s.finite,false)
      }
    }
    assert.equal(words.size,16)
    assert.equal(draw(17).code,draw(1).code)
  }
  assert.throws(()=>generate({pattern:'turn',route:'bad'}),/Choose a body/)
})

test('invalid turn timing, unsupported hands and incomplete body settings are rejected',()=>{
  const code=examples['Ball 3 · flash · backflip']
  assert.throws(()=>compile(code.replace('steps: 2','steps: 4')),/flips/)
  assert.throws(()=>compile(code.replace('span: 0.68','span: 2')),/Fit each/)
  assert.throws(()=>compile(code.replace('steps: 2','facing: 45')),/yaw/)
  assert.throws(()=>compile(examples.Poi.replace('duration:', 'turn: :pirouette, duration:')),/L and R/)
  assert.throws(()=>compile(examples.Cascade.replace('duration:', 'steps: 2, duration:')),/Choose a body/)
  assert.throws(()=>compile(examples.Cascade.replace('duration:', 'turn: :pirouette, duration:')),/circular/)
})

test('each turn uses one of the four schedules checked in Lean',()=>{
  const stage=[88,88,88,88,88,88,84,95,95,102,74,102,74,102,74,84,95,95]
  for(const name of library){
    const s=compile(examples[name]),{steps,begin,span}=s.options
    const flash=name.includes('flash'),staged=steps===4
    const beat=staged?44:46
    const bridge=!flash&&s.options.turn!=='pirouette'
    if(bridge){
      assert.deepEqual([s.period,steps,Math.round(begin*100),100*span],[748,2,289,68])
      for(const start of [289,663])assert.ok(observe(s).signs.slice(start,start+68).every(x=>x==='α'))
    }
    const ticks=bridge?Array.from({length:18},(_,i)=>17+34*(i+(i<9?0:2))):flash?[17,51,85,187,221,255]:
      Array.from({length:staged?36:18},(_,i)=>beat/2+i*beat)
    const flights=s.props.flatMap((p,i)=>p.flights.map(f=>[f.at,i,f.from,f.to,f.duration]))
    flights.sort((a,b)=>a[0]-b[0])
    assert.equal(s.period,bridge?748:flash?340:ticks.length*beat)
    assert.deepEqual(flights,ticks.map((t,i)=>[t,i%3,'LR'[i%2],'RL'[i%2],
      bridge&&i%9<6?68:bridge||flash?136:staged?stage[i%18]:92]))
    if(flash)assert.deepEqual([100*begin,100*span],[85,68])
  }
})
