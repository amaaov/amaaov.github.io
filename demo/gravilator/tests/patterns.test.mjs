import test from 'node:test'
import assert from 'node:assert/strict'
import {patternPlan} from '../generate/pattern.mjs'
import {sampler} from '../generate/domain.mjs'
import {generate,counts,types} from '../generate/score.mjs'
import {compile} from '../compiler.mjs'
import {convert} from '../language.mjs'
import {observe} from '../model.mjs'
import {scheduleEvents} from '../../../pages/20260819100800_grip_algebra/siteswap.js'

test('type restrictions apply before counting, mirroring and drawing',()=>{
  const pool=['club','ring']
  assert.equal(counts(3,'free',pool).combinations,4n)
  assert.equal(counts(3,'mirror',pool).sequences,4n)
  for(const mode of ['free','root','prime','mirror']){
    const {kinds,code}=generate({size:7,mode,pool,seed:'812'})
    assert.equal(kinds.length,7)
    assert.ok(kinds.every(k=>pool.includes(k)))
    if(mode==='mirror')assert.deepEqual(kinds,kinds.slice().reverse())
    assert.ok(compile(code).props.every(p=>p.options.visible))
  }
})

test('generated words replay as siteswap routes with a closed labelled cycle',()=>{
  for(const pattern of ['loop','sequence']){
    const settings={pattern,beats:8,temperature:80,mix:['ball','club','ring'],seed:'235'}
    const {words,beat,code}=generate(settings)
    assert.equal(words.length,pattern==='loop'?1:2)
    assert.equal(new Set(words).size,words.length)
    for(const word of words)assert.equal(scheduleEvents(word).ballCount,3)
    const s=compile(code),loop=scheduleEvents(words.join(''),false,s.period/beat-1)
    assert.equal(loop.period,8)
    assert.equal(s.period,beat*loop.cycleLength)
    const flights=s.props.flatMap(p=>p.flights).sort((a,b)=>a.at-b.at)
    const events=loop.events.filter(e=>e.beat>=0).sort((a,b)=>a.beat-b.beat)
    assert.deepEqual(flights.map(f=>[f.at,f.duration,f.from,f.to]),
      events.map(e=>[beat*e.beat,beat*(e.height-.5),'LR'[e.fromHand],'LR'[e.toHand]]))
    assert.equal(generate(settings).code,code)
    assert.equal(s.paths.size,0)
    const mixed=compile(generate({...settings,manipulate:true}).code)
    assert.ok(mixed.paths.size>0)
    assert.deepEqual(observe(mixed).signs,observe(s).signs)
  }
})

test('full hold is a measured interval, exclusion holds over the seam',()=>{
  for(const pattern of ['free','loop','sequence'])for(const hold of ['include','avoid']){
    for(const n of [1,2,3,7,19,20]){
      const options={seed:String(n),pattern,beats:15,hold,temperature:96,
        manipulate:pattern!=='free',mix:Array(n).fill('ring')}
      const {code,beat}=generate(options)
      const s=compile(convert(code,'elixir'))
      assert.equal(s.period%(15*beat),0)
      const seen=observe(s).counts.κ
      assert.equal(seen>0,hold==='include')
      assert.ok(seen<s.period)
      assert.ok(s.props.every(p=>p.flights.length))
    }
  }
})

test('free movement responds to temperature and still supports driven props',()=>{
  const base={seed:'7845',mix:['poi','diabolo','ball','club'],pattern:'free',beats:10}
  const a=generate({...base,temperature:0}),b=generate({...base,temperature:100})
  const [cold,hot]=[a,b].map(x=>compile(x.code))
  assert.equal(cold.period,10*a.beat)
  assert.equal(hot.period,10*b.beat)
  assert.equal(cold.props.filter(p=>p.flights.length).length,2)
  assert.notDeepEqual(cold.props.map(p=>p.flights),hot.props.map(p=>p.flights))
  assert.ok(cold.props.find(p=>p.kind==='poi').frames&&cold.props.find(p=>p.kind==='diabolo').other)
  assert.equal(generate({...base,temperature:0}).code,a.code)
  const low=generate({...base,pattern:'loop',temperature:0})
  assert.deepEqual(low.words,['2222222222'])
  assert.notDeepEqual(generate({...base,pattern:'loop',temperature:100}).words,low.words)
})

test('invalid choices leave an explicit route to correction',()=>{
  for(const options of [{beats:17},{beats:1.5},{pattern:'sequence',beats:2},{hold:'sometimes'},
    {pattern:'xyz'},{temperature:-1},{temperature:101},{pool:[]},{pool:['xyz']},
    {mix:['poi'],hold:'avoid'},{pool:['diabolo'],pattern:'loop'}])
    assert.throws(()=>generate(options))
  for(const kind of types){
    const {code}=generate({pool:[kind],size:2,seed:'12',hold:'include'})
    assert.ok(observe(compile(code)).counts.κ)
  }
})

test('wide packets keep a replayable landing order at both phrase boundaries',()=>{
  const {words,length,code}=generate({pattern:'sequence',hold:'include',temperature:50,
    size:19,beats:16,seed:'797',manipulate:true,pool:['ring','scarf','ball','club']})
  assert.ok(words.every(w=>w.includes('[')))
  for(const w of [...words,words.join('')]){
    const replay=scheduleEvents(w,false,0)
    assert.equal(replay.ballCount,19)
    assert.ok(replay.cycleLength<=2*length)
  }
  assert.equal(compile(convert(code,'elixir')).props.length,19)
})

test('inventory counts and mirrored exact quantities respect supported equipment',()=>{
  assert.equal(counts(2,'free',['ball','poi','diabolo'],true).sequences,5n)
  assert.equal(counts(2,'mirror',['ball','poi'],true).combinations,1n)
  const mix=['ring','ball','poi','ball','ring']
  const result=generate({mix,mode:'mirror',pattern:'loop',seed:'412'})
  assert.deepEqual(result.kinds,result.kinds.slice().reverse())
  assert.deepEqual(result.kinds.slice().sort(),mix.slice().sort())
  assert.equal(scheduleEvents(result.words[0]).ballCount,4)
  assert.throws(()=>generate({mix:['ball','poi'],mode:'mirror'}),/Mirror/)
})

test('an immediate rethrow has no time to carry, so manipulation turns the prop in flight',()=>{
  const options={pattern:'sequence',mix:['poi','ring'],hold:'avoid',seed:'152',temperature:0}
  const basic=generate(options),mixed=generate({...options,manipulate:true})
  const s=compile(mixed.code)
  assert.equal(s.paths.size,0)
  assert.equal(observe(s).counts.κ,0)
  assert.deepEqual(basic.words,mixed.words)
  assert.equal(mixed.motion,'Flight turn')
  assert.notDeepEqual(compile(basic.code).props.find(p=>p.kind==='ring').options.spin,
    s.props.find(p=>p.kind==='ring').options.spin)
})

test('a sequence changes rhythm even if the second word would repeat the first',()=>{
  const {words:[a,b]}=patternPlan(1,{pattern:'sequence',beats:6,temperature:42},sampler('11'),0)
  assert.ok(!a.repeat(2*b.length).includes(b.repeat(a.length)),a+' → '+b)
})

test('ordinary manipulations share two moving hands, including at the seam',()=>{
  const {code}=generate({pattern:'loop',mix:Array(4).fill('ring'),beats:8,temperature:0,
    hold:'avoid',manipulate:true,seed:'411'})
  const scene=compile(code)
  assert.equal(scene.hands.size,2)
  assert.equal(scene.paths.size,2)
  for(const path of scene.paths.values())assert.equal(path.length,8)
})
