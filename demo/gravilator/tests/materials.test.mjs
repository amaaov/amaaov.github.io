import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {pose,observe} from '../model.mjs'
import {world} from '../space/world.mjs'
import {rotate} from '../space/geometry.mjs'
import {scoreFile,readScore} from '../native.mjs'

const scene=(body,options='')=>compile(`Gravilator.scene(duration: 2, gravity: 0.1${options}) do
  hand :A, at: [0,1,-1]
  hand :B, at: [0,1,1]
  hand :C, at: [0,1,0]
  ${body}
end`)
const toss=`toss :P, from: :A, to: :B, at: 0, flight: 1
  toss :P, from: :B, to: :A, at: 1, flight: 1`
const gate=(kind,o='',x=0)=>scene(`${kind} :Gate, hand: :C, diameter: 0.6, thickness: 0.04${o}
  ball :P, hand: :A, diameter: 0.1, mass: 0.2, offset: [${x},0,0]
  ${toss}`,', contacts: 1')
const z=(s,t)=>pose(s,s.props[1],t).position[2]

test('a hollow pipe has independent height, outside diameter and wall thickness',()=>{
  const s=gate('pipe',', height: 0.8, rotation: [90,0,0]')
  const pipe=world(s).frame(0).find(o=>o.id==='Gate')
  assert.deepEqual(pipe.scale,[0.3,0.4,0.3])
  const v=pipe.surface.vertices
  const radii=[]
  for(let i=0;i<v.length;i+=3) radii.push(Math.hypot(v[i],v[i+2])*pipe.scale[0])
  assert.ok(Math.abs(Math.min(...radii)-0.26)<1e-6)
  assert.equal(s.impacts.length,0)
  assert.ok(gate('pipe',', height: 0.8, rotation: [90,0,0]',0.27).impacts.length)
  for(const opt of ['diameter: 0.3, radius: 0.2','mass: 0','height: 0','diameter: 0.2, thickness: 0.12','flexibility: 1.1','viscosity: -1'])
    assert.throws(()=>scene('pipe :P, hand: :A, '+opt))
})

test('a moving ball passes through an opening, strikes the rim or meets a turning ring',()=>{
  const clear=gate('ring'),edge=gate('ring','',0.28)
  assert.equal(clear.impacts.length,0)
  assert.equal(z(clear,60),0.19999999999999996)
  assert.ok(edge.impacts.length)
  assert.ok(z(edge,60)<0)
  assert.equal(z(edge,100),1)
  assert.deepEqual(observe(edge),observe(clear))
  assert.equal(gate('ring',', spin: [0,180,0]').impacts.length,0)
  assert.ok(gate('ring',', spin: [0,250,0]').impacts.length)
  assert.equal(gate('ring',', collide: 0',0.28).impacts.length,0)
})

test('mass and damping change the impact response without changing catches',()=>{
  const run=(mass,viscosity)=>scene(`ball :P, hand: :A, mass: 0.2
  ball :Q, hand: :B, mass: ${mass}, viscosity: ${viscosity}
  ${toss}
  toss :Q, from: :B, to: :A, at: 0, flight: 1
  toss :Q, from: :A, to: :B, at: 1, flight: 1`,', contacts: 1')
  const equal=run(0.2,0),heavy=run(2,0)
  assert.ok(z(equal,55)>z(heavy,55))
  assert.ok(z(equal,55)>z(run(0.2,5),55))
})

test('nested assemblies carry local offsets and the grip schedule through rotation and file changes',()=>{
  const code=`Gravilator.scene(duration: 2) do
  hand :H, at: [0,1,0]
  ring :Outer, hand: :H, radius: 0.5, spin: [0,0,90], turns: 0
  ring :Inner, hand: :H, parent: :Outer, radius: 0.25
  ball :B, hand: :H, parent: :Inner, offset: [0.1,0,0]
  toss :Outer, from: :H, to: :H, at: 0, flight: 1
end`
  for(const lang of ['ruby','elixir','json']){
    const s=compile(readScore(scoreFile(code,lang),lang))
    assert.equal(observe(s).heldTicks[0],100)
    assert.ok(Math.abs(pose(s,s.props[2],100).position[1]-1.1)<1e-7)
    const inner=world(s).frame(100).find(i=>i.id==='Inner')
    assert.ok(rotate(inner.rotation,[1,0,0])[1]>0.999)
  }
  assert.throws(()=>compile(code.replace('parent: :Outer','parent: :B')))
  assert.throws(()=>compile(code.replace('toss :Outer','toss :Inner')))
})

