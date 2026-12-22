import test from 'node:test'
import assert from 'node:assert/strict'
import {arrange,scoreBar,harmony} from '../composition.mjs'
import {nextSeed,variation} from '../variation.mjs'
import {Sounds} from '../audio.mjs'

const rhythm=bar=>bar.events.filter(e=>e.voice===2).map(e=>e.at)
test('free music changes scale and percussion immediately, then evolves within a round',()=>{
  const opening=new Set(),rhythms=new Set()
  for(let seed=1;seed<=32;seed++){
    const bars=Array.from({length:16},(_,i)=>arrange(i,'flow',seed))
    opening.add(bars[0].chord)
    rhythms.add(JSON.stringify(rhythm(bars[0])))
    assert.ok(new Set(bars.map(b=>b.chord)).size>=4)
    assert.ok(new Set(bars.map(b=>JSON.stringify(rhythm(b)))).size>=10)
    bars.forEach((bar,i)=>{
      for(const {at,key,voice} of bar.events){
        const {scale}=harmony(4*i+at,seed)
        assert.ok(scale.length>=5)
        assert.ok(at>=0&&at<4)
        if(voice===2)assert.ok([0,1,2,3].includes(key))
        else assert.ok(key>=32&&key<=92&&scale.includes(key%12))
      }
      assert.deepEqual(scoreBar(i,'flow',seed,0,120),bar)
    })
  }
  assert.ok(opening.size>=12)
  assert.ok(rhythms.size>=16)
})
test('seven catches follow the audible scale even across the scheduler lookahead',()=>{
  const sound=new Sounds(true)
  let time=0
  sound.time=()=>time
  sound.voice=()=>{}
  sound.start(120,{seed:8549})
  try{
    for(const beat of [0,7.99,8,11,16.3]){
      time=sound.clock.origin+beat/2
      sound.voice=()=>{}
      sound.schedule()
      const keys=[]
      sound.voice=({key})=>keys.push(key)
      sound.play([0,1,2,3,4,5,6],3,true,1)
      const {scale}=harmony(beat,8549)
      assert.equal(keys.length,14)
      const answer=harmony(beat+.094,8549).scale
      assert.ok(keys.every((key,i)=>(i%2?answer:scale).includes(key%12)))
    }
  }finally{sound.stop()}
})
test('consecutive remixes change the setting, silhouette, landing, palette and music together',()=>{
  let seed=123456
  for(let i=0;i<80;i++){
    const next=nextSeed(seed)
    const a=variation(seed),b=variation(next)
    for(const key of ['land','shape','pad','mode','tonic','grid'])assert.notEqual(a[key],b[key])
    assert.ok(Math.abs(a.hue-b.hue)>=30&&Math.abs(a.hue-b.hue)<=330)
    assert.notDeepEqual(rhythm(arrange(0,'flow',seed)),rhythm(arrange(0,'flow',next)))
    assert.deepEqual(variation(next),b)
    seed=next
  }
})
test('a long session does not repeat the same harmonic and rhythmic cycle',()=>{
  const keys=i=>harmony(i*4,27).scale
  const grid=i=>rhythm(arrange(i,'flow',27))[1]
  const phrase=(start,read)=>Array.from({length:48},(_,i)=>read(start+i))
  for(const read of [keys,grid])assert.notDeepEqual(phrase(0,read),phrase(48,read))
})
test('the game keeps improvising after a fixed music study and preserves tempo when paused',()=>{
  const sound=new Sounds(true,{style:'H',offset:1})
  sound.seed=54
  let time=0
  const hits=[]
  sound.time=()=>time
  sound.voice=(e,at)=>hits.push({at,note:[e.at,e.voice,e.key]})
  for(const beat of [0,8]){
    hits.length=0
    sound.start(100,{beat})
    try{
      for(time=sound.clock.origin+beat*.6;time<sound.clock.origin+(beat+4)*.6;time+=.02)sound.schedule()
      const expected=scoreBar(beat/4,'flow',54,0,100,1).events.map(e=>[e.at,e.voice,e.key])
      const end=sound.clock.origin+(beat+4)*.6
      assert.deepEqual(hits.filter(e=>e.at<end).map(e=>e.note),expected)
    }finally{sound.stop()}
  }
})
test('the echo changes with the landscape and fits the delay line at every tempo',()=>{
  const taps=new Set()
  for(let seed=1;seed<64;seed++){
    const s=new Sounds(true)
    s.seed=seed
    for(const bpm of [45,75,120,180]){
      const tap=s.acoustics(bpm).delay
      assert.ok(tap>0&&tap<=.8)
      if(bpm===120)taps.add(tap)
    }
  }
  assert.equal(taps.size,4)
})
