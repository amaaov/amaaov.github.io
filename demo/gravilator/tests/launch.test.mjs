import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {pose,handAt,observe} from '../model.mjs'
import {world} from '../space/world.mjs'
import {rotate} from '../space/geometry.mjs'
import {add} from '../space/camera.mjs'
import {spinLabel,turnAt} from '../spin.mjs'

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
const same=(v,w,tol)=>v.forEach((x,i)=>close(x,w[i],tol))
const speed=(fn,t,h)=>add(fn(t+h),fn(t),-1).map(x=>100*x/h)

test('no-beats start held in an active swing and launch with a directed velocity',()=>{
  for(const name of ['Club · no-beat','Poi · forward no-beat','Poi · reverse no-beat']){
    const s=compile(examples[name]),p=s.props[0],w=world(s)
    const f=p.flights[0],dir=Math.sign(f.turns)
    const pos=t=>pose(s,p,t).position
    const radius=t=>p.controlled?add(pos(t),pose(s,p,t).handle,-1):
      rotate(w.frame(t).find(x=>x.type==='club').rotation,[0,1,0])
    assert.equal(pose(s,p,0).held,p.hand)
    same(w.frame(0).find(item=>item.type==='hand').position,pose(s,p,0).handle)
    assert.ok(Math.abs(radius(0)[2])>0.01)
    assert.ok(Math.hypot(...speed(radius,0,0.001))>0.1)
    assert.ok(-dir*radius(f.at)[2]>0.1)
    assert.ok(-dir*speed(radius,f.at,0.001)[2]>0.1)
    assert.ok(spinLabel(s,p,f.at).includes(dir>0?'forward':'backward'))
    assert.ok(spinLabel(s,p,f.at-3).includes('drive'))
    for(const t of [f.at,f.at+f.duration]){
      for(const fn of [pos,radius,t=>handAt(s,p.hand,t)]){
        same(speed(fn,t,-0.0001),speed(fn,t,0.0001),0.002)
      }
    }
    same(radius(f.at),radius(f.at+f.duration).map(x=>-x))
    same(pos(0),pos(s.period))
    close(turnAt(p,f.at+f.duration,s.period)-turnAt(p,f.at,s.period),f.turns)
  }
})

test('changing direction takes hold time and smoothly steers the plane',()=>{
  const s=compile(examples['Poi · turning transition']),p=s.props[0]
  const [a,b]=p.flights
  const start=a.at+a.duration
  const angle=t=>turnAt(p,t,s.period)
  const v=t=>(angle(t+0.001)-angle(t-0.001))*500
  assert.ok(v(start)>0&&v(b.at)<0)
  for(let t=start;t<b.at;t++){
    assert.equal(pose(s,p,t).held,p.hand)
    assert.ok(Math.abs(v(t+1)-v(t))<0.01)
  }
  const cord=t=>add(pose(s,p,t).position,pose(s,p,t).handle,-1)
  close(cord(a.at)[0],0)
  assert.ok(Math.abs(cord(b.at)[0])>0.05)
  same(cord(0),cord(s.period))
})

test('overhead cascade has six alternating exchanges, with supported full turns',()=>{
  const s=compile(examples['Poi · overhead cascade'])
  const route=s.props.flatMap(p=>p.flights).sort((a,b)=>a.at-b.at)
  assert.deepEqual(route.map(f=>f.from),['L','R','L','R','L','R'])
  assert.ok(route.every(f=>f.from!==f.to))
  assert.equal(s.props.length,3)
  for(const p of s.props){
    for(const f of p.flights){
      const t=f.at+f.duration
      assert.ok(Math.abs(turnAt(p,t+f.carry,s.period)-turnAt(p,t,s.period))>=1)
    }
    same(pose(s,p,0).position,pose(s,p,s.period).position)
  }
  for(let t=0;t<s.period;t++){
    const held=s.props.map(p=>pose(s,p,t).held).filter(Boolean)
    assert.equal(new Set(held).size,held.length)
  }
  assert.ok(observe(s).counts.ακ>0)
})

test('during the final drive, the hand supplies angular acceleration through a pulling cord',()=>{
  for(const name of ['Poi · forward no-beat','Poi · reverse no-beat','Poi · overhead cascade','Poi · turning transition']){
    const code=examples[name]
    const s=compile(name.endsWith('transition')?code.replace('at: 2,','depth: 0.2, at: 2,'):code)
    for(const p of s.props) for(const f of p.flights){
      const t=f.at-2,h=0.005
      const head=t=>pose(s,p,t).position
      const cord=add(head(t),handAt(s,f.from,t),-1)
      const acc=add(speed(head,t,h),speed(head,t,-h),-1).map(x=>x*100/h)
      acc[1]+=s.gravity
      const w=Math.PI*100/f.duration
      same(acc,cord.map(x=>-x*w*w),0.002)
      const alpha=turnAt(p,t+1,s.period)-2*turnAt(p,t,s.period)+turnAt(p,t-1,s.period)
      assert.ok(Math.abs(alpha)>1e-6)
    }
  }
})

test('the weight travels forward or backward in body coordinates independently of the camera',()=>{
  const code=examples['Poi · forward no-beat']
  for(const [yaw,facing,word] of [[-76,0,'forward'],[104,0,'forward'],[-76,180,'backward'],[104,90,'sideways']]){
    const s=compile(code.replace('yaw: -76','yaw: '+yaw+', facing: '+facing))
    const p=s.props[0],t=p.flights[0].at
    assert.ok(spinLabel(s,p,t).includes(word))
    assert.ok(speed(t=>pose(s,p,t).position,t,0.001)[2]<-0.1)
  }
  assert.throws(()=>compile(code.replace('flight: 0.64','flight: 0.64, launch: 0')),/vertical down/)
  assert.throws(()=>compile(code.replace('flight: 0.64','flight: 0.64, extra: 0.5')),/whole extra/)
})

test('drag and a wraparound hold preserve angular rate at both ends of a steered reversal',()=>{
  const s=compile(examples['Poi · turning transition'].replace('duration:','angular_drag: 1.7, duration:'))
  const p=s.props[0],angle=t=>turnAt(p,t,s.period)
  for(const f of p.flights){
    for(const t of [f.at,f.at+f.duration]){
      const h=0.0001
      close((angle(t)-angle(t-h))/h,(angle(t+h)-angle(t))/h,1e-6)
      const pos=t=>pose(s,p,t).position
      same(speed(pos,t,-h),speed(pos,t,h),0.002)
    }
    for(const u of [0.01,0.5,0.99]){
      const {speed,alpha}=f.drive(u)
      const h=0.00001
      close((f.sweep(u+h)-f.sweep(u-h))*Math.PI*100/h/f.carry,speed)
      close((f.drive(u+h).speed-f.drive(u-h).speed)*50/h/f.carry,alpha)
    }
  }
})