test('soft surfaces deform locally, respond to wind and replay identically after seeking',()=>{
  for(const kind of ['cotton','scarf']){
    const run=(flex,speed,mass=0.02)=>world(scene(`${kind} :P, hand: :C, flexibility: ${flex}, mass: ${mass}
  source :Fan, type: :wind, position: [-1,1,0], radius: 2, speed: ${speed}`))
    const sample=(w,t)=>w.frame(t).find(o=>o.id==='P').surface.vertices
    const w=run(1,3),v=sample(w,40)
    assert.ok(v.length>150&&v.every(Number.isFinite))
    assert.notDeepEqual(v,sample(w,0))
    assert.deepEqual(v,sample(w,40))
    assert.notDeepEqual(v,sample(run(1,1),40))
    assert.notDeepEqual(v,sample(run(1,3,0.1),40))
    const rigid=run(0,3)
    assert.deepEqual(sample(rigid,0),sample(rigid,40))
  }
})

test('animated mesh gates also act as open collision boundaries',()=>{
  const moving=spin=>scene(`mesh :Hoop, shape: :ring, position: [0,1,0], radius: 0.3, spin: [0,${spin},0]
  ball :P, hand: :A, diameter: 0.1
  ${toss}`,', contacts: 1')
  assert.equal(moving(0).impacts.length,0)
  assert.ok(moving(250).impacts.length)
})

test('fabric exports changing vertex positions and normals to GLB',async()=>{
  const {glb}=await import('../space/export.mjs')
  const {camera}=await import('../space/camera.mjs')
  const w=world(scene('scarf :S, hand: :A\ncotton :T, hand: :B'))
  const data=glb(w,camera(w,640,480))
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,new DataView(data).getUint32(12,true))))
  const tracks=json.animations[0].channels.filter(c=>c.target.path==='weights')
  assert.equal(tracks.length,2)
  for(const c of tracks){
    const prim=json.meshes[json.nodes[c.target.node].mesh].primitives[0]
    assert.ok(prim.targets.length>=2)
    assert.ok(prim.targets.every(t=>t.POSITION&&t.NORMAL))
  }
})

test('weight is converted with local gravity and cannot contradict mass',()=>{
  const s=scene('poi :Head, hand: :A, length: 0.6, weight: 0.04')
  assert.ok(Math.abs(s.props[0].mass-0.4)<1e-10)
  assert.ok(Math.abs(s.props[0].frames[0].tension-0.04)<1e-10)
  assert.throws(()=>scene('ball :B, hand: :A, mass: 2, weight: 0.2'))
  assert.throws(()=>scene('ring :R, hand: :A, weight: -5'))
})

test('height and tilt decide whether an elongated object fits the opening',()=>{
  const transit=tilt=>scene(`ring :Gate, hand: :C, diameter: 0.6
  ball :P, hand: :A, height: 0.74, diameter: 0.1, rotation: [${tilt},0,0]
  ${toss}`,', contacts: 1')
  assert.equal(transit(90).impacts.length,0)
  assert.ok(transit(0).impacts.length)
})

test('zero aerodynamic drag stays finite and a steady jet excites local flutter',()=>{
  const free=world(scene('cotton :Tuft, hand: :C, drag: 0'))
  const sample=(w,t)=>w.frame(t).find(o=>o.surface).surface.vertices
  assert.ok(sample(free,70).every(Number.isFinite))
  const fan=world(scene(`scarf :Veil, hand: :C, mass: 0.02, flutter: 0.12
  source :Fan, type: :wind, position: [0,1,-1], direction: [0,0,1], radius: 1`))
  const a=sample(fan,165),b=sample(fan,190)
  assert.ok(Math.max(...a.map((v,i)=>Math.abs(v-b[i])))>0.01)
})

test('two hollow objects can nest or collide at their rims',()=>{
  for(const kind of ['ring','pipe']){
    const travel=x=>scene(`${kind} :Gate, hand: :C, diameter: 0.6, thickness: 0.04, rotation: [${kind==='pipe'?90:0},0,0]
  ${kind} :P, hand: :A, diameter: 0.24, thickness: 0.03, rotation: [${kind==='pipe'?90:0},0,0], turns: 0, offset: [${x},0,0]
  ${toss}`,', contacts: 1')
    assert.equal(travel(0).impacts.length,0)
    assert.ok(travel(0.18).impacts.length>0)
  }
})

test('a moving hand books one release and catch for a complete assembly',()=>{
  const s=compile(`Gravilator.scene(duration: 2) do
  hand :H, at: [0,1,0], release: [0.2,1.1,0]
  ring :R, hand: :H, diameter: 0.6
  ball :P, hand: :H, parent: :R
  toss :R, from: :H, to: :H, at: 0.5, flight: 1
end`)
  assert.equal(s.paths.get('H').length,2)
  for(const t of [0,50,100,150,199]){
    const [rim,ball]=s.props.map(p=>pose(s,p,t))
    assert.deepEqual(ball.position,rim.position)
    assert.equal(ball.held,rim.held)
  }
})
