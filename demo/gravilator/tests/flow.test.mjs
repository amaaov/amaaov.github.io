import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {pose,handAt} from '../model.mjs'
import {spinLabel} from '../spin.mjs'
import {world} from '../space/world.mjs'
import {rotate} from '../space/geometry.mjs'
import {add} from '../space/camera.mjs'
import {generate} from '../generate/score.mjs'

const same=(a,b)=>assert.ok(Math.hypot(...add(a,b,-1))<1e-7,a+' vs '+b)
test('a standard no-beat catches below release and rejects an underpowered drive',()=>{
  const code=examples['Poi 3 · forward cascade']
  const s=compile(code)
  for(const p of s.props)for(const f of p.flights){
    assert.ok(handAt(s,f.to,(f.at+f.duration)%s.period)[1]<handAt(s,f.from,f.at)[1]-0.05)
  }
  assert.throws(()=>compile(code.replace('flight: 0.72','flight: 1.03')),/drive/i)
})

test('53 makes the right-hand brake visible, without a deep isolation or a second reversal',()=>{
  const s=compile(examples['Poi 4 · wallplane 53 · 3 up 5 down'])
  for(const p of s.props)for(const f of p.flights.filter(f=>f.to==='R')){
    const start=f.at+f.duration
    const rates=[]
    for(let i=0;i<f.carry;i++){
      const t=(start+i)%s.period
      const {handle,position}=pose(s,p,t)
      assert.ok(handle[1]>0.85)
      const cord=add(position,handle,-1)
      const next=pose(s,p,(t+0.001)%s.period)
      const v=add(next.position,next.handle,-1)
      rates.push(Math.sign(cord[0]*v[1]-cord[1]*v[0]))
      assert.match(spinLabel(s,p,t),/reversal/)
    }
    assert.ok(rates.indexOf(-1)>=5)
    assert.equal(rates.lastIndexOf(1)+1,rates.indexOf(-1))
  }
})

test('petals count radial maxima in the rendered geometry and keep the grip attached',()=>{
  for(const kind of ['poi','club','ring','pipe'])for(const spin of ['inspin','antispin']){
    const options={pattern:'petals',kind,spin,petals:5,seed:'12'}
    const {code}=generate(options)
    assert.equal(generate(options).code,code)
    const s=compile(code),p=s.props[0],w=world(s)
    assert.equal(p.kind,kind)
    assert.match(spinLabel(s,p,0),new RegExp(spin+' · 5 petals'))
    const radii=[]
    for(let t=0;t<s.period;t++){
      const {position,handle}=pose(s,p,t)
      same(handle,handAt(s,p.hand,t))
      const item=w.frame(t).find(x=>x.type===kind)
      if(kind!=='poi')same(handle,add(item.position,rotate(item.rotation,[0,-p.lever,0])))
      radii.push(Math.hypot(...add(position,s.hands.get(p.hand),-1)))
    }
    assert.equal(radii.filter((x,i)=>x>radii.at(i-1)&&x>=radii[(i+1)%s.period]).length,5)
    same(pose(s,p,0).position,pose(s,p,s.period).position)
  }
})

test('hand keyframes determine both sides of a crossing flight, including the seam',()=>{
  const code=`Gravilator.scene(duration: 2, turn: :still) do
  hand :L, at: [-0.3,1.3,-0.3]
  hand :R, at: [0.3,1.3,-0.3]
  grip :L, at: 0.5, position: [0.2,1.5,-0.3]
  grip :R, at: 1.5, position: [-0.2,1.3,-0.4]
  ball :A, hand: :L
  toss :A, from: :L, to: :R, at: 0.5, flight: 1
  toss :A, from: :R, to: :L, at: 1.7, flight: 0.5
end`
  const s=compile(code),p=s.props[0]
  same(pose(s,p,50).position,[0.2,1.5,-0.3])
  same(pose(s,p,150).position,[-0.2,1.3,-0.4])
  same(pose(s,p,100).position,[0,1.4+9.81/8,-0.35])
  same(pose(s,p,0).position,pose(s,p,s.period).position)
  assert.throws(()=>compile(code.replace('at: 0.5, position','at: 0, position')),/grip/i)
})

