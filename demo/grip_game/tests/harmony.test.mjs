import test from 'node:test'
import assert from 'node:assert/strict'
import {harmony,scoreBar,callFor} from '../composition.mjs'
import {Sounds} from '../audio.mjs'
import {sourceFor} from '../timbre.mjs'

const close=(a,b)=>Math.abs(a-b)<1e-8
const inScale=(key,scale)=>scale.some(p=>close((key-p)/12,Math.round((key-p)/12)))

test('chords, scales and bass move across four-beat boundaries independently',()=>{
  const changes=[],scales=[],bass=[]
  for(let i=1;i<=128;i++){
    const beat=i/2
    const a=harmony(beat-.01,401),b=harmony(beat,401)
    if(a.chord!==b.chord)changes.push(beat)
    if(!a.scale.every(p=>b.scale.some(q=>close(p,q))))scales.push(beat)
  }
  for(let i=0;i<16;i++){
    const {events}=scoreBar(i,'flow',401,0,110)
    for(const e of events)if(e.tag==='bass'){
      const at=i*4+e.at
      assert.equal(e.key,harmony(at,401).notes[0]-12)
      bass.push(at)
    }
  }
  assert.ok(changes.some(t=>t%4&& !scales.includes(t)))
  assert.ok(scales.some(t=>t%4))
  assert.ok(bass.some(t=>t%4))
  assert.ok(!bass.includes(4)||!bass.includes(8))
  assert.ok(bass.some(t=>changes.includes(t)&&!scales.includes(t)))
  assert.ok(changes.some(t=>t%1))
})
for(const edo of [12,19,24,31]){
  test(edo+' equal steps per octave reach the sampler at the time of each note',()=>{
    for(const style of ['flow','H','O']){
      const keys=[]
      for(let i=0;i<15;i++){
        const {events}=scoreBar(i,style,487,0,97,2,edo)
        for(const e of events){
          if(e.voice===2)continue
          const {scale}=harmony(i*4+e.at,487,edo)
          assert.ok(inScale(e.key,scale))
          keys.push(e.key)
          const src=sourceFor(e.voice,e.key)
          const steps=((src.key-69)/12+Math.log2(src.speed))*edo
          assert.ok(close(steps,Math.round(steps)))
        }
      }
      assert.equal(keys.some(key=>!Number.isInteger(key)),edo!==12)
    }
    const call=callFor(0,487,edo)
    for(const e of call)if(e.voice!==2)assert.ok(inScale(e.key,harmony(0,487,edo).scale))
  })
}
test('saved tuning is validated and live catches use the current tuned harmony',()=>{
  for(const edo of [0,null,'24',19.1,100])assert.equal(new Sounds(true,{edo}).edo,12)
  const sound=new Sounds(true,{edo:24})
  assert.equal(sound.edo,24)
  let time=0
  sound.time=()=>time
  sound.voice=()=>{}
  sound.start(120,{seed:67,beat:3.25})
  try{
    for(const beat of [3.25,4,6.99,7,9.25,12.5]){
      time=sound.clock.origin+beat/2
      const keys=[]
      sound.voice=e=>keys.push(e.key)
      sound.play([0,1,2,3,4,5,6],1,false,2)
      assert.deepEqual(keys,harmony(beat,67,24).notes)
    }
  }finally{sound.stop()}
})
test('the tuning preview plays a quarter tone from the selected scale',()=>{
  const sound=new Sounds(true,{edo:24})
  const keys=[]
  sound.voice=e=>keys.push(e.key)
  sound.audition()
  assert.ok(keys.some(key=>key%1===.5))
  assert.ok(keys.every(key=>inScale(key,harmony(0,sound.seed,24).scale)))
})
test('the offset drum marks every beat once even when the phrase starts between beats',()=>{
  const beats=[]
  for(let i=0;i<60;i++){
    for(const e of scoreBar(i,'flow',401,0,60,1).events){
      const t=(4*i+e.at)*61/60
      if(e.voice===2&&close(t,Math.round(t)))beats.push(Math.round(t))
    }
  }
  assert.deepEqual(beats,Array.from({length:244},(_,i)=>i))
})
