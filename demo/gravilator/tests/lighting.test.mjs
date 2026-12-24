import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {convert,parse,fromJSON} from '../language.mjs'
import {world} from '../space/world.mjs'
import {camera,project} from '../space/camera.mjs'
import {rotate} from '../space/geometry.mjs'
import {pick} from '../space/pick.mjs'
import {lighting,irradiance} from '../space/lighting.mjs'
import {glb} from '../space/export.mjs'

const source=`Gravilator.scene(duration: 1, ambient: 0, power: 0, near: 0.3, far: 20, trail: 0.4) do
  mesh :Pearl, radius: 0.3
  light :Fill, type: :ambient, intensity: 0.2, color: "ff0000"
  light :Sun, type: :directional, direction: [0, -1, 0]
  light :Warm, type: :point, position: [1, 2, 3], intensity: 4, color: "00ff00"
  light :Blue, type: :spot, position: [2, 0, 0], direction: [-1, 0, 0], cone: 30
  light :Off, type: :point, visible: 0
end`
test('light commands survive language conversion and JSON without adding props',()=>{
  const s=compile(source)
  assert.equal(s.props.length,0)
  assert.equal(s.lights.length,5)
  assert.deepEqual(compile(convert(source,'elixir')).lights,s.lights)
  assert.deepEqual(compile(fromJSON(JSON.stringify(parse(source).rows))).lights,s.lights)
  for(const [a,b] of [[':Warm',':Sun'],[':spot',':unknown'],['[-1, 0, 0]','[0, 0, 0]'],
    ['cone: 30','cone: 91'],['far: 20','far: 0.2'],['trail: 0.4','trail: -1'],['intensity: 4','intensity: -1']])
    assert.throws(()=>compile(source.replace(a,b)),/Line /)
  assert.throws(()=>compile(source.replace('end',Array.from({length:4},(_,i)=>'  light :L'+i+', type: :point').join('\n')+'\nend')),/8/)
})

test('GLB preserves the active light types, energy, aim and clipping planes',()=>{
  const w=world(compile(source))
  const bytes=glb(w,camera(w,800,600))
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,new DataView(bytes).getUint32(12,true))))
  const {znear,zfar}=doc.cameras[0].perspective
  assert.deepEqual([znear,zfar],[0.3,20])
  assert.deepEqual(doc.scenes[0].extras.ambientRGB,[0.2,0,0])
  const lights=doc.extensions.KHR_lights_punctual.lights
  assert.deepEqual(lights.map(l=>l.type),['directional','point','spot'])
  const node=i=>doc.nodes.find(n=>n.extensions?.KHR_lights_punctual?.light===i)
  assert.deepEqual(node(1).translation,[1,2,3])
  assert.equal(lights[1].intensity,4)
  assert.deepEqual(lights[1].color,[0,1,0])
  assert.ok(Math.abs(lights[2].spot.outerConeAngle-Math.PI/6)<1e-8)
  for(const [i,axis] of [[0,1],[2,0]]) assert.ok(rotate(node(i).rotation,[0,0,-1])[axis]<-0.99999)
})

test('camera clipping applies to projections and picking in both views',()=>{
  const w=world(compile(source)), view=camera(w,800,600)
  for(const projection of ['perspective','orthographic']){
    Object.assign(view,{yaw:0,pitch:0,distance:2,projection})
    assert.equal(project(view,[0,0,1.8]),null)
    assert.equal(project(view,[0,0,-19]),null)
    assert.equal(pick(view,w.frame(0),400,300).id,'Pearl')
    view.distance=21
    assert.equal(pick(view,w.frame(0),400,300),undefined)
  }
})

test('point and spot falloff, back faces, cone edge and ambient fill',()=>{
  const rig=lighting(compile(source))
  const sample=(light,x,y,z)=>irradiance({sources:[light],ambient:rig.ambient},[x,y,z],[0,0,1])
  const [sun,point,spot]=rig.sources
  assert.deepEqual(sample(point,1,2,2),[0.2,4,0])
  assert.deepEqual(sample(point,1,2,1),[0.2,1,0])
  assert.deepEqual(sample(point,1,2,4),[0.2,0,0])
  assert.deepEqual(sample(sun,1,2,4),[0.2,0,0])
  assert.deepEqual(irradiance(rig,[0,0,0],[0,1,0]).map(v=>Math.floor(v)),[1,1,1])
  const level=y=>irradiance({sources:[spot],ambient:[0,0,0]},[1,y,0],[1,0,0])[0]
  assert.equal(level(0),1)
  assert.ok(level(0.5)>0&&level(0.5)<0.7)
  assert.equal(level(1),0)
})

test('an ambient-only world exports without an empty punctual light extension',()=>{
  const w=world(compile(`Gravilator.scene(duration: 1, power: 0, ambient: 0.4, ambient_color: "0000ff") do
  mesh :Pearl, radius: 0.2
end`))
  const bytes=glb(w,camera(w,400,400))
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,new DataView(bytes).getUint32(12,true))))
  assert.deepEqual(doc.scenes[0].extras.ambientRGB,[0,0,0.4])
  assert.equal(doc.extensionsUsed,undefined)
  assert.equal(doc.extensions,undefined)
})
