import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {handAt} from '../model.mjs'
import {add,unit,dot} from '../space/camera.mjs'
import {rotate} from '../space/geometry.mjs'
import {world} from '../space/world.mjs'

const distance=(a,b)=>Math.hypot(...add(a,b,-1))

// Recover the actual rendered ends from the transforms also written to GLB.
function chain(w,t,p=w.scene.props[0]){
  const frame=p.frames[t]
  const start=p.controlled&&frame.held===null?frame.handle:handAt(w.scene,frame.held??p.hand,t)
  const points=[start]
  const links=w.frame(t).filter(o=>o.type.startsWith('cord')&&o.id===p.id)
  for(const link of links){
    const half=rotate(link.rotation,[0,link.scale[1],0])
    assert.ok(distance(points.at(-1),add(link.position,half,-1))<1e-8,'open joint at '+t)
    points.push(add(link.position,half))
    assert.ok(Math.abs(2*link.scale[1]-p.length/links.length)<1e-6,'stretch at '+t)
  }
  assert.ok(distance(points.at(-1),p.frames[t].position)<1e-8,'detached head at '+t)
  return points
}

test('slack bends along the cord, including vertical collapse and out-of-plane motion',()=>{
  for(const [name,time] of [['Inverted drop',35],['Sideways fall',27],['Interrupted turn',193],['Skew fall',29]]){
    const w=world(compile(examples[name]))
    const points=chain(w,time)
    const dirs=points.slice(1).map((b,i)=>unit(add(b,points[i],-1)))
    const bends=dirs.slice(1).map((d,i)=>Math.acos(Math.min(1,dot(d,dirs[i]))))
    assert.ok(bends.filter(a=>a>0.02).length>=8,name+' bends at too few joints')
    assert.ok(Math.max(...bends)<Math.PI/2,name+' has a sharp fold')
    chain(w,0)
    assert.deepEqual(chain(w,time),points)
  }
})

test('the loop stays continuous when the head passes exactly through the grip',()=>{
  const w=world(compile(`Gravilator.scene(duration: 1, gravity: 10) do
    hand :R, at: [0, 1, 0]
    poi :P, hand: :R, length: 0.8, angle: 180
  end`))
  // At 0.40 s the head has fallen 10 * 0.40² / 2 = 0.8 m.
  const points=chain(w,40)
  assert.ok(distance(points[0],points.at(-1))<1e-10)
  assert.ok(points.some(point=>distance(point,points[0])>0.2))
  for(const t of [39,41]){
    const adjacent=chain(w,t)
    assert.ok(points.every((point,i)=>distance(point,adjacent[i])<0.05))
  }
})

test('links stay connected with equal lengths through release, re-tension and driven motion',()=>{
  for(const [name,source] of Object.entries(examples)){
    const scene=compile(source)
    const cords=scene.props.filter(p=>p.frames&&(name==='Over the top'||p.frames.some(f=>!f.taut)))
    if(!cords.length) continue
    const w=world(scene)
    for(const p of cords) for(let t=0,count=chain(w,0,p).length;t<=scene.period;t++){
      const points=chain(w,t,p)
      assert.equal(points.length,count)
      for(let j=1;j<points.length-1;j++){
        const a=unit(add(points[j],points[j-1],-1))
        const b=unit(add(points[j+1],points[j],-1))
        assert.ok(dot(a,b)>0.5,name+' has a fold over 60 degrees at '+t)
      }
      if(p.frames[t].taut) for(const [i,point] of points.entries())
        assert.ok(Math.abs(distance(points[0],point)-p.length*i/(count-1))<1e-7)
      for(const point of points) assert.ok(point.every(Number.isFinite)&&point[1]>=w.floor)
    }
  }
})
