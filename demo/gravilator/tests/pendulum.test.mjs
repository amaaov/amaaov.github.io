import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {pose,observe,handAt} from '../model.mjs'

function trial(params,hand='',gravity=9.81){
  return compile(`Gravilator.scene(duration: 4, gravity: ${gravity}) do
    hand :R, at: [0, 1, 0]${hand}
    poi :P, hand: :R, length: 0.6, mass: 0.2, ${params}
  end`)
}
const at=(s,t)=>pose(s,s.props[0],t)
const near=(x,y,e=1e-7)=>assert.ok(Math.abs(x-y)<e,x+' expected '+y)
const radius=(s,t)=>Math.hypot(...at(s,t).position.map((x,i)=>x-handAt(s,'R',t)[i]))
const energy=(s,t)=>0.2*(s.gravity*at(s,t).position[1]+at(s,t).speed**2/2)

test('small-angle period responds to gravity and a resting poi carries its weight',()=>{
  const rest=trial('angle: 0')
  near(at(rest,300).tension,1.962)
  for(const g of [1.62,9.81]){
    const s=trial('angle: 2','',g)
    const quarter=Math.PI/2*Math.sqrt(0.6/g)
    near(at(s,Math.round(100*quarter)).position[0],0,0.0005)
  }
})

test('large swings conserve energy and lose it to drag, rotation slows at the top',()=>{
  const s=trial('angle: 75'), damped=trial('angle: 75, drag: 0.8')
  for(let t=0;t<400;t++) near(energy(s,t),energy(s,0),1e-6)
  assert.ok(energy(damped,399)<energy(s,399)-0.4)
  const spin=trial('angle: 0, omega: 11')
  const top=Array.from({length:100},(_,t)=>at(spin,t)).sort((a,b)=>b.position[1]-a.position[1])[0]
  assert.ok(top.position[1]>1.59 && top.speed<at(spin,0).speed && top.tension>0)
})

test('a slack cord cannot push, free fall ends in an inelastic catch without losing the handle',()=>{
  const s=trial('angle: 180')
  near(at(s,20).position[1],1.6-9.81*0.2**2/2)
  near(at(s,20).tension,0)
  assert.ok(radius(s,20)<0.6)
  near(at(s,55).position[1],0.4)
  near(at(s,55).speed,0)
  near(at(s,55).tension,1.962)
  assert.equal(observe(s).counts.κ,s.period)
})

test('driven pivot and out-of-plane velocity affect the head and keep the cord bounded',()=>{
  const s=trial('angle: 30, sideways: 1',', sway: [0.2, 0.08, 0], cycle: 1.2')
  assert.notDeepEqual(handAt(s,'R',20),handAt(s,'R',0))
  assert.ok(Math.abs(at(s,25).position[2])>0.01)
  for(let t=0;t<400;t++){
    assert.ok(radius(s,t)<=0.6000001)
    assert.ok(at(s,t).tension>=0)
  }
  assert.deepEqual(at(s,77),at(s,77))
})

test('three-dimensional conical orbit has constant height, speed and tension',()=>{
  const s=trial('angle: 60, sideways: 2.9713633234594523')
  for(let t=0;t<400;t++){
    near(at(s,t).position[1],0.7)
    near(at(s,t).speed,Math.sqrt(9.81*0.9))
    near(at(s,t).tension,2*0.2*9.81)
  }
})

test('in a slack fall the pivot acceleration cannot drag the head along',()=>{
  const s=trial('angle: 180',', sway: [0.2, 0, 0], cycle: 2')
  near(at(s,20).position[0],0.2*Math.PI*0.2)
  near(at(s,20).position[1],1.6-9.81*0.2**2/2)
  assert.equal(at(s,20).taut,false)
})

test('a barely sustained orbit loses tension and returns to a taut swing',()=>{
  const s=trial('omega: 8.6')
  const slack=s.props[0].frames.findIndex(f=>!f.taut)
  assert.ok(slack>0)
  assert.ok(s.props[0].frames.slice(slack).some(f=>f.taut))
  assert.ok(energy(s,399)<energy(s,0))
})
