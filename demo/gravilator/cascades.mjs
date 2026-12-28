import {scheduleEvents} from '../../pages/20260819100800_grip_algebra/siteswap.js'
import {sprungCascades} from './sprung.mjs'
import {fromJSON} from './language.mjs'

const ids='ABCDE',hands='LR'
export const cascades=[]
function pattern(...args){
  cascades.push(makeScore(...args))
}

function makeScore(kind,n,title,word,mix,byHeight,catchOffset=0,radius=0.14){
  const ring=kind==='ring',wall=title.startsWith('wallplane')
  const sync=word.startsWith('('),half=title.endsWith('halfshower')||word==='53'
  const {events,cycleLength}=scheduleEvents(word,true,100)
  const loop=events.filter(e=>e.beat>=0&&e.beat<cycleLength)
  const beat=word==='534'||word==='53'||n===5?26:n===4?30:36
  const lead=Math.floor(beat/2),period=cycleLength*beat
  const limited=kind==='poi'&&['3','5','(4x,4x)','53'].includes(word)&&!title.endsWith('halfshower')
  const rows=[['scene',null,{duration:period/100,projection:'orthographic',yaw:wall?0:-26,
    pitch:wall?0:8,trail:0.22}]]
  for(const [i,id] of [...hands].entries()){
    const side=i?1:-1
    const direction=half?(n===4?1:-1):-side
    const first=loop.find(e=>e.fromHand===i)
    const lift=half&&n!==4?(i?-21:21):0
    const lower=limited&&!half?18:0
    const phase=90+lift+lower-180*(first.beat+lead/beat)
    rows.push(['hand',id,{at:[0.43*side,1.22,0],plane:'front',circle:radius,
      turns:direction*cycleLength/2,angle:direction*phase}])
  }
  for(let i=0;i<n;i++){
    const hand=hands[loop.find(e=>e.ball===i).fromHand]
    const sign=(mix?.[i]??(title.startsWith('backward')?'B':'F'))==='B'?-1:1
    const turns=typeof mix?.[i]==='number'?mix[i]:ring?1:half&&!byHeight?-0.5:sign/2
    const body=ring?{radius:0.14,thickness:0.016}:kind==='poi'?{length:0.36,radius:0.042}:{radius:0.105}
    if(limited&&Math.abs(turns)===0.5)body.max_drive=150
    rows.push([kind,ids[i],{hand,...body,plane:wall?'front':'side',
      style:Math.abs(turns)===0.5?'no_beat':'spin',...byHeight?{}:{turns}}])
  }
  for(const e of loop){
    const from=hands[e.fromHand],to=hands[e.toHand]
    // Unequal dwell separates the upper and lower paths of odd halfshowers.
    const skew=half&&n!==4?(e.fromHand?-1:1)*Math.round(beat*0.23):0
    const toss={from,to,at:(e.beat*beat+lead)/100,flight:((e.height-1)*beat+skew+catchOffset)/100}
    if(wall) toss.depth=Math.round((e.ball-(n-1)/2)*(ring?35:110))/1000
    else if(sync) toss.depth=e.fromHand?0.24:-0.24
    if(byHeight){
      toss.turns=byHeight[e.height]
      toss.launch=toss.turns>0?45:135
    }else if(ring) toss.launch=180
    else if(typeof mix?.[e.ball]==='number'){
      toss.launch=Math.sign(mix[e.ball])*45
      if(Number.isInteger(mix[e.ball]))toss.extra=1
    }else if(half) toss.launch=-25
    rows.push(['toss',ids[e.ball],toss])
  }
  const prop={ring:'Ring',club:'Club',poi:'Poi'}[kind]
  const note=word==='53'&&byHeight?'3 up · 5 down · Reverse in hand. For continuous spin choose 53 by poi.':byHeight?[...word].map(h=>h+(byHeight[h]>0?' up':' down')).join(' · '):
    word==='(4,4)'?'Both hands throw together and catch their own poi.':sync?'Both hands cross together.':word==='4'?'Alternating returns to the same hand.':
    word==='534'?'Five and three cross. Four returns to the throwing hand.':
    half?'One hand sends each throw over the lower return.':
    mix?'Read A, B and C in order. F goes forward and B backward.':
    wall?'The spin stays parallel to the front wall.':'Direction follows the weighted end at release.'
  return {name:prop+' '+n+' · '+title,code:fromJSON(JSON.stringify(rows)),
    note:word+' · '+note,group:prop+(ring?' · wallplane':' · no-beats'),mixed:kind==='poi'}
}

