import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {pose,observe} from '../model.mjs'
import {world,geometry} from '../space/world.mjs'
import {add} from '../space/camera.mjs'
import {rotate} from '../space/geometry.mjs'

const scene=body=>compile('Gravilator.scene(duration: 2) do\n'+body+'\nend')
const grips='hand :L, at: [-0.5, 1, 0]\nhand :R, at: [0.5, 1, 0]\n'
const distance=(a,b)=>Math.hypot(...add(a,b,-1))

test('diabolo travels on a string of constant length between two separate grips',()=>{
  const s=scene(grips+'diabolo :D, hand: :L, other: :R, length: 1.4')
  const w=world(s)
  assert.equal(observe(s).counts.κ,200)
  const xs=new Set()
  for(let t=0;t<=s.period;t++){
    const {position}=pose(s,s.props[0],t)
    xs.add(position[0])
    assert.ok(position[1]<1)
    assert.ok(Math.abs(distance(position,[-0.5,1,0])+distance(position,[0.5,1,0])-1.4)<1e-8)
    const cords=w.frame(t).filter(o=>o.type.startsWith('cord'))
    assert.equal(cords.length,2)
    assert.ok(Math.abs(cords.reduce((n,c)=>n+c.scale[1]*2,0)-1.4)<1e-8)
  }
  assert.ok(xs.size>20)
  for(const other of ['L','missing','R']) assert.throws(()=>scene(grips+'diabolo :D, hand: :L, other: :'+other+', length: 0.9'))
  assert.throws(()=>scene(grips+'diabolo :D, hand: :L, other: :R, length: 1.4\ntoss :D, at: 0, flight: 1, from: :L, to: :L'))
})

test('different materials keep the grip schedule and catches while responding to wind',()=>{
  const midpoints=new Set()
  for(const kind of ['club','ring','scarf','cotton','paper','bubble']){
    const score=grips+kind+' :A, hand: :L\ntoss :A, at: 0, flight: 1, from: :L, to: :L'
    const s=scene(score),wind=scene(score+'\nsource :Fan, type: :wind, position: [-1,1,0], direction: [1,0,0], radius: 3')
    assert.deepEqual(observe(wind),observe(s))
    const at=(s,t)=>pose(s,s.props[0],t).position
    assert.deepEqual(at(wind,0),[-0.5,1,0])
    assert.deepEqual(at(wind,100),[-0.5,1,0])
    midpoints.add(at(s,50)[1])
    if(!['club','ring'].includes(kind)) assert.ok(at(wind,50)[0]>at(s,50)[0])
    const w=world(s),obj=t=>w.frame(t).find(o=>o.id==='A')
    assert.equal(obj(0).type,kind)
    assert.ok(geometry(obj(0).shape).indices.length>0)
    if(kind==='club'||kind==='ring'){
      assert.notDeepEqual(obj(25).rotation,obj(0).rotation)
      assert.deepEqual(obj(150).rotation,obj(0).rotation)
    }
  }
  assert.ok(midpoints.size>=5)
})

test('emitters animate deterministically without entering the grip ledger',()=>{
  for(const type of ['gas','wind','steam','water','rain','shower','radiation','radiator','light','laser','lens']){
    const s=scene('source :A, type: :'+type)
    assert.deepEqual(observe(s).counts,{'∅':200})
    const w=world(s),a=w.frame(0),b=w.frame(40)
    assert.ok(a.some(o=>o.type==='source'),type)
    assert.deepEqual(a,w.frame(0))
    assert.deepEqual(a.map(o=>o.type),b.map(o=>o.type))
    for(const o of b) assert.ok([...o.position,...o.scale,...o.rotation].every(Number.isFinite),type)
    if(!['laser','lens','light'].includes(type)) assert.notDeepEqual(a,b,type)
  }
  for(const bad of ['type: :oops','type: :wind, direction: [0,0,0]','type: :rain, count: 2.5','type: :lens, focus: 0'])
    assert.throws(()=>scene('source :A, '+bad),/Line /)
})

test('a collimated laser bundle crossing a lens converges at its focal point',()=>{
  const w=world(scene(`source :Beam, type: :laser, position: [-2,1,0], direction: [1,0,0], length: 4, radius: 0.1
source :Lens, type: :lens, position: [0,1,0], direction: [1,0,0], radius: 0.2, focus: 1`))
  const rays=w.frame(0).filter(o=>o.type.startsWith('beam')&&o.position[0]>0)
  assert.ok(rays.length>=3)
  for(const ray of rays){
    const vector=rotate(ray.rotation,[0,ray.scale[1],0])
    const atFocus=add(ray.position,vector,(1-ray.position[0])/vector[0])
    assert.ok(distance(atFocus,[1,1,0])<1e-6)
  }
})

test('water forms a continuous gravity-driven jet and emitter visibility disables its effects',()=>{
  const jet=scene('source :Jet, type: :water, direction: [1,0,0], speed: 2, life: 0.6, spread: 0')
  const pieces=world(jet).frame(32).filter(o=>o.effect)
  let previous=[0,1,0]
  for(const piece of pieces){
    const v=rotate(piece.rotation,[0,piece.scale[1],0])
    assert.ok(distance(add(piece.position,v,-1),previous)<1e-8)
    previous=add(piece.position,v)
    assert.ok(Math.abs(previous[1]-(1-jet.gravity*(previous[0]/2)**2/2))<1e-8)
  }
  assert.ok(Math.abs(previous[0]-1.2)<1e-8)
  assert.equal(world(scene('source :Fan, type: :wind, visible: 0')).frame(0).length,0)
})

test('a missed aperture does not block a second lens and edits cannot move the cached emitter',()=>{
  const w=world(scene(`source :Beam, type: :laser, position: [-2,1,0], length: 4
source :High, type: :lens, position: [-1,2,0]
source :Low, type: :lens, position: [0,1,0]`))
  const items=w.frame(0)
  assert.equal(items.filter(o=>o.type.startsWith('beamOut')).length,9)
  items.find(o=>o.type==='source').position=[5,5,5]
  assert.deepEqual(w.frame(0).find(o=>o.type==='source').position,[-2,1,0])
})
