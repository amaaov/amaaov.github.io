import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from '../examples.mjs'
import {spinLabel} from '../spin.mjs'
import {compile} from '../compiler.mjs'
import {handAt,pose,observe} from '../model.mjs'
import {world} from '../space/world.mjs'
import {rotate} from '../space/geometry.mjs'

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' ≠ '+y)
const same=(v,w)=>v.forEach((x,i)=>near(x,w[i]))
const hub='hand :H, at: [0,0,0]'
const toss='toss :P, from: :H, to: :H, at: 0, flight: 1'
const scene=(body,extra='')=>compile('Gravilator.scene(duration: 2'+extra+') do\n'+body+'\nend')
const axis=(w,t,v=[0,1,0])=>rotate(w.frame(t).find(x=>x.id==='P' && x.type!=='hand').rotation,v)
const flight=(prop,extra='')=>scene(hub+'\n'+prop+' :P, hand: :H, '+extra+'\n'+toss)

test('signed half turns survive the catch, overrides and a flight straddling zero',()=>{
  const s=scene(hub+'\nclub :P, hand: :H, turns: 1.5\n'+toss.replace('at: 0','at: 0.4').replace('flight: 1','flight: 0.6')+'\n'+
    toss.replace('at: 0','at: 1.4')+', turns: -1.5')
  const w=world(s)
  same(axis(w,100),[0,-1,0])
  same(axis(w,115),axis(w,100))
  same(axis(w,0),axis(w,200))
  same(axis(w,40),[0,1,0])
  same(axis(w,190),[1,0,0])
  const single=flight('club','turns: -1.5')
  same(axis(world(single),50),[-1,0,0])
  same(axis(world(single),175),[0,-1,0])
  assert.equal(single.finite,true)
  assert.throws(()=>flight('club','turns: 1.25'),/half/)
})

test('flat and flat front constrain each axis or ring face, independent of flight height',()=>{
  for(const [style,i] of [['flat',1],['flat_front',2]]) for(const kind of ['club','pipe','ring']){
    const w=world(flight(kind,'style: :'+style))
    for(let t=0;t<=200;t++)near(Math.abs(axis(w,t,kind==='ring'?[0,0,1]:[0,1,0])[i]),kind==='ring'?1:0)
  }
  assert.throws(()=>flight('club','style: :flat, turns: 1'),/flat/i)
  assert.throws(()=>flight('club','style: :flat_front, spin: [1,0,0]'),/spin/)
})

test('a no-beat has a half in air and a continuing circular grip',()=>{
  for(const kind of ['club','poi']){
    const s=scene(hub+', circle: 0.2, turns: 1\n'+kind+' :P, hand: :H, style: :no_beat'+
      (kind==='poi'?', length: 0.6':'')+'\n'+toss)
    const p=s.props[0]
    same(handAt(s,'H',0),[0,-0.2,0])
    same(handAt(s,'H',50),[0.2,0,0])
    assert.equal(pose(s,p,99).held,null)
    assert.equal(pose(s,p,100).held,'H')
    assert.equal(observe(s).counts.α,100)
    if(kind==='club'){
      const w=world(s)
      same(axis(w,0),[Math.SQRT1_2,-Math.SQRT1_2,0])
      same(axis(w,100),axis(w,0).map(x=>-x))
      assert.ok(axis(w,150)[0]<0)
      for(const t of [0,100,150,200]) same(pose(s,p,t).handle,handAt(s,'H',t))
      same(axis(w,200),axis(w,0))
    }else{
      for(let t=0;t<=200;t++){
        const {position,handle}=pose(s,p,t)
        near(Math.hypot(...position.map((x,i)=>x-handle[i])),0.6)
        if(t>=100&&t<200)same(handle,handAt(s,'H',t))
      }
      same(pose(s,p,0).handle,handAt(s,'H',0))
      const links=world(s).frame(50).filter(x=>x.type.startsWith('cord'))
      assert.ok(links.length)
    }
  }
  assert.throws(()=>flight('club','style: :no_beat'),/circle/)
})

test('a circular grip and opposite radius isolate a fixed midpoint',()=>{
  const s=scene(hub+', circle: 0.3, turns: -2\npoi :P, hand: :H, length: 0.6, angle: 180, turns: -2')
  for(let t=0;t<=200;t++){
    const p=pose(s,s.props[0],t)
    same(p.position,p.handle.map(x=>-x))
    assert.equal(p.tension,undefined)
  }
})

test('hand and tether stop separately, with optional reversal',()=>{
  const s=scene(hub+', circle: 0.2, turns: 1, stop: 0.5, resume: 1.5, after: -1\npoi :P, hand: :H, length: 0.5, turns: 1, stop: 1.25')
  const at=t=>pose(s,s.props[0],t)
  same(at(55).handle,at(145).handle)
  assert.notDeepEqual(at(55).position,at(145).position)
  same(at(125).position,at(149).position)
  same(at(25).handle,at(175).handle)
  assert.throws(()=>scene(hub+'\npoi :P, hand: :H, length: 0.5, turns: 1, omega: 2'),/omega/)
  assert.throws(()=>scene(hub+'\npoi :P, hand: :H, length: 0.5, turns: 1, stop: 1, resume: 0.5'),/resume/)
})