for(const kind of ['poi','club']){
  for(const n of [3,4,5]) for(const dir of ['forward','backward']){
    pattern(kind,n,dir+' cascade',n===4?'(4x,4x)':String(n))
    if(n===4) pattern(kind,n,dir+' fountain','4')
  }
  for(const mix of ['FBB','BFB','BBF','FFB','FBF','BFF']) pattern(kind,3,'mixed '+mix,'3',mix)
  pattern(kind,3,'wallplane cascade','3')
  pattern(kind,3,'wallplane halfshower','3')
  pattern(kind,4,'wallplane 534','534')
}
for(const n of [3,4,5]){
  pattern('ring',n,'wallplane cascade',n===4?'(4x,4x)':String(n))
  if(n===4) pattern('ring',4,'wallplane fountain','4')
  pattern('ring',n,'wallplane halfshower',n===4?'53':String(n))
}

for(const four of [0.5,-0.5])
  pattern('poi',4,'wallplane 534 · 3 up 5 down · 4 '+(four>0?'up':'down'),'534',null,{3:0.5,4:four,5:-0.5})
pattern('poi',4,'wallplane 53 · 3 up 5 down','53',null,{3:0.5,5:-0.5})
pattern('poi',4,'wallplane cascade','(4x,4x)')
pattern('poi',5,'wallplane cascade','5')
pattern('poi',4,'wallplane async fountain','4')
pattern('poi',4,'wallplane sync fountain','(4,4)')
for(const dir of ['forward','backward'])pattern('poi',4,dir+' sync fountain','(4,4)')

cascades.push(...sprungCascades)

export const poiRoutes=new Map([
  ['534h','534 · by height'],['53h','53 · by height'],
  ['3','3 · cascade'],['(4x,4x)','(4x,4x) · cross'],['5','5 · cascade'],
  ['534','534 · by poi'],['53','53 · by poi'],
  ['4','4 · async fountain'],['(4,4)','(4,4) · sync fountain'],
  ['side4','4 · side async'],['side(4,4)','(4,4) · side sync']
])
export const turns=[0.5,-0.5,1,-1,1.5,-1.5,2,-2]

export function poiChoices(route,spins){
  if(!poiRoutes.has(route))throw Error('Choose a poi route.')
  const side=route.startsWith('side'),height=route.endsWith('h')
  const word=route.replace('side','').replace('h','')
  const n=word==='3'?3:word==='5'?5:4
  const labels=height?[...word]:[...ids.slice(0,n)]
  if(spins!==undefined&&(!Array.isArray(spins)||spins.length!==labels.length))
    throw Error('Choose a spin for each position.')
  const slots=labels.map((_,i)=>{
    const value=spins===undefined?'half':spins[i]
    if(value==='half')return turns.slice(0,2)
    if(!height&&value==='any')return turns
    const fixed=turns.find(t=>String(t)===value)
    if(!fixed||height&&Math.abs(fixed)!==0.5)throw Error('Choose a listed spin.')
    return [fixed]
  })
  const variations=slots.reduce((count,slot)=>count*slot.length,1)
  return {side,height,word,n,labels,slots,variations}
}

export function poiDraw(route,spins,seed,roll){
  const {side,height,word,n,labels,slots,variations}=poiChoices(route,spins)
  const values=assignment(slots,variations,seed,roll)
  const byHeight=height?Object.fromEntries(labels.map((label,i)=>[label,values[i]])):null
  const {code}=makeScore('poi',n,side?'side':'wallplane',word,height?null:values,byHeight)
  const motion=labels.map((key,i)=>key+' '+(height?(values[i]>0?'up':'down'):values[i])).join(' · ')
  return {code,kinds:Array(n).fill('poi'),words:[word],spins:values,motion:(side?'Side':'Wallplane')+' · '+motion,variations}
}

// Mixed radix indexing visits every assignment once before cycling.
export function assignment(slots,variations,seed,roll){
  let index=seed===''?roll(variations):(Number(seed)-1)%variations
  return slots.map(slot=>{
    const value=slot[index%slot.length]
    index=Math.floor(index/slot.length)
    return value
  })
}

export function cascadeDraw(route,timing,roll){
  if(!['3','53','53h'].includes(route))throw Error('Choose a cascade or halfshower.')
  if(!timing)timing=['early','normal','late'][roll(3)]
  const shift=route==='3'?3:2
  const offset=new Map([['early',-shift],['normal',0],['late',shift]]).get(timing)
  if(offset===undefined)throw Error('Choose a catch time.')
  const half=route!=='3',n=half?4:3,word=half?'53':'3'
  const heights=route==='53h'?{3:0.5,5:-0.5}:null
  const spins=heights?null:Array.from({length:n},()=>roll(2)?0.5:-0.5)
  const {code}=makeScore('poi',n,half?'wallplane':'side',word,spins,heights,offset,(12+roll(6))/100)
  const motion=heights?'3 up · 5 down · reverse in hand':spins.join(', ')+' · continuous'
  return {code,kinds:Array(n).fill('poi'),words:[word],motion:timing+' catch · '+motion}
}
