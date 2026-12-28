import {fromJSON} from './language.mjs'

// Each row is a pair of wrist positions at one beat. Negative Z is
// in front of the performer. Mirroring exchanges the anatomical hands.
const mirror=pair=>pair.slice().reverse().map(([x,y,z])=>[-x,y,z])
const pair=(x,y,z=-0.38)=>[[-x,y,z],[x,y,z]]
const mills=[
  [[0.19,1.51,-0.41],[-0.14,1.22,-0.31]],
  [[-0.18,1.32,-0.39],[0.12,1.32,-0.34]],
  [[0.1,1.18,-0.31],[-0.23,1.52,-0.41]]
]
const crossed=[
  [[0.12,1.52,-0.43],[-0.19,1.31,-0.31]],
  [[0.19,1.52,-0.43],[-0.12,1.26,-0.31]]
]
const weave=[
  [[0.23,1.5,-0.52],[0.35,1.26,-0.5]],
  [[0.21,1.26,-0.51],[0.08,1.5,-0.54]],
  [[-0.27,1.27,-0.52],[0.25,1.4,-0.52]]
]

export const gestures=new Map([
  ['Mills Mess',mills],
  ['Seb’s Mess study',mills.slice().reverse().map(row=>row.map(([x,y,z])=>[x,2.76-y,z]))],
  ['Cross-hand cascade',crossed],
  ['Three-beat poi weave',weave],
  ['Factory · robot',[]],
  ['Overhead cascade',[pair(0.17,1.85,-0.23),pair(0.32,1.81,-0.26)]],
  ['Froggy cascade',[[[-0.09,0.54,0.21],[0.20,0.57,0.22]]]],
  ['Behind the back',[[[-0.10,1.17,0.32],[0.37,1.27,0.27]]]],
  ['Behind the head',[[[-0.13,1.68,0.25],[0.36,1.66,0.23]]]],
  ['Back under shoulder',[[[0.05,1.26,0.39],[0.39,1.48,-0.27]]]],
  ['Backcrosses',[[[-0.14,1.12,0.36],[0.38,1.33,-0.24]]]],
  ['Under leg',[[[0.031,0.889,-0.246],[0.28,1.21,-0.46]]]],
  ['Over shoulder',[[[-0.31,1.75,0.18],[0.39,1.25,-0.35]]]],
  ['Under shoulder',[[[-0.35,1.15,0.25],[0.37,1.41,-0.35]]]],
  ['Under hand',[[[0.11,1.23,-0.36],[-0.08,1.54,-0.44]]]],
  ['Over hand',[[[0.14,1.54,-0.44],[-0.08,1.19,-0.36]]]]
])

function keys(rows,frames){
  for(const [i,id] of ['L','R'].entries()){
    rows.push(['hand',id,{at:frames[0][1][i]}])
    for(const [at,pair] of frames.slice(1))rows.push(['grip',id,{at:at/100,position:pair[i]}])
  }
}

// One hand cycles between the outer column and the centre. The other
// takes the rising centre ball across the top and drops it from rest.
function factory(rows,beat,reverse){
  const high=1.6,low=high-9.81*0.3**2/2
  const frames=[]
  for(let i=0;i<3;i++){
    const t=i*2*beat
    frames.push([t,[[0.08,low,-0.45],[-0.24,high,-0.37]]],
      [t+30,[[-0.24,low,-0.37],[0.08,high,-0.45]]],
      [t+beat,[[-0.16,low,-0.42],[0.08,high,-0.45]]],
      [t+beat+20,[[-0.31,low,-0.32],[0.08,high,-0.45]]],
      [t+2*beat-14,[[-0.36,low,-0.32],[0.08,high,-0.45]]])
  }
  keys(rows,reverse?frames.map(([t,row])=>[t,mirror(row)]):frames)
  const [left,right]=reverse?'RL':'LR'
  for(const [i,id] of [...'ABC'].entries()){
    const drop=i*2*beat,up=(drop+beat)%(6*beat),outer=(drop+4*beat)%(6*beat)
    const tosses=[[drop,right,left,30],[up,left,left,3*beat-14],[outer,left,right,beat+20]]
      .sort(([a],[b])=>a-b)
    rows.push(['ball',id,{hand:tosses[0][1],radius:0.045}])
    for(const [at,from,to,flight] of tosses)rows.push(['toss',id,{from,to,at:at/100,flight:flight/100}])
  }
}

export function handStudy(name,beat=42,reverse=false,approach){
  const pattern=gestures.get(name)
  if(!pattern)throw Error('Choose a hand sequence.')
  const poi=pattern===weave
  const scene={duration:6*beat/100,turn:'still',approach:poi?undefined:approach,projection:'orthographic',yaw:poi?138:164,
    pitch:8,trail:0.22,light:[3,5,-4],ambient:0.56}
  if(name==='Under leg')Object.assign(scene,{raised:1,yaw:153})
  if(name==='Froggy cascade')Object.assign(scene,{fold:1,yaw:22})
  else if(pattern[0]?.[0][2]>0)scene.yaw=32
  const rows=[['scene',null,scene]]
  if(!pattern.length)factory(rows,beat,reverse)
  else{
    const sequence=pattern===crossed?pattern:[...pattern,...pattern.map(mirror)]
    const frames=[]
    for(let i=0;i<6;i++){
      const base=sequence[i%sequence.length]
      // A three-beat identity returns on the opposite side. Give each
      // ball its own depth at launch and at the catch two beats later.
      const lanes=!poi&&!scene.raised&&base.every(p=>p[2]<0)
      const row=lanes?base.map(([x,y],j)=>[x,y,[-0.27,-0.37,-0.47][(i+(i%2===j?0:1))%3]]):base
      frames.push([i*beat,reverse?mirror(row):row])
      if(scene.raised){
        const follow=[[-0.33,0.902,-0.19],[0.36,1.12,-0.33]]
        frames.push([i*beat+10,Boolean(i%2)===reverse?follow:mirror(follow)])
        const dip=[[-0.27,1.34,-0.5],[0.41,1.05,-0.18]]
        frames.push([i*beat+beat/2,Boolean(i%2)===reverse?dip:mirror(dip)])
      }
      if(row.some(p=>p[2]>0)){
        const rear=row.every(p=>p[2]>0)
        const y=row[0][1]
        const sweep=scene.fold?[[-0.19,0.41,-0.035],[0.14,0.37,0.21]]
          :rear?[[-0.29,y+0.08,0.30],[0.25,y-0.15,0.34]]
          :[[-0.51,Math.max(1.46,y+0.12),0],[0.49,1.46,-0.04]]
        frames.push([i*beat+beat/2,Boolean(i%2)===reverse?sweep:mirror(sweep)])
      }
    }
    keys(rows,frames)
    const hands=reverse?'RL':'LR'
    if(poi){
      for(const [i,hand] of [...hands].entries())
        rows.push(['poi','AB'[i],{hand,length:0.25,plane:'side',turns:3,angle:i*180,radius:0.044}])
    }else{
      for(let i=0;i<3;i++)rows.push(['ball','ABC'[i],{hand:hands[i%2],radius:0.045}])
      for(let i=0;i<6;i++)rows.push(['toss','ABC'[i%3],{from:hands[i%2],to:hands[1-i%2],
        at:i*beat/100,flight:2*beat/100}])
    }
  }
  return {code:fromJSON(JSON.stringify(rows)),kinds:poi?['poi','poi']:Array(3).fill('ball'),motion:name+' · '+beat/100+' s per beat'+(reverse?' · mirrored':'')}
}
