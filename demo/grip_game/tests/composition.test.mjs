import test from 'node:test'
import assert from 'node:assert/strict'
import {charts,arrange,harmony,scoreBar,callFor,Echo,totalCalls} from '../composition.mjs'
import {generate,rate,sourceFor} from '../timbre.mjs'
import {Sounds} from '../audio.mjs'
import {compile,chart,sample} from '../engine.mjs'

const times=n=>Array.from({length:n},(_,i)=>i)
function census(events,dwell){
  const occ=[0,0,0,0]
  let overloaded=0
  for(let t=0;t<60;t++){
    const held=events.filter(([end])=>(end-1-t+60)%60<dwell)
    occ[held.length]++
    overloaded+=Number(new Set(held.map(e=>e[1])).size!==held.length)
  }
  const f2=events.reduce((sum,[end,hand,id])=>{
    const gap=Math.min(...events.filter(e=>e[2]===id&&e[0]!==end).map(e=>(e[0]-end+60)%60))
    return sum+(gap-dwell)**2
  },0)
  return {occ,overloaded,f2}
}
test('Two release calendars share a routing matrix, not the same intervals',()=>{
  for(const name of ['H','O']){
    const score=charts[name]
    assert.deepEqual(times(2).map(h=>times(3).map(i=>score.filter(e=>e[1]===h&&e[2]===i).length)),[[3,2,1],[2,1,1]])
    const notes=arrange(0,name).events.filter(x=>x.tag==='score')
    assert.deepEqual(notes.map(e=>[Math.round(e.at*15),e.voice]),score.map(([at,h])=>[at,h]))
    assert.deepEqual(census(score,2).occ,[44,12,4,0])
  }
  assert.deepEqual(census(charts.H,4),{occ:[28,24,8,0],overloaded:0,f2:2620})
  assert.deepEqual(census(charts.O,4),{occ:[32,16,12,0],overloaded:0,f2:2440})
  assert.equal(census(charts.H,7).overloaded,0)
  assert.equal(census(charts.O,7).overloaded,2)
})
test('Phase drift. At 60 and 61 a shared pulse at 60 s is not a shared bar line',()=>{
  const all=times(61).flatMap(b=>scoreBar(b,'H',27,0,60,1).events
    .filter(e=>e.voice===2&&(e.at===0||e.tag==='pulse'||e.vel===.74))
    .map(e=>[b*4+e.at,e.tag]))
  assert.deepEqual(all.filter(([s])=>Number.isInteger(s)).map(e=>e[0]),[0,60,120,180,240])
  assert.deepEqual(all.filter(([s,tag])=>Number.isInteger(s)&&tag!=='pulse').map(e=>e[0]),[0,240])
  assert.equal(all.filter(([s])=>s<60).length,61)
})
test('A drum calendar with its own BPM neither restarts nor drops hits across the cut',()=>{
  for(const [bpm,offset] of [[45,-2],[75,2],[96,7],[180,1]]){
    const drum=bpm+offset
    const bars=bpm
    const heard=times(bars).flatMap(b=>scoreBar(b,'flow',27,0,bpm,offset).events.filter(e=>e.voice===2&&e.tag!=='pulse')
      .map(e=>Math.round((4*b+e.at)/bpm*1e8)))
    const written=times(drum).flatMap(b=>arrange(b).events.filter(e=>e.voice===2)
      .map(e=>Math.round((4*b+e.at)/drum*1e8)))
    assert.equal(heard.length,written.length)
    heard.forEach((value,i)=>assert.ok(Math.abs(value-written[i])<=1))
  }
})
test('Flow has cross-bar accents, an independent sqrt(2) pulse, rests and repeatable harmony',()=>{
  const bars=times(112).map(i=>arrange(i))
  assert.deepEqual(arrange(20),bars[20])
  assert.ok(new Set(bars.map(x=>x.chord)).size>=10)
  const stamps=tag=>bars.flatMap((b,i)=>b.events.filter(e=>e.tag===tag).map(e=>4*i+e.at))
  for(const s of stamps('drift'))assert.ok(Math.abs(s/Math.SQRT2-Math.round(s/Math.SQRT2))<1e-10)
  for(const s of stamps('cross'))assert.equal((Math.round(4*(s-.018))+4)%7,0)
  assert.ok(stamps('drift').length>180&&stamps('fill').length>30)
  assert.ok(bars.every(b=>b.events.every(e=>e.at>=0&&e.at<4&&e.vel>0&&e.vel<=1)))
  assert.equal(harmony(0).chord,bars[0].chord)
})
test('Echo repeats after an omission or extra tap and can recover without a restart',()=>{
  const e=new Echo()
  const original=e.targets
  e.advance(2)
  assert.deepEqual(e.targets,original)
  for(const t of e.targets)assert.equal(e.strike(t.at,t.voice,96),true)
  assert.equal(e.strike(.5,0,96),false)
  e.advance(4)
  assert.equal(e.level,0)
  for(const t of e.targets)assert.ok(e.strike(t.at+.02,t.voice,96))
  e.advance(6)
  assert.equal(e.level,1)
  assert.equal(e.recoveries,1)
  assert.equal(e.last.recovered,true)
  assert.ok(!e.strike(e.targets[0].at,(e.targets[0].voice+1)%3,96))
  assert.ok(!e.strike(e.targets[0].at+.35,e.targets[0].voice,96))
})
test('The six teaching phrases and subsequent variations admit an exact reply',()=>{
  const e=new Echo()
  for(let i=0;i<80;i++){
    assert.deepEqual(e.targets,callFor(i))
    for(const t of e.targets)assert.ok(e.strike(t.at,t.voice,180))
    e.advance(2*i+2)
    assert.equal(e.level,i+1)
  }
  assert.notDeepEqual(callFor(totalCalls),callFor(0))
})
test('Each timbre produces bounded non-silent PCM with a fading tail',()=>{
  for(const [voice,key] of [[0,64],[1,48],[2,0],[2,1],[2,2],[2,3]]){
    const wave=generate(voice,key)
    assert.ok(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<.95))
    assert.ok(wave.some(x=>Math.abs(x)>.3))
    assert.ok(Math.abs(wave.at(-1))<.001)
    assert.ok(wave.length>rate*.13)
    assert.ok(sourceFor(voice,key).speed>0)
  }
})
test('Overlapping scheduler windows queue each onset once, including a bar boundary',()=>{
  const s=new Sounds(true),hits=[]
  let now=0
  s.time=()=>now
  s.voice=(e,at)=>hits.push([e.voice,e.key,at])
  s.start(120,{scene:'jam'})
  try{
    for(now=0;now<10;now+=.023)s.schedule()
    const before=hits.filter(e=>e[2]<10.095-1e-6)
    const expected=times(5).flatMap(b=>arrange(b).events.map(e=>[e.voice,e.key,.095+(4*b+e.at)/2]))
    assert.equal(before.length,expected.length)
    before.forEach(([voice,key,t],i)=>{
      assert.deepEqual([voice,key],expected[i].slice(0,2))
      assert.ok(Math.abs(t-expected[i][2])<1e-12)
    })
  }finally{s.stop()}
  assert.equal(s.clock,null)
})
test('The game distinguishes close positive dwell gaps, exact ties and small overlaps',()=>{
  const before=compile(0,.499999999),tie=compile(0,.5),after=compile(0,.500000001)
  assert.equal(before.stats.spans.length,6)
  assert.equal(before.stats.segments.length,12)
  assert.ok(before.stats.spans.every(t=>Math.abs(.4*t-8e-10)<1e-15))
  assert.equal(tie.stats.spans.length,0)
  assert.ok(tie.stats.segments.every(s=>s.q===1))
  assert.ok(Math.abs(after.stats.occ[2]-2e-9)<1e-15)
  assert.throws(()=>compile(2,.5),/Dwell is too long/)
})
test('Fractional dwell does not lose a packet at a chart seam',()=>{
  for(const pattern of times(7)){
    const count=chart(compile(pattern)).length
    for(const ratio of [.086,.090,.094,.102,.106,.25,.499999999]){
      const p=compile(pattern,ratio)
      const notes=chart(p)
      assert.equal(notes.length,count)
      for(const note of notes)for(const id of note.ids)assert.ok(sample(p,note.t,true)[id].held)
    }
  }
})
