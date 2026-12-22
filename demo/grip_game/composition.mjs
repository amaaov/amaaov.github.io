import {improvise,harmony} from './variation.mjs'

export {harmony}

// A 60-tick release score takes one bar of 4/4. At 120 BPM the source
// timing is exact. The two calendars share the same incidence matrix.
// Rows are [release tick, hand, prop]. A simultaneous packet keeps both notes.
export const charts = {
  H:[[0,0,0],[0,1,2],[10,0,0],[15,1,1],[20,0,0],[30,0,2],[30,1,0],[40,0,1],[45,1,0],[50,0,1]],
  O:[[0,0,0],[6,0,2],[6,1,1],[12,0,0],[24,1,0],[26,0,1],[36,0,0],[36,1,2],[46,0,1],[48,1,0]]
}
function dice(n){
  let x=n|0
  return ()=>{x=(Math.imul(x,1664525)+1013904223)|0; return (x>>>0)/4294967296}
}
// In the exact studies the kantele is the left hand and the handpan is
// the right. Only the drum and the free arrangement wander off the grid.
export function arrange(bar,style='flow',seed=27,heat=0,edo=12){
  if(style==='flow')return improvise(bar,seed,heat,edo)
  const {chord}=harmony(bar*4,seed,edo),score=style
  const roll=dice(Math.imul(bar+3,0x2a97c3)^seed)
  const notesOut=[]
  function add(at,voice,key,vel,pan=0,tag='groove'){
    if(at>=0&&at<4)notesOut.push({at,voice,key,vel,pan,tag})
  }
  for(const [tick,hand,id] of charts[score]){
    const {notes}=harmony(bar*4+tick/15,seed,edo)
    const strong=tick===0||tick===30||tick===36
    const vel=(strong?.61:.35)+roll()*.13+heat*.055
    add(tick/15,hand,notes[id]+(hand?0:12),vel,hand?.32:-.37,'score')
  }
  add(0,2,0,.74,0)
  const accents=bar%4===3?[2.25,3.5]:bar%2?[1.75,2.5]:[1.5,2.75]
  accents.forEach((v,i)=>add(v+.008,2,i?0:1,.46+roll()*.12,i?0:-.14))
  for(const i of [1,4,7,10]){
    if(roll()<.30&&i!==4)continue
    add(i/3+.017*Math.sin(bar+i),2,i===4||i===10?1:3,.27+roll()*.21,.13)
  }
  for(let i=0;i<16;i++){
    if((bar*16+i+4)%7===0)add(i/4+.018,2,2,.36+roll()*.09,-.08,'cross')
    else if(i%2&&roll()<.18+heat*.15)add(i/4+.032,2,3,.18+roll()*.12,.21)
  }
  if(bar%4===3){
    // A five-stroke broken fill that arrives just short of the downbeat.
    for(const i of [0,1,3,4])add(3+i/5,2,[0,3,1,1,2][i],.29+.048*i,.14-i*.06,'fill')
  }
  return {score,chord,events:notesOut.sort((a,b)=>a.at-b.at)}
}

// Project a continuous independent drum calendar onto the current melodic
// bar. Integer bar products preserve the exact downbeat when clocks rejoin.
export function scoreBar(bar,style,seed,heat,bpm,offset=0,edo=12){
  const music=arrange(bar,style,seed,heat,edo)
  if(offset===0)return music
  const drum=bpm+offset
  if(!Number.isFinite(drum)||bpm<=0||drum<=0)throw new RangeError('Stopped pulse')
  const events=music.events.filter(e=>e.voice!==2)
  const a=Math.floor(bar*drum/bpm),z=Math.ceil((bar+1)*drum/bpm)
  for(let k=a;k<z;k++){
    const percussion=k===bar?music:arrange(k,style,seed,heat,edo)
    const markers=style==='flow'
      ?[0,1,2,3].filter(at=>!percussion.events.some(e=>e.voice===2&&e.at===at))
      :[1,2,3]
    const pulse=markers.map(at=>({at,voice:2,key:3,vel:.255,pan:.1,tag:'pulse'}))
    for(const e of [...percussion.events,...pulse]){
      if(e.voice!==2)continue
      const local=4*(k*bpm-bar*drum)+e.at*bpm
      if(local>=0&&local<4*drum)events.push({...e,at:local/drum})
    }
  }
  return {...music,events:events.sort((a,b)=>a.at-b.at)}
}
// Echo is an independent rhythm game. Both passes of a call use the
// same chord, timbre, target times and pitches, even across a chord change.
const calls=[
 [[.5,0],[1.5,1],[2.5,2]],
 [[.5,2],[1,0],[2,1],[3,0]],
 [[.5,1],[1.25,0],[2.5,2],[3,1]],
 [[.4,0],[1.2,2],[1.6,1],[2.4,0],[3.2,2]],
 [[.5,2],[1,1],[5/3,0],[7/3,2],[3,1]],
 [[.5,1],[1.25,2],[1.75,0],[2.25,1],[2.75,0],[3.5,2]]
]
export const totalCalls=calls.length
export function callFor(level,seed=27,edo=12){
  const {notes}=harmony(level*8,seed,edo)
  const roll=dice(seed+Math.imul(17123,level))
  const form=level<calls.length?calls[level]:calls[Math.floor(roll()*calls.length)]
  const turn=level<calls.length?0:1+Math.floor(roll()*2)
  return form.map(([at,id],i)=>{
    const voice=(id+turn)%3
    // Later rounds rotate the three timbres and displace interior notes.
    if(level>=calls.length&&i>0&&i<form.length-1)at+=(roll()-.5)*.24
    return {
    at,voice,key:voice===2?(i%2?1:0):notes[(i+level)%3]+(voice?0:12),
    vel:.94,pan:[-.16,.16,0][voice],tag:'cue'
    }
  })
}
export class Echo {
  constructor(seed=27,edo=12){
    this.edo=edo
    this.level=0
    this.seed=seed
    this.pair=0
    this.recoveries=0
    this.failed=false
    this.last=null
    this.reset()
  }
  reset(){this.targets=callFor(this.level,this.seed,this.edo);this.matched=new Set();this.extra=0}
  advance(bar){
    const pair=Math.floor(bar/2)
    if(pair<=this.pair)return
    const count=this.matched.size,total=this.targets.length
    const clear=count===total&&this.extra===0
    this.last={count,total,clear,extra:this.extra,recovered:clear&&this.failed}
    if(this.last.recovered)this.recoveries++
    this.failed=!clear
    if(clear)this.level++
    this.pair=pair
    this.reset()
  }
  strike(at,voice,bpm){
    const limit=Math.min(.235,.155*bpm/60)
    const i=this.targets.findIndex((t,i)=>!this.matched.has(i)&&t.voice===voice&&Math.abs(t.at-at)<=limit)
    if(i<0){this.extra++;return false}
    this.matched.add(i)
    return true
  }
}
