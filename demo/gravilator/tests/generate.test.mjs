import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {convert,parse} from '../language.mjs'
import {fields} from '../space/properties.mjs'
import {world} from '../space/world.mjs'
import {generate,counts,orders,types} from '../generate/score.mjs'
import {sky} from '../generate/sky.mjs'

test('unordered multisets, ordered draws and permutations with repeated props',()=>{
  assert.equal(types.length,10)
  assert.equal(counts(1).combinations,10n)
  assert.equal(counts(2).combinations,55n)
  assert.equal(counts(2).sequences,100n)
  assert.equal(orders(['ring','poi','ring','ring','club']),20n)
  assert.ok(counts(5).recipes>counts(4).recipes)
  assert.equal(counts().recipes,Array.from({length:20},(_,i)=>counts(i+1).recipes).reduce((a,b)=>a+b))
})

test('numerology is repeatable and actually shapes the score',()=>{
  const results=new Set()
  for(const mode of ['free','root','prime','mirror']){
    const a=generate({seed:'72227',mode}),b=generate({seed:'72227',mode})
    assert.equal(a.code,b.code)
    const s=compile(a.code)
    results.add(a.code)
    if(mode==='root') assert.equal(s.props.length,2)
    if(mode==='prime') assert.ok([2,3,5,7,11,13,17,19].includes(s.props.length))
    if(mode==='mirror') assert.deepEqual(a.kinds,[...a.kinds].reverse())
    const ex=convert(a.code,'elixir')
    assert.deepEqual(parse(ex).rows,parse(a.code).rows)
    assert.deepEqual(world(compile(ex)).frame(47),world(s).frame(47))
  }
  assert.equal(results.size,4)
  assert.throws(()=>generate({seed:'-1'}))
  assert.throws(()=>generate({size:21}))
})

test('generated motions compile, vary, close at the seam and reach every field family',()=>{
  const seen=new Set(),origins=new Set()
  for(let i=1;i<=120;i++){
    const result=generate({seed:String(i),size:1+i%20})
    const s=compile(result.code)
    assert.equal(s.props.length,1+i%20)
    assert.ok(s.props.some(p=>p.options.visible!==0))
    for(const [kind,,opts] of parse(result.code).rows){
      for(const field of Object.keys(opts)) seen.add(kind+'.'+field)
      if(kind==='source') origins.add(opts.type)
    }
    if(i<=25){
      const w=world(s)
      for(const t of [0,Math.floor(s.period/2),s.period])
        for(const item of w.frame(t)) assert.ok([...item.position,...item.rotation,...item.scale].every(Number.isFinite))
    }
  }
  assert.equal(origins.size,11)
  const turn=generate({pattern:'turn',route:'Poi 3 · pirouette · backward to forward',seed:'8'})
  for(const key of Object.keys(compile(turn.code).options))seen.add('scene.'+key)
  for(const options of [{pattern:'petals',plane:'front',kind:'club',petals:3,radii:[0.1,0.08,0.12],wave:0.03},
    {pattern:'recovery'},{pattern:'hands',route:'Froggy cascade',approach:'late'},{pattern:'hands',route:'Under leg'},{pattern:'cascade',route:'3'},
    ...['club','ring','pipe'].map(kind=>({pattern:'petals',kind}))]){
    const {code}=generate({...options,seed:'1'})
    compile(code)
    for(const [kind,,opts] of parse(code).rows)for(const key of Object.keys(opts))seen.add(kind+'.'+key)
  }
  for(const [kind,keys] of Object.entries(fields))
    for(const key of keys) assert.ok(seen.has(kind+'.'+key),kind+'.'+key)
})

test('cosmology is a time-dependent playback layer with an exact off state',()=>{
  assert.equal(sky('off',4,20),null)
  for(const mode of ['solar','lunar','storm','drift']){
    const a=sky(mode,4,0)
    assert.deepEqual(sky(mode,4,0),a)
    assert.notDeepEqual(sky(mode,4,1),a)
    assert.notDeepEqual(sky(mode,5,0),a)
    assert.ok(a.tempo>0&&a.tempo<2)
  }
})

test('shuffle samples permutations of a fixed multiset and preserves the input',()=>{
  const mix=['ring','poi','ring']
  const variations=new Set()
  for(let i=1;i<=35;i++){
    const result=generate({seed:String(i),mix})
    variations.add(result.kinds.join(','))
    assert.deepEqual(compile(result.code).props.map(p=>p.kind).sort(),['poi','ring','ring'])
  }
  assert.deepEqual(mix,['ring','poi','ring'])
  assert.equal(BigInt(variations.size),orders(mix))
  assert.throws(()=>generate({mix:[]}))
  assert.throws(()=>generate({mix:['stone']}))
})

test('unseeded draws vary timing across the beat and can span the loop boundary',()=>{
  const results=new Set(Array.from({length:4},()=>generate({size:10}).code))
  assert.equal(results.size,4)
  const scores=Array.from({length:20},(_,i)=>compile(generate({seed:String(i+1)}).code))
  assert.ok(scores.some(s=>s.props.some(p=>p.flights.some(f=>f.at+f.duration>s.period))))
})

test('numerology narrows the counted type selections before sampling',()=>{
  assert.equal(counts(2,'mirror').sequences,10n)
  assert.equal(counts(3,'mirror').combinations,100n)
  assert.equal(counts(4,'mirror').combinations,55n)
  assert.equal(counts(5,'mirror').sequences,1000n)
  for(const [mode,allowed] of [['root',[1,2,3,4,5,6,7,8,9]],['prime',[2,3,5,7,11,13,17,19]]]){
    assert.equal(counts(0,mode).sequences,allowed.reduce((a,n)=>a+10n**BigInt(n),0n))
    assert.equal(counts(10,mode).sequences,10n**10n)
  }
})

test('full sets of diabolos vary stick direction and spacing within the string length',()=>{
  const score=compile(generate({seed:'42617',mix:Array(20).fill('diabolo')}).code)
  const spans=new Set(),angles=new Set()
  for(const p of score.props){
    const a=score.hands.get(p.hand),b=score.hands.get(p.other)
    const span=Math.hypot(...b.map((x,i)=>x-a[i]))
    spans.add(span.toFixed(2))
    assert.ok(span>0&&span<p.length)
    const angle=Math.atan2(b[2]-a[2],b[0]-a[0])*180/Math.PI
    angles.add(angle)
    assert.ok(Math.abs(angle-p.options.rotation[2])<0.001)
  }
  assert.ok(spans.size>1&&angles.size>1)
})
