import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from '../examples.mjs'
import {compile} from '../compiler.mjs'
import {observe,pose,handAt,nearest} from '../model.mjs'
import {world} from '../space/world.mjs'

const names=['Stand then cascade','Cascade while rising','Foot lift to cascade']
const dist=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]))
const build=(i,s='mat')=>compile(examples[names[i]].replace('floor: :mat','floor: :'+s))

test('full drops settle before pickups and all three return to alternating catches',()=>{
  for(const [i,name] of names.entries()){
    assert.ok(examples[name],name)
    const s=build(i),trace=observe(s)
    assert.equal(world(s).floor,0)
    assert.equal(trace.signs[470],'α')
    for(const p of s.props){
      assert.equal(pose(s,p,470).support,'floor')
      assert.equal(pose(s,p,470).held,null)
      assert.equal(pose(s,p,470).position[1],p.options.radius)
      assert.ok(dist(pose(s,p,0).position,pose(s,p,s.period).position)<1e-8)
    }
    for(let k=0;k<9;k++){
      const p=s.props[k%3],t=840+k*40
      assert.equal(pose(s,p,t-1).held,k%2?'R':'L')
      assert.equal(pose(s,p,t).held,null)
      assert.equal(pose(s,p,(t+80)%s.period).held,k%2?'L':'R')
    }
    const shoulder=t=>s.performer(t).shoulder('L')[1]
    assert.ok(shoulder(580)<0.7)
    assert.equal(shoulder(840)<1.4,i===1)
  }
})

test('the feet guide, scoop and launch C into the left hand',()=>{
  const s=build(2),c=s.props[2],at=t=>pose(s,c,t)
  assert.equal(at(725).support,'L foot')
  assert.equal(at(780).held,'R foot')
  assert.equal(at(800).held,null)
  assert.equal(at(880).held,'L')
  assert.ok(at(840).position[1]>1.45)
  assert.ok(at(750).position[0]>at(710).position[0])
  const v=(t,d)=>at(t).position.map((x,j)=>(at(t+d).position[j]-x)*100/d)
  for(const t of [800,880])assert.ok(dist(v(t,-0.001),v(t,0.001))<0.01)
})

test('floor response changes impact, preserves ball identity and rejoins the same throw',()=>{
  const heights=['mat','spring','viscous'].map(floor=>{
    const s=build(0,floor),a=s.props[0]
    assert.equal(pose(s,a,470).support,'floor')
    assert.equal(pose(s,a,840).held,null)
    return pose(s,a,340).position[1]
  })
  assert.ok(heights[2]>heights[0])
  const s=build(0,'spring')
  assert.ok(pose(s,s.props[0],350).position[1]>0.12)
})

test('recovery paths keep reach, ball clearance and continuous positions including the seam',()=>{
  for(let i=0;i<3;i++)for(const floor of ['mat','spring','viscous']){
    const s=build(i,floor)
    let reach=0,clearance=Infinity,jump=0,prev
    for(let k=0;k<=s.period*2;k++){
      const t=k/2,b=s.performer(t)
      const points=s.props.map(p=>pose(s,p,t).position)
      clearance=Math.min(clearance,nearest(s,t).distance)
      for(const id of ['L','R']){
        const hand=handAt(s,id,t)
        reach=Math.max(reach,dist(b.shoulder(id),hand))
        points.push(hand)
      }
      if(prev)points.forEach((v,j)=>jump=Math.max(jump,dist(v,prev[j])))
      prev=points
    }
    assert.ok(reach<=0.7&&clearance>=0.112&&jump<0.05,JSON.stringify({i,floor,reach,clearance,jump}))
  }
})

test('the scoop rises without dipping before launch and the receiving leg stays in reach',()=>{
  const s=build(2)
  let height=0
  for(let t=775;t<=800;t+=0.25){
    const body=s.performer(t),shoe=body.shoe('R')
    assert.ok(shoe[1]>=height,'toe dips at '+t)
    const ankle=[shoe[0],shoe[1]+0.041,shoe[2]+0.065]
    assert.ok(dist(body.place([0.126,1,0]),ankle)<=0.9,'leg at '+t)
    height=shoe[1]
  }
})

test('the foot return clears the first hand toss at the edge of the catch range',()=>{
  const s=compile(examples[names[2]].replace('-0.34, 1.18, -0.45','-0.31, 1.15, -0.42'))
  for(let t=840;t<=880;t+=0.1)assert.ok(nearest(s,t).distance>=0.112)
})

test('recovery errors explain incompatible edits and ordinary scores keep their own floor',()=>{
  const code=examples[names[0]]
  assert.throws(()=>compile(code.replace('12,','11,')),/12 s/)
  assert.throws(()=>compile(code.replace('-0.34','-0.42')),/catches/)
  assert.throws(()=>compile(code.replace('recovery: :stand, ','')),/Choose a recovery/)
  assert.throws(()=>compile(code.replace('floor: :mat','floor: :stone')),/mat or spring/)
  assert.throws(()=>compile(code.replace('turn: :still','turn: :still, contacts: 1')),/collisions/)
})
