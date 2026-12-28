import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {generate} from '../generate/score.mjs'
import {handAt,pose} from '../model.mjs'
import {add,unit} from '../space/camera.mjs'
import {world} from '../space/world.mjs'
import {examples} from '../examples.mjs'
import {handStudy} from '../hand-examples.mjs'

const distance=(a,b)=>Math.hypot(...add(a,b,-1))
const flower=(kind,plane,drive='body')=>compile(generate({pattern:'petals',kind,plane,spin:'antispin',petals:4,drive,seed:'23'}).code)
const joint=(w,t,type,i=1)=>w.frame(t).filter(p=>p.type===type)[i].position

test('the flower starts from rest and closes with the same hand and head velocities',()=>{
  for(const kind of ['poi','ring','club','pipe']){
    const s=flower(kind,'front'),p=s.props[0]
    for(const prop of ['handle','position']){
      const point=t=>pose(s,p,t)[prop]
      assert.ok(distance(point(0),point(0.01))<1e-7,kind)
      assert.ok(distance(point(s.period),point(s.period-0.01))<1e-7)
      assert.ok(distance(point(0),point(s.period))<1e-8)
    }
    const w=world(s)
    assert.ok(distance(joint(w,0,'elbow'),joint(w,s.period/2,'elbow'))>0.04)
    assert.ok(distance(joint(w,0,'shoulder'),joint(w,s.period/2,'shoulder'))>0.02)
    const fixed=world(flower(kind,'front','arm'))
    assert.ok(distance(joint(fixed,0,'shoulder'),joint(fixed,s.period/2,'shoulder'))<1e-8)
  }
})

test('in a driven poi flower the only forces on the head are gravity and cord tension',()=>{
  for(const plane of ['front','side','horizontal']){
    const s=flower('poi',plane),p=s.props[0]
    const point=t=>pose(s,p,t).position
    for(let t=1;t<s.period;t++){
      const {handle,position,tension,torque}=pose(s,p,t)
      assert.ok(tension>0)
      assert.equal(torque,0)
      const cord=add(handle,position,-1)
      assert.ok(Math.abs(Math.hypot(...cord)-p.length)<1e-8)
      const required=add([0,-s.gravity,0],unit(cord),tension/p.mass)
      const h=0.01
      const acceleration=add(add(point(t-h),point(t+h)),position,-2).map(x=>x*10000/h**2)
      assert.ok(distance(required,acceleration)<0.001)
      assert.ok(distance(handle,handAt(s,p.hand,t))<1e-8)
    }
  }
})

test('a rigid flower needs starting and sustaining moment at the moving grip',()=>{
  for(const kind of ['club','pipe','ring']){
    const s=flower(kind,'front'),p=s.props[0]
    const torque=t=>Math.abs(pose(s,p,t).torque)
    assert.ok(torque(15)>0.01)
    assert.ok(torque(s.period*0.4)>0.01)
  }
})

test('body throws take the hand through release and reception at ball speed',()=>{
  for(const name of ['Backcrosses','Behind the back','Under leg','Under shoulder','Over shoulder','Behind the head','Back under shoulder','Froggy cascade']){
    const s=compile(examples[name]),w=world(s)
    for(const p of s.props)for(const f of p.flights){
      for(const [id,t,side] of [[f.from,f.at,1],[f.to,(f.at+f.duration)%s.period,-1]]){
        const dt=0.0001*side
        const wrist=x=>handAt(s,id,x)
        const v=add(pose(s,p,t+dt).position,wrist(t),-1)
        const u=add(wrist(t),wrist(t-dt),-1)
        assert.ok(distance(v,u)*100/Math.abs(dt)<0.002,name)
        const elbow=x=>joint(w,(x+s.period)%s.period,'elbow',Number(id==='R'))
        assert.ok(distance(elbow(t-6),elbow(t+6))>0.015,name)
      }
    }
  }
})

test('froggy bends from the hips, reaches between the legs and throws behind them',()=>{
  for(const reverse of [false,true]){
    const s=compile(handStudy('Froggy cascade',42,reverse).code),w=world(s)
    for(const id of ['L','R']){
      const depth=Array.from({length:s.period},(_,t)=>handAt(s,id,t)[2])
      assert.ok(Math.min(...depth)<0&&Math.max(...depth)>0.2)
    }
    for(let t=0;t<s.period;t++){
      const items=w.frame(t)
      const at=type=>items.filter(p=>p.type===type).map(p=>p.position)
      assert.ok(at('head')[0][1]<at('hips')[0][1])
      for(const [i,grip] of at('grip').entries()){
        const elbow=at('elbow')[i]
        assert.ok(Math.abs(grip[0])<Math.abs(at('knee')[i][0]))
        assert.ok(Math.abs(distance(elbow,grip)-0.35)<1e-6)
        assert.ok(Math.abs(distance(elbow,at('shoulder')[i])-0.35)<1e-6)
        assert.ok(elbow[2]<0)
      }
      for(const p of s.props){
        const q=pose(s,p,t)
        if(!q.held)assert.ok(q.position[2]>0.12)
      }
    }
  }
})

test('gravity moves the flexible grip and the shoulder load follows the actual lever',async()=>{
  const {shoulderLoad}=await import('../drive.mjs')
  const code=examples['Antispin flower']
  const s=compile(code),p=s.motor
  const moon=compile(code.replace('duration:', 'gravity: 1.62, duration:'))
  const t=54,a=pose(s,p,t),b=pose(moon,moon.motor,t)
  assert.ok(distance(a.position,b.position)<1e-8)
  assert.ok(distance(a.handle,b.handle)>0.01)
  const rest=pose(s,p,0)
  const shoulder=joint(world(s),0,'shoulder')
  const lever=Math.hypot(rest.handle[0]-shoulder[0],rest.handle[2]-shoulder[2])
  assert.ok(Math.abs(shoulderLoad(s,p,0,rest)-lever*p.mass*s.gravity)<1e-8)
  assert.throws(()=>compile(code.replace('turn: "still"','turn: "pirouette"')),/Drive one/)
  assert.throws(()=>compile(code.replace('duration:', 'fold: 1, duration:')),/Drive one/)
})

test('the raised leg clears forearms, wrists, elbows and balls at each generated tempo',async()=>{
  const {dot}=await import('../space/camera.mjs')
  const {rotate}=await import('../space/geometry.mjs')
  for(const beat of [38,40,42,44,46]){
    const s=compile(handStudy('Under leg',beat).code),w=world(s)
    for(let t=0;t<2*beat;t+=0.5){
      const items=w.frame(t)
      const targets=items.filter(x=>['grip','elbow','ball'].includes(x.type))
      // Include the span of the forearm. Its ends can clear opposite
      // sides of the thigh while the middle passes through it.
      for(const arm of items.filter(x=>x.type==='forearm')){
        const axis=rotate(arm.rotation,[0,1,0])
        for(let i=-10;i<=10;i++)targets.push({...arm,position:add(arm.position,axis,i*arm.scale[1]/10)})
      }
      for(const limb of items.filter(x=>['thigh','shin'].includes(x.type))){
        const axis=rotate(limb.rotation,[0,1,0]),h=limb.scale[1]
        for(const target of targets){
          const along=dot(axis,add(target.position,limb.position,-1))
          const nearest=add(limb.position,axis,Math.max(-h,Math.min(h,along)))
          assert.ok(distance(nearest,target.position)>limb.scale[0]+target.scale[0],
            beat+' '+t+' '+target.type+' '+limb.type)
        }
      }
    }
  }
})
