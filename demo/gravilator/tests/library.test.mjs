import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples, descriptions} from '../examples.mjs'

// A row per thrown ball, a column per nonempty launch. Sort rows to forget
// names. Quotient out a change of origin, reversal and verbatim repetition.
function signature(scene){
  const balls=scene.props.filter(p=>p.flights.length)
  const ticks=[...new Set(balls.flatMap(b=>b.flights.map(f=>f.at)))].sort((a,b)=>a-b)
  const columns=ticks.map(t=>balls.map(b=>Number(b.flights.some(f=>f.at===t))).join(''))
  if(!columns.length) return ''
  const n=columns.findIndex((_,i)=>i>0 && columns.length%i===0 && columns.every((c,j)=>c===columns[j%i]))
  const unit=n<0 ? columns : columns.slice(0,n)
  const variants=[]
  for(const order of [unit,[...unit].reverse()]){
    for(let i=0;i<unit.length;i++){
      const cycle=order.slice(i).concat(order.slice(0,i))
      variants.push(balls.map((_,j)=>cycle.map(c=>c[j]).join('')).sort().join('/'))
    }
  }
  return variants.sort()[0]
}

test('at least 200 independent launch structures without any mirrored, renamed or retimed studies',()=>{
  const seen=new Map(), collisions=[]
  for(const [name,source] of Object.entries(examples)){
    const scene=compile(source)
    const key=signature(scene)
    if(descriptions[name].family==='Studies'){
      if(seen.has(key)) collisions.push([name,seen.get(key)])
      seen.set(key,name)
    }
  }
  assert.deepEqual(collisions,[])
  assert.ok(seen.size>=200,String(seen.size))
})

// Compare the actual routes, ignoring the names and positions of the grips.
// Count undirected edges and local neighbours, including branches and returns.
// Sorting per-station profiles forgets rotation, reflection and relabelling.
function network(scene){
  const graph=new Map()
  function visit(a,b){
    if(!graph.has(a)) graph.set(a,new Map())
    const edges=graph.get(a)
    edges.set(b,(edges.get(b)??0)+1)
  }
  for(const p of scene.props) for(const {from,to} of p.flights){
    visit(from,to)
    visit(to,from)
  }
  const gcd=(a,b)=>b?gcd(b,a%b):a
  const factor=[...graph.values()].flatMap(edges=>[...edges.values()]).reduce(gcd,0)
  const profile=edges=>[...edges.values()].map(n=>n/factor).sort((a,b)=>a-b).join(',')
  return [...graph.values()].map(edges=>profile(edges)+'('+[...edges.keys()].map(k=>profile(graph.get(k))).sort().join('/')+')').sort().join(' ')
}

test('spatial studies differ in their passing networks and keep several objects moving',()=>{
  const keys=new Set(),footprints=new Map(),staticScenes=[],sparse=[]
  for(const [name,code] of Object.entries(examples)){
    if(descriptions[name].family!=='Studies') continue
    const scene=compile(code), flights=scene.props.flatMap(p=>p.flights)
    const passes=flights.filter(f=>{
      const a=scene.hands.get(f.from), b=scene.hands.get(f.to)
      return Math.hypot(a[0]-b[0],a[2]-b[2])>0.3
    })
    if(passes.length<flights.length*0.75) staticScenes.push(name)
    let overlap=0
    for(let t=0;t<scene.period;t++)
      if(flights.filter(f=>(t+scene.period-f.at)%scene.period<f.duration).length>=2) overlap++
    if(overlap<scene.period*0.5) sparse.push(name)
    // Collapse repeated trips and opposite directions into a single line on the floor.
    const floor=id=>{const [x,,z]=scene.hands.get(id);return [x,z].join(',')}
    const lines=flights.map(f=>[floor(f.from),floor(f.to)].sort().join('/'))
    const footprint=[...new Set(lines)].sort().join(' ')
    assert.ok(!footprints.has(footprint),name+' retraces '+footprints.get(footprint))
    footprints.set(footprint,name)
    const key=network(scene)
    assert.ok(!keys.has(key),'repeated route network in '+name)
    keys.add(key)
  }
  assert.equal(staticScenes.length,0,'mostly vertical: '+staticScenes.length+' including '+staticScenes.slice(0,4))
  assert.equal(sparse.length,0,'mostly solitary: '+sparse.length+' including '+sparse.slice(0,4))
  assert.ok(keys.size>=200,'independent passing networks: '+keys.size)
})

test('extreme scenes count simulated props, including simultaneous tether and flight dynamics',()=>{
  const extreme=Object.keys(examples).filter(k=>descriptions[k].family==='Extreme')
  assert.ok(extreme.length>=10)
  const sizes=[],networks=new Set()
  let mixed=0
  for(const k of extreme){
    const s=compile(examples[k])
    sizes.push(s.props.length)
    assert.ok(s.props.length>=16,k)
    assert.ok(s.props.every(p=>p.frames||p.flights.length),k)
    const poi=s.props.filter(p=>p.frames)
    if(poi.length && poi.length<s.props.length) mixed++
    if(poi.length<s.props.length) networks.add(network(s))
    for(const p of poi) assert.ok(p.frames.every(f=>f.position.every(Number.isFinite)),k)
  }
  assert.ok(Math.max(...sizes)>=64)
  assert.ok(mixed>=5)
  assert.ok(networks.size>=8)
})

test('a full ensemble uses exactly 64 hands and props and refuses a 65th of either kind',()=>{
  const source=examples['Orbital foundry']
  const s=compile(source)
  assert.equal(s.hands.size,64)
  assert.equal(s.props.length,64)
  assert.throws(()=>compile(source.replace(/end$/,'hand :Extra, at: [0,0,0]\nend')),/64 distinct hands/)
  assert.throws(()=>compile(source.replace(/end$/,'ball :Extra, hand: :H0\nend')),/64 distinct prop/)
})

test('the mixed collection contains exactly the scores combining throws with poi',()=>{
  const mixed=[]
  for(const [name,source] of Object.entries(examples)){
    const {props}=compile(source)
    const both=props.some(p=>p.tether)&&props.some(p=>p.flights.length)
    assert.equal(Boolean(descriptions[name].mixed),both,name)
    if(both) mixed.push(name)
  }
  assert.ok(mixed.length>=42)
})
