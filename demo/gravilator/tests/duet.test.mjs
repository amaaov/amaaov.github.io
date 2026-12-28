import test from 'node:test'
import assert from 'node:assert/strict'
import {generate} from '../generate/score.mjs'
import {compile} from '../compiler.mjs'
import {convert} from '../language.mjs'
import {pose,handAt} from '../model.mjs'
import {add,unit} from '../space/camera.mjs'
import {world} from '../space/world.mjs'

const options={pattern:'petals',kind:'poi',petals:4,spin:'antispin',plane:'front',
  radii:[0.13,0.07,0.11,0.08],wave:0.035,left:{kind:'ring',petals:3,spin:'inspin',radii:[0.09]},seed:'23'}
const distance=(a,b)=>Math.hypot(...add(a,b,-1))

test('independent 4 against 3, variable radii and a depth wave survive score conversion',()=>{
  const {code}=generate(options)
  assert.equal(code,generate(options).code)
  const s=compile(convert(code,'elixir'))
  assert.deepEqual(s.props.map(p=>p.kind),['poi','ring'])
  const w=world(s)
  const p=s.props[0],base=s.hands.get('R')
  const tips=new Set()
  let depth=0
  for(let t=0;t<s.period;t++){
    const f=pose(s,p,t)
    const u=f.phase/p.options.turns
    if(Math.abs(4*u-Math.round(4*u))<0.015){
      const i=Math.round(4*u)%4
      tips.add(i)
      assert.ok(Math.abs(Math.hypot(...add(f.position,base,-1).slice(0,2))-options.radii[i]-p.length)<0.001)
    }
    depth=Math.max(depth,Math.abs(f.position[2]-base[2]))
    const items=w.frame(t)
    for(const [i,id] of ['L','R'].entries()){
      const grip=handAt(s,id,t)
      const other=s.props.find(p=>p.hand===id)
      assert.ok(distance(grip,pose(s,other,t).handle)<1e-8)
      assert.ok(distance(grip,items.filter(x=>x.type==='shoulder')[i].position)<0.7)
    }
    const h=0.01
    const a=add(add(pose(s,p,t+h).position,pose(s,p,t-h).position),f.position,-2).map(v=>v*1e4/h**2)
    assert.ok(distance(a,add([0,-s.gravity,0],unit(add(f.handle,f.position,-1)),f.tension/p.mass))<0.002)
  }
  assert.equal(tips.size,4)
  assert.ok(depth>0.034)
  for(const p of s.props)assert.ok(distance(pose(s,p,0).position,pose(s,p,s.period).position)<1e-8)
})

test('infeasible edits refuse the score before playback',()=>{
  const {code}=generate(options)
  assert.throws(()=>compile(code.replace(/hand "R", at: \[.*?\]/,'hand "R", at: [3,1,0]')),/reach/i)
  assert.throws(()=>compile(code.replace(/hand "R", at: \[.*?\]/,'hand "R", at: [0,1.5,0]')),/clearance|collision/i)
  assert.throws(()=>generate({...options,radii:[0.05,0.12]}),/radii/i)
  assert.throws(()=>generate({...options,radii:[0]}),/radii/i)
})

test('opposing hands cannot exchange sides undetected between two clear frames',async()=>{
  const {separate}=await import('../clearance.mjs')
  const ball=x=>({a:[x,0,0],b:[x,0,0],r:10})
  assert.equal(separate(ball(-30),ball(30),ball(30),ball(-30)),false)
  assert.equal(separate(ball(0),ball(20),ball(0),ball(21)),false)
  assert.equal(separate(ball(0),ball(21),ball(0),ball(30)),true)
})

test('different poi rhythms share a feasible clock and cannot teleport',()=>{
  const draw={...options,radii:undefined,left:{kind:'poi',petals:3,spin:'antispin'}}
  const {code}=generate(draw),s=compile(code)
  for(const p of s.props)for(let t=1;t<=s.period;t++)
    assert.ok(distance(p.frames[t].handle,p.frames[t-1].handle)<=0.06)
  assert.throws(()=>compile(code.replace(/duration: [\d.]+/,'duration: 0.1')),/speed|tempo/i)
})

test('the placement search separates two clubs without changing the rhythm',()=>{
  const {code}=generate({pattern:'petals',seed:'33',left:{}})
  const s=compile(code)
  assert.deepEqual(s.props.map(p=>[p.kind,p.options.turns]),[['club',8],['club',-8]])
  const crowded=code.replace(/(hand "[LR]", at: \[-?)[\d.]+/g,(_,prefix)=>prefix+'0.425')
  assert.throws(()=>compile(crowded),/Clearance between Q and P/)
  assert.throws(()=>compile(code.replace('hand: "L"','hand: "R"')),/separate circular hand/)
})

test('rigid depth motion uses the same acceleration and plane as the visible grip',async()=>{
  const {rotate}=await import('../space/geometry.mjs')
  for(const plane of ['front','side','horizontal']){
    const s=compile(generate({...options,kind:'club',plane,radii:[0.08,0.06,0.09,0.07],left:undefined}).code)
    const w=world(s),p=s.props[0]
    for(let t=0;t<s.period;t++){
      const f=pose(s,p,t),q=w.frame(t).find(x=>x.type==='club')
      const handle=add(q.position,rotate(q.rotation,[0,-p.lever,0]))
      assert.ok(distance(handle,handAt(s,'R',t))<1e-8)
      const h=0.01
      const a=add(add(pose(s,p,t+h).position,pose(s,p,t-h).position),f.position,-2).map(x=>1e4*x/h**2)
      const predicted=add([0,-s.gravity,0],f.force,1/p.options.mass)
      assert.ok(distance(a,predicted)<0.002)
    }
  }
})
