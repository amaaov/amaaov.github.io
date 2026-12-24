import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {world} from '../space/world.mjs'
import {pose,handAt} from '../model.mjs'

const pair=(x=0.1)=>compile(`Gravilator.scene(duration: 5, tangles: 1) do
  hand :L, at: [${-x},1,0]
  hand :R, at: [${x},1,0]
  poi :A, hand: :L, length: 0.8, angle: -32, sideways: 1.6, thickness: 0.024
  poi :B, hand: :R, length: 0.8, angle: 32, sideways: -1.6, thickness: 0.024
end`)

test('coupled cords exchange contact, wrap, separate and keep fixed-length links',()=>{
  const s=pair(),[a,b]=s.props
  const states=a.frames.map(f=>f.entangled)
  assert.ok(states.some(Boolean))
  assert.ok(states.slice(states.indexOf(true)).includes(false))
  function turns(t){
    const angle=a.frames[t].chain.map(([x,,z],i)=>{
      const right=b.frames[t].chain[i]
      return Math.atan2(z-right[2],x-right[0])
    })
    return angle.slice(1).reduce((sum,x,i)=>{
      const d=x-angle[i]
      return sum+Math.atan2(Math.sin(d),Math.cos(d))
    },0)/(2*Math.PI)
  }
  assert.ok(Math.abs(turns(200))>1)
  assert.ok(Math.abs(turns(480))<0.25)
  const w=world(s)
  for(const p of [a,b]) for(const [t,f] of p.frames.entries()){
    const points=f.chain
    assert.deepEqual(points[0],handAt(s,p.hand,t))
    assert.deepEqual(points.at(-1),pose(s,p,t).position)
    for(let i=1;i<points.length;i++){
      const length=Math.hypot(...points[i].map((x,k)=>x-points[i-1][k]))
      assert.ok(Math.abs(length-p.length/24)<1e-6)
    }
  }
  const t=states.indexOf(true),before=w.frame(t)
  w.frame(350)
  assert.deepEqual(w.frame(t),before)
  assert.equal(before.filter(x=>x.type.startsWith('cord')).length,48)
  assert.ok(pair(2).props.every(p=>p.frames.every(f=>!f.entangled)))
})
