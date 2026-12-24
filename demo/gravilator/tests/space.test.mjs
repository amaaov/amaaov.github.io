import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {observe} from '../model.mjs'
import {camera,project,basis,pan} from '../space/camera.mjs'
import {world,geometry} from '../space/world.mjs'
import {glb} from '../space/export.mjs'

const source=`Gravilator.scene(duration: 2, lens: 40, yaw: 0, pitch: 0, distance: 4, target: [0,1,0]) do
  hand :R, at: [0,1,0]
  ball :A, hand: :R, radius: 0.1, color: "ff5050"
  mesh :Gate, shape: :ring, position: [1,1,0], rotation: [0,0,45]
  key :Gate, at: 0, position: [1,1,-1]
  key :Gate, at: 1, position: [1,1,1], scale: [2,1,1]
end`
test('camera depth divides both displacement and apparent radius, with a near plane',()=>{
  const view=camera(world(compile(source)),800,600)
  const [x,y,d,s]=project(view,[1,1,0])
  assert.deepEqual([x,y,d,s],[650,300,4,250])
  assert.equal(project(view,[1,1,2])[3],2*s)
  assert.equal(project(view,[0,1,4.2]),null)
  view.projection='orthographic'
  assert.equal(project(view,[1,1,2])[3],s)
  pan(view,24,12)
  const [px,py]=project(view,[1,1,2])
  assert.equal(px,x+24)
  assert.equal(py,y+12)
  view.pitch=90
  assert.ok(Math.abs(basis(view).back[1]-1)<1e-8)
})

test('keyframes animate geometry independently of grip identity',()=>{
  const scene=compile(source), w=world(scene)
  assert.deepEqual(observe(scene).heldTicks,[0,200])
  const mesh=t=>w.frame(t).find(o=>o.id==='Gate')
  assert.deepEqual(mesh(50).position,[1,1,0])
  assert.deepEqual(mesh(100).position,[1,1,1])
  assert.deepEqual(mesh(150).position,[1,1,0])
  assert.equal(mesh(100).scale[0],mesh(0).scale[0]*2)
  for(const key of ['ring','sphere','box','club','cylinder']){
    const {vertices,normals}=geometry(key)
    assert.equal(vertices.length,normals.length)
    assert.ok(vertices.length>24&&vertices.every(Number.isFinite))
  }
  for(const [needle,bad] of [['0.1, color','0, color'],[':ring',':invalid'],['at: 1,','at: 0,'],['key :Gate','key :missing'],['lens: 40','lens: 0'],['ff5050','abcxyz'],['2,1,1','2,0,1']])
    assert.throws(()=>compile(source.replace(needle,bad)),/Line /)
})

test('GLB carries a camera, lights, indexed geometry and time samples for Blender',()=>{
  for(const code of [source,examples.Cascade,examples['Orbit and swing']]){
    const w=world(compile(code))
    const bytes=glb(w,camera(w,800,600)), data=new DataView(bytes)
    assert.equal(data.getUint32(0,true),0x46546c67)
    assert.equal(data.getUint32(8,true),bytes.byteLength)
    const len=data.getUint32(12,true)
    const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)))
    assert.equal(json.cameras.length,1)
    assert.ok(json.extensions.KHR_lights_punctual.lights.length)
    assert.ok(json.meshes[0].primitives[0].indices>=0)
    assert.equal(json.buffers[0].byteLength+len+28,bytes.byteLength)
    assert.ok(json.animations[0].channels.length>0)
  }
})

test('a first key away from time zero animates from the base transform',()=>{
  const edited=source.replace('  key :Gate, at: 0, position: [1,1,-1]\n','')
  const w=world(compile(edited))
  const z=t=>w.frame(t).find(o=>o.id==='Gate').position[2]
  assert.deepEqual([0,50,100,150].map(z),[0,0.5,1,0.5])
})

test('standalone scenery has the empty sign and contributes no held props',()=>{
  const edited=source.split('\n').filter(line=>!line.includes('hand :')&&!line.includes('ball :')).join('\n')
  const s=compile(edited)
  assert.deepEqual(observe(s).counts,{'∅':200})
  assert.equal(world(s).frame(0).length,1)
  assert.throws(()=>compile('Gravilator.scene(duration: 1) do\nend'))
})

test('picking respects the hole in a ring and the closest visible surface',async()=>{
  const {pick}=await import('../space/pick.mjs')
  const s=compile(source),w=world(s),v=camera(w,800,600)
  const [ball,ring]=w.frame(0).slice(1)
  Object.assign(ring,{position:[0,1,1],rotation:[0,0,0,1],scale:[0.5,0.5,0.5]})
  assert.equal(pick(v,[ring,ball],400,300),ball)
  assert.equal(pick(v,[ring,ball],553,300),ring)
  ring.shape='box'
  assert.equal(pick(v,[ball,ring],400,300),ring)
  assert.equal(pick(v,[ball,ring],100,30),undefined)
})

test('poi handles and tether roots meet at the simulated pivot',()=>{
  const scene=compile(examples['Orbit and swing']),w=world(scene)
  for(const t of [0,20,53,172]){
    const items=w.frame(t)
    for(const prop of scene.props){
      const hand=items.find(item=>item.type==='hand'&&item.id===prop.hand)
      assert.deepEqual(hand.position,scene.hands.get(prop.hand))
      const root=items.find(item=>item.type==='cord0'&&item.id===prop.id)
      assert.ok(Math.abs(Math.hypot(...root.position.map((x,i)=>x-hand.position[i]))-root.scale[1])<1e-8)
    }
  }
})

test('frame large formations tightly without losing the outside poi on narrow screens',()=>{
  const w=world(compile(examples['Orbital foundry']))
  for(const [width,height] of [[350,330],[630,420]]){
    const view=camera(w,width,height)
    let min=width,max=0
    for(let t=0;t<w.scene.period;t+=4){
      for(const item of w.frame(t)){
        if(item.type.startsWith('cord')) continue
        const [x,y,,scale]=project(view,item.position),r=scale*Math.max(...item.scale)
        assert.ok(x>r && x<width-r && y>r && y<height-r)
        min=Math.min(min,x-r)
        max=Math.max(max,x+r)
      }
    }
    assert.ok(max-min>0.72*Math.min(width,height),'projected width '+(max-min))
  }
})