test('earlier and later catches change dwell while the throw clock stays fixed',()=>{
  for(const route of ['3','53','53h']){
    const draws=['early','normal','late'].map(timing=>compile(generate({pattern:'cascade',timing,route,seed:'2'}).code))
    const [early,normal,late]=draws.map(s=>s.props[0].flights[0])
    assert.equal(early.at,late.at)
    assert.ok(early.carry>normal.carry&&normal.carry>late.carry)
    assert.ok(early.duration<normal.duration&&normal.duration<late.duration)
    for(const id of ['L','R']){
      const heights=draws.map(s=>{
        const f=s.props[0].flights.find(f=>f.to===id)
        return handAt(s,id,(f.at+f.duration)%s.period)[1]
      })
      assert.ok(heights[0]>heights[1]&&heights[1]>heights[2])
    }
    if(route==='53')for(const s of draws)for(const p of s.props)
      for(const f of p.flights)assert.equal(f.reversal,false)
  }
})

test('hand studies close with one prop per hand, separated centres and reachable wrists',async()=>{
  const {gestures}=await import('../hand-examples.mjs')
  for(const route of gestures.keys())for(const seed of ['1','2','3']){
    const {code}=generate({pattern:'hands',route,seed})
    const s=compile(code)
    for(const p of s.props)same(pose(s,p,0).position,pose(s,p,s.period).position)
    for(let t=0;t<s.period;t+=0.5){
      const objects=s.props.map(p=>pose(s,p,t))
      for(const [i,o] of objects.entries())for(const q of objects.slice(i+1))
        assert.ok(Math.hypot(...add(o.position,q.position,-1))>0.09,route)
      for(const [id,x] of [['L',-0.189],['R',0.189]]){
        assert.ok(objects.filter(o=>o.held===id).length<=1)
        assert.ok(Math.hypot(...add(handAt(s,id,t),s.performer(t).upper([x,1.465,0]),-1))<0.7,route)
      }
    }
  }
})

test('drive demand accounts for gravity and length at the same dwell',()=>{
  const code=examples['Poi 3 · forward cascade'].replaceAll('max_drive: 150','max_drive: 45')
  assert.doesNotThrow(()=>compile(code))
  assert.throws(()=>compile(code.replace('duration:', 'gravity: 1, duration:')),/Drive needs/)
  assert.throws(()=>compile(code.replace('length: 0.36','length: 0.72')),/Drive needs/)
  assert.throws(()=>compile(examples.Poi.replace('length:', 'max_drive: 45, length:')),/drive limit/)
})

test('the wrist keeps travelling through intermediate grip keys',()=>{
  const s=compile(`Gravilator.scene(duration: 3) do
  hand :H, at: [0,1,0]
  grip :H, at: 1, position: [1,1,0]
  grip :H, at: 2, position: [2,1,0]
  ball :P, hand: :H
end`)
  const v=(handAt(s,'H',100.01)[0]-handAt(s,'H',99.99)[0])*5000
  assert.ok(Math.abs(v-1)<0.001)
})

test('a no-beat cannot catch a second poi before releasing the first',()=>{
  const code=examples['Poi 3 · forward cascade']
  assert.throws(()=>compile(code.replace('flight: 0.72','flight: 0.35')),/alternate|release/i)
})

test('the three-ball crossing changes top arm, while the weave stays in the hands',()=>{
  const mills=compile(examples['Mills Mess'])
  const order=t=>{
    const [x,y]=handAt(mills,'L',t),[a,b]=handAt(mills,'R',t)
    return [Math.sign(x-a),Math.sign(y-b)]
  }
  assert.deepEqual(order(0),[1,1])
  assert.deepEqual(order(42),[-1,0])
  assert.deepEqual(order(126),[1,-1])
  const s=compile(examples['Three-beat poi weave'])
  for(const p of s.props){
    const first=pose(s,p,0)
    assert.equal(p.flights.length,0)
    assert.equal(pose(s,p,s.period).phase-first.phase,3)
    assert.match(spinLabel(s,p,42),/moving hand/)
    assert.ok(handAt(s,p.hand,0)[0]*handAt(s,p.hand,s.period/2)[0]<0)
  }
})

test('all body-turn templates can be reached with a repeatable sequence draw',async()=>{
  const {bodyTurns}=await import('../turn-examples.mjs')
  for(const [i,t] of bodyTurns.entries()){
    const draw=generate({pattern:'turn',route:'any',seed:String(8*i+1)})
    assert.equal(draw.variations,8*bodyTurns.length)
    assert.equal(draw.code,generate({pattern:'turn',route:t.name,seed:'1'}).code)
  }
})
