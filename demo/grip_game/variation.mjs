import {seededRandom} from '../../pages/20260819100800_grip_algebra/siteswap_generator.js'

const scales=[
  [0,2,4,5,7,9,11], [0,2,3,5,7,8,10], [0,2,3,5,7,9,10],
  [0,2,4,6,7,9,11], [0,2,4,5,7,9,10], [0,2,3,5,7,8,11]
]
const pitchNames=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']

export function variation(seed){
  const random=seededRandom(seed)
  const pick=n=>Math.floor(random()*n)
  return {land:pick(4),shape:pick(5),pad:pick(4),hue:pick(360),
    mode:pick(scales.length),tonic:pick(12),grid:pick(3)}
}

export function nextSeed(previous){
  const before=variation(previous)
  const random=seededRandom(Math.floor(Math.random()*4294967296))
  for(;;){
    const seed=Math.floor(random()*4294967296)
    const after=variation(seed)
    const gap=Math.abs(before.hue-after.hue)
    if(gap>=30&&gap<=330&&Object.keys(before).every(k=>before[k]!==after[k]))return seed
  }
}

export const tunings=[12,19,24,31]

// Each timeline can be queried directly after a seek. Jitter stays below
// the stride, so only the current and previous indices can contain the beat.
function section(beat,seed,stride){
  const edge=i=>i*stride+(i?Math.floor(seededRandom(seed+Math.imul(i,17881))()*4)/2:0)
  let index=Math.floor(beat/stride)
  if(beat<edge(index))index--
  return {index,start:edge(index),end:edge(index+1)}
}

function chordName(notes,degree,edo){
  const nearest=Math.round(notes[0]),name=pitchNames[nearest%12]
  if(edo!==12){
    const cents=Math.round((notes[0]-nearest)*100)
    const offset=cents?(cents>0?'+':'')+cents+'c':''
    return name+offset+' · '+['I','II','III','IV','V','VI','VII'][degree]
  }
  const third=notes[1]-notes[0],fifth=notes[2]-notes[0],seventh=notes[3]-notes[0]
  if(fifth===6)return name+(seventh===9?'dim7':'m7b5')
  if(fifth===8)return name+'maj7#5'
  if(third===3)return name+(seventh===11?'m(maj7)':'m7')
  return name+(seventh===11?'maj7':'7')
}

export function harmony(beat,seed=27,edo=12){
  const {mode,tonic}=variation(seed)
  const phrase=section(beat,seed+71,7.5).index
  const change=section(beat,seed,3.5)
  const direction=seededRandom(seed+Math.floor(phrase/6))()<.5?1:5
  const intervals=scales[(mode+phrase*direction)%scales.length]
  const root=Math.round((tonic+7*Math.floor(phrase/2))%12*edo/12)
  const random=seededRandom(seed+Math.imul(change.index,17881))
  const degree=change.index%2?[2,3,4,5][Math.floor(random()*4)]:0
  // 45 is A two octaves below concert A. In 24 EDO the second
  // and sixth are lowered a quarter tone, as is the major third.
  const steps=intervals.map((n,i)=>Math.round(n*edo/12)+(edo===24?[0,-1,n===4?-1:0,0,0,-1,0][i]:0))
  const note=i=>45+(root+steps[i%7])*12/edo+12*Math.floor(i/7)
  const notes=[0,2,4,6,7,8,9].map(i=>note(degree+i))
  const scale=steps.map((_,i)=>note(i)%12)
  return {notes,scale,chord:chordName(notes,degree,edo)}
}

// Four beats are only the scheduler's delivery window. A rhythm or
// harmony crossing its edge carries on from its own original start.
export function improvise(bar,seed,heat,edo){
  const first=bar*4,last=first+4,events=[]
  function add(beat,voice,key,vel,pan,tag){
    if(beat>=first&&beat<last)events.push({at:beat-first,voice,key,vel,pan,tag})
  }
  const notesAt=beat=>harmony(beat,seed,edo).notes
  for(let beat=section(first,seed,3.5).start;beat<last;beat=section(beat,seed,3.5).end){
    add(beat,1,notesAt(beat)[0]-12,.53,-.08,'bass')
  }
  const {grid}=variation(seed)
  const rhythm=beat=>section(beat,seed+137,5.5)
  for(let part=rhythm(first);part.start<last;part=rhythm(part.end)){
    const {index,start,end}=part
    const random=seededRandom(seed^Math.imul(index+1,0x2a97c3))
    const pick=n=>Math.floor(random()*n)
    const swing=seededRandom(seed+Math.floor(index/3)+97)()<.5?1:2
    const division=3+(grid+index*swing)%3
    const steps=Math.ceil((end-start)*division)
    const density=Math.round(end-start)-1+pick(4),shift=pick(steps)
    const stride=1+pick(3)
    let degree=pick(3)
    add(start,2,0,.68,0,'groove')
    for(let i=0;i<steps;i++){
      const beat=start+i/division
      if((i*density+shift)%steps<density){
        degree=(degree+stride+(random()<.3?1:0))%6
        const voice=pick(2)
        add(beat,voice,notesAt(beat)[degree]+(voice?0:12),.34+.16*random()+heat*.1,voice?.32:-.32,'score')
      }
      if(i===1||i>1&&(i*(density+1)+shift)%steps<density){
        add(beat,2,i===1?3:pick(4),.26+random()*.23,.13,'groove')
      }
    }
    if(index%3===2)for(let i=1;i<5;i++)add(end-1+i/5,2,pick(4),.21+.047*i,.14-i*.06,'fill')
  }
  const random=seededRandom(seed+first)
  const delta=Math.SQRT2
  for(let i=Math.ceil(first/delta);i*delta<last;i++){
    const beat=i*delta
    if(i%5!==0)add(beat,0,notesAt(beat)[3+i%3],.19+random()*.1,.43,'drift')
  }
  for(let i=first*4;i<last*4;i++){
    if((i+4)%7===0)add(i/4+.018,2,2,.25+random()*.09,-.08,'cross')
  }
  return {score:'flow',chord:harmony(first,seed,edo).chord,events:events.sort((a,b)=>a.at-b.at)}
}