test('damping redistributes rotation but preserves the signed flight total',()=>{
  const code=hub+'\nball :P, shape: :box, hand: :H, turns: 0.5, plane: :front\n'+toss
  const w=world(scene(code,', angular_drag: 2'))
  assert.ok(axis(w,50)[1]<0)
  same(axis(w,100),[0,-1,0])
  same(axis(w,199),[0,-1,0])
})

test('the two butterflies mirror each other in front view',()=>{
  const s=compile(examples.Butterfly)
  for(let t=0;t<=s.period;t++){
    const [a,b]=s.props.map(p=>pose(s,p,t))
    near(a.position[0],-b.position[0])
    near(a.position[1],b.position[1])
    same(a.handle,s.hands.get('L'))
    same(b.handle,s.hands.get('R'))
    assert.ok(a.position[2]>b.position[2])
  }
})

test('the number of radial maxima agrees with the flower label',()=>{
  for(const [name,n] of [['Inspin · uniform geometry',3],['Antispin · uniform geometry',4]]){
    const s=compile(examples[name]),p=s.props[0]
    const radii=Array.from({length:s.period},(_,t)=>{
      const [x,y,z]=pose(s,p,t).position
      const d=x*x+(y-1.3)**2+z*z
      near(d,0.46**2+0.6**2+2*0.46*0.6*Math.cos(2*Math.PI*n*t/s.period))
      return d
    })
    const maxima=radii.filter((x,i)=>x>radii.at(i-1)&&x>=radii[(i+1)%s.period])
    assert.equal(maxima.length,n)
    assert.ok(spinLabel(s,p,1).includes(n+' petals'))
  }
  for(const [name,t,label] of [['Poi isolation',0,'midpoint isolation'],
    ['Poi · stop and reverse',250,'hand stopped, cord stopped'],['Club · flat front',75,'flat front'],
    ['Club · no-beat',200,'1 turn']]){
    const s=compile(examples[name])
    assert.ok(spinLabel(s,s.props[0],t).endsWith(label)||spinLabel(s,s.props[0],t).startsWith(label+' · '))
  }
})

test('a free handle follows its own path through a half turn and meets its circular grip at the endpoint',()=>{
  const code=hub+', circle: 0.3, turns: 0.5\npoi :P, hand: :H, length: 0.6, turns: 0.5\n'
  const s=scene(code+toss.replace('at: 0','at: 1')),p=s.props[0]
  assert.notDeepEqual(pose(s,p,125).handle,handAt(s,'H',125))
  same(pose(s,p,199.99999999).handle,handAt(s,'H',200))
  assert.throws(()=>scene(code+toss.replace('at: 0','at: 1.5')),/circle/)
  const q=scene(code+toss)
  same(pose(q,q.props[0],200).handle,handAt(q,'H',200))
})

test('poi planes constrain the full cord including the airborne part',()=>{
  for(const [options,i] of [['style: :flat',1],['style: :flat_front',2],['plane: :side, turns: -2',0]]){
    const s=flight('poi','length: 0.6, '+options)
    for(let t=0;t<=s.period;t++){
      const {handle,position}=pose(s,s.props[0],t)
      near(handle[i],position[i])
    }
  }
})

test('incompatible motion laws fail at compile time',()=>{
  const line=hub+', circle: 0.3, turns: 1\n'
  const cord='poi :P, hand: :H, length: 0.6, '
  const half=line+cord+'style: :no_beat'
  assert.throws(()=>scene(half),/toss/)
  assert.throws(()=>scene(half+'\n'+toss+', turns: 1'),/half/)
  assert.throws(()=>scene(half+'\n'+toss.replace('flight: 1','flight: 2')),/carry/)
  assert.throws(()=>scene(line+cord+'turns: 2',', tangles: 1'),/contact/)
  assert.throws(()=>scene(line+cord+'turns: 2, stop: 0.2\n'+toss),/retained/)
  assert.throws(()=>scene(line+cord+'turns: 1, stop: 0.123'),/hundredths/)
  assert.throws(()=>scene(hub+'\n'+cord+'angle: 60\n'+toss),/throwing/)
  assert.throws(()=>scene(hub+'\n'+cord+'style: :flat\n'+toss+', turns: 0.5'),/flat/)
  assert.throws(()=>flight('club','plane: :floor'),/horizontal/)
  assert.throws(()=>flight('club','turns: [1,2,3]'),/turns/)
})

test('a count override changes orientation without changing any grip observation',()=>{
  const base=hub+'\nclub :P, hand: :H, turns: 2\n'+toss
  const forward=scene(base,', angular_drag: 0')
  const backward=scene(base+', turns: -2',', angular_drag: 0')
  assert.deepEqual(observe(forward),observe(backward))
  same(axis(world(forward),12.5),[-1,0,0])
  same(axis(world(backward),12.5),[1,0,0])
  same(axis(world(forward),100),axis(world(backward),100))
})

test('decimal stop and resume ticks give exact status even near rounding boundaries',()=>{
  const s=scene(hub+', circle: 0.2, turns: 0\npoi :P, hand: :H, length: 0.5, turns: 1, stop: 0.07, resume: 0.14')
  const label=t=>spinLabel(s,s.props[0],t)
  assert.match(label(6),/fixed hand/)
  assert.match(label(7),/cord stopped/)
  assert.match(label(14),/fixed hand/)
})
