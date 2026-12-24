import {scheduleEvents,siteswapBallCount,siteswapPeriod,handForBeat,siteswapHighest} from '../../pages/20260819100800_grip_algebra/siteswap.js'

export const ballCounts=[3,4,5,6,7]
export const timings=['any','async','sync','hybrid']
export const switches=['any','on','off']
export const isPatternText=word=>typeof word==='string'&&word.length<=40&&/^[0-9abcx()[\],!]+\*?$/.test(word)

function shuffled(items,random){
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}

export function generatedSchedule(word){
  if(!isPatternText(word)||
      !ballCounts.includes(siteswapBallCount(word))||siteswapPeriod(word)>10||siteswapHighest(word)>12){
    throw new RangeError('Invalid generated pattern')
  }
  // With at most seven labels, the permutation repeats after at most
  // twelve hand periods. An odd written period may need both hand phases.
  const {events,period,cycleLength:cycle}=scheduleEvents(word,true,siteswapPeriod(word)*24)
  const slots=new Map()
  const rows=events.filter(e=>e.beat>=0 && e.beat<cycle)
    .map(e=>{
      const key=e.beat*2+e.fromHand
      const slot=slots.get(key)??0
      slots.set(key,slot+1)
      return [e.beat,e.fromHand,slot,e.hold?'hold':'throw',e.ball,e.height,e.toHand]
    }).sort((a,b)=>a[0]-b[0])
  return {word,period,cycle,rows}
}

// A pair normally consumes two beats.
// A short pair (!) advances one. Draw the same slots for takeoff and landing.
function layout(shape){
  let beat=0
  const frames=Array.from(shape,kind=>{
    const hands=kind==='a'?[handForBeat(beat)]:[0,1]
    const groups=hands.map(hand=>({beat,hand,kind,tokens:[]}))
    beat+=kind==='s'?2:1
    return groups
  })
  return {frames,period:beat}
}

const packet=tokens=>tokens.length>1?'['+tokens.join('')+']':tokens[0]??'0'
export function holdPattern(count,flash=false){
  if(!ballCounts.includes(count))throw new RangeError('Unsupported ball count')
  const pair=h=>'('+packet(Array(Math.ceil(count/2)).fill(h))+','+packet(Array(Math.floor(count/2)).fill(h))+')'
  return (flash?pair('4')+'(0,0)':'')+pair('2')
}

function notation(frames){
  return frames.map(groups=>{
    const [left,right]=groups.map(g=>packet(g.tokens))
    return right?'('+left+','+right+')'+(groups[0].kind==='!'?'!':''):left
  }).join('')
}

// One digit per hand counts simultaneous catches on that side.
const laneWeight=hand=>hand?10:1
function rhythm({period,rows}){
  const beats=Array(period).fill(0)
  for(const [beat,,,kind,,height,hand] of rows){
    if(beat<period&&kind==='throw')beats[(beat+height)%period]+=period%2?1:laneWeight(hand)
  }
  return beats.join('/')
}

function search({frames,period},count,holds,double,rest,previous,random,carry=null){
  const slots=frames.flat().filter(g=>g!==rest)
  const pairs=frames.filter(frame=>frame.length===2)
  if(pairs.length&&pairs.every(frame=>frame.includes(rest)))return
  if(double)slots.push(double)
  // An extra retained ball may share the throwing hand, as in [25].
  if(carry)slots.unshift(carry)
  const capacity=new Map()
  for(const slot of slots)capacity.set(slot,(capacity.get(slot)??0)+1)
  const maximum=period%2?9:12
  const choices=slots.map((source,i)=>{
    const mustHold=carry&&i===0
    const canHold=holds&&(source!==double||mustHold)
    const edges=[]
    for(const [target] of capacity){
      const distance=(target.beat-source.beat+period)%period||period
      for(let h=distance;h<=maximum;h+=period){
        // Odd alternating periods reverse the hands on the next pass.
        const cross=period%2?Boolean(h%2):target.hand!==source.hand
        const held=h===2&&!cross
        if((held&&!canHold)||(mustHold&&!held))continue
        if(source.beat+h<2)continue
        const token=h.toString(36)+(cross!==Boolean(h%2)?'x':'')
        edges.push({target,h,held,token})
      }
    }
    return shuffled(edges,random)
  })

  // Adding a period preserves the landing slot and contributes one ball.
  const catches=Array(period).fill(0)
  function assign(i,total,held){
    const left=slots.length-i
    if(total<left||total>maximum*left)return
    if(!left){
      if(held!==holds||catches.join('/')===previous)return
      if(pairs.length&&!catches.some(n=>n>=10&&n%10))return
      if(pairs.length===1&&!slots.some(g=>g.kind==='a'&&g.tokens.some(t=>t!=='2')))return
      const word=notation(frames)
      const {rows}=generatedSchedule(word)
      const launches=rows.filter(r=>r[3]==='throw')
      if(new Set(launches.map(r=>r[4])).size!==count)return
      return word
    }
    const source=slots[i]
    for(const edge of choices[i]){
      const {target,h,token}=edge
      const open=capacity.get(target)
      if(!open||h>total)continue
      capacity.set(target,open-1)
      const lane=edge.held?0:period%2?1:laneWeight(target.hand)
      catches[target.beat]+=lane
      source.tokens.push(token)
      const result=assign(i+1,total-h,held||edge.held)
      if(result)return result
      catches[target.beat]-=lane
      source.tokens.pop()
      capacity.set(target,open)
    }
  }
  return assign(0,count*period,false)
}

export function generatePattern(count,previous='',random=Math.random,options={}){
  if(!ballCounts.includes(count))throw new RangeError('Unsupported ball count')
  const {timing='any',holds='any',multiplex='any'}=options
  if(!timings.includes(timing)||!switches.includes(holds)||!switches.includes(multiplex))throw new RangeError('Invalid pattern options')
  const mode=timing==='any'?timings[1+Math.floor(random()*3)]:timing
  const enabled=value=>value==='any'?random()<.5:value==='on'
  const hold=enabled(holds),multi=enabled(multiplex)
  const last=previous?rhythm(generatedSchedule(previous)):''
  const shapes={async:hold?['aaaa','aaaaa']:['aaaa'],sync:['ss'],hybrid:['aas','asa','saa','!aaa','a!aa','aa!a','aaa!']}
  for(const shape of shuffled(shapes[mode],random)){
    const clock=layout(shape)
    const groups=clock.frames.flat()
    const rests=shuffled(groups,random)
    rests.splice(random()<.5?0:1,0,null)
    for(const rest of rests){
      const active=groups.filter(g=>g!==rest)
      for(const double of multi?shuffled(active,random):[null]){
        if(multi&&hold&&random()<.5){
          const carry=active[Math.floor(random()*active.length)]
          const combined=search(clock,count,hold,double,rest,last,random,carry)
          if(combined)return combined
        }
        const word=search(clock,count,hold,double,rest,last,random)
        if(word)return word
      }
    }
  }
  throw new Error('No playable pattern')
}
