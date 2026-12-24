import {scheduleEvents} from '../../../pages/20260819100800_grip_algebra/siteswap.js'

export const throwable=kind=>kind!=='poi'&&kind!=='diabolo'
const digit=h=>h.toString(36)
const hand=i=>'LR'[i%2]

// Permute the destinations n..n+length-1 inside one phrase. Its entry
// and exit have the same occupied slots, so two phrases can concatenate.
function phrase(n,length,heat,roll,change){
  const heights=Array(length).fill(n)
  const span=Math.min(length-1,Math.max(1,n-1),22-n)
  if(!span)return heights
  const steps=Math.round(length*heat)
  for(let k=0;k<steps;k++){
    const d=1+roll(Math.max(1,Math.ceil(span*heat)))
    const i=roll(length-d),j=i+d
    const a=heights[j]+d,b=heights[i]-d
    if(a<=22&&b>=(n===1?0:1)) [heights[i],heights[j]]=[a,b]
  }
  if(change&&heights.every(h=>h===n)){
    const i=roll(length-1)
    heights[i]++
    heights[i+1]--
  }
  return heights
}

// A labelled ball returns after the heights along its orbit sum to
// a whole number of phrases. Include both hand phases in the LCM.
function returnBeats(heights){
  const seen=new Set(),gcd=(a,b)=>b?gcd(b,a%b):a
  let beats=2
  for(let i=0;i<heights.length;i++){
    if(seen.has(i)) continue
    let j=i,sum=0
    do{
      seen.add(j)
      sum+=heights[j]
      j=(j+heights[j])%heights.length
    }while(j!==i)
    if(sum) beats=beats*sum/gcd(beats,sum)
  }
  return beats
}

// For long labelled returns use packets. Every prop crosses each
// phrase boundary exactly once, with optional intermediate throws.
function packets(n,lengths,heat,roll){
  const events=[],words=[]
  let start=0
  for(const length of lengths){
    const slots=Array.from({length},()=>[])
    function toss(ball,i,height){
      slots[i].push(height)
      events.push({ball,beat:start+i,height})
    }
    // Write long throws first and intermediate throws in landing order.
    // The packet then returns in the same FIFO order, even at a phrase change.
    const cuts=Array.from({length:Math.min(n,5)},()=>
      length>1&&roll(100)<heat*100?1+roll(length-1):0).filter(Boolean).sort((a,b)=>a-b)
    for(let ball=0;ball<n;ball++){
      const cut=cuts[ball-n+cuts.length]
      if(cut){
        toss(ball,0,cut)
        toss(ball,cut,length-cut)
      }else toss(ball,0,length)
    }
    words.push(slots.map(row=>row.length>1?'['+row.map(digit).join('')+']':digit(row[0]??0)).join(''))
    start+=length
  }
  if(start%2)events.push(...events.map(e=>({...e,beat:e.beat+start})))
  return {events,words,cycle:start%2?2*start:start,packet:true}
}

function rhythm(n,length,sequence,heat,roll){
  // Unequal phrase lengths keep the packet alternative distinct too.
  let cut=sequence?1+roll(length-2):0
  if(cut*2===length) cut--
  const lengths=cut?[cut,length-cut]:[length]
  const parts=lengths.map((len,i)=>phrase(n,len,heat,roll,i===1||(!cut&&heat>0)))
  if(sequence){
    // Compare cyclic words on a common span. The second phrase always
    // has a changed landing, so a uniform first phrase distinguishes it.
    const [a,b]=parts.map(row=>row.map(digit).join(''))
    if(a.repeat(2*b.length).includes(b.repeat(a.length)))parts[0].fill(n)
  }
  const heights=parts.flat()
  const cycle=returnBeats(heights)
  // Bound editable Ruby and Elixir size, including a hand path per prop.
  if(cycle>120)return packets(n,lengths,heat,roll)
  const words=parts.map(row=>row.map(digit).join(''))
  const {events}=scheduleEvents(words.join(''),false,cycle-1)
  return {words,events:events.filter(e=>e.beat>=0),cycle}
}

export function patternPlan(n,{pattern,beats,temperature,hold,manipulate},roll,pulse){
  const heat=temperature/100
  const length=beats||4+(pulse||roll(9))%9
  if(pattern==='free'){
    const beat=48+(pulse%9)
    return {period:length*beat,beat,length,heat,hold}
  }
  if(!n)throw Error('Choose at least one throwable prop for a siteswap.')
  const {events,words,cycle,packet}=rhythm(n,length,pattern==='sequence',heat,roll)
  const height=Math.max(...events.map(e=>e.height))
  const beat=2*Math.min(22,Math.max(4,Math.round((62+pulse)/height)))
  const period=cycle*beat
  const motion=manipulate?(n===1&&hold==='avoid'?'Flight turn':'Hand movements'):''
  // Straight alternating arrivals can share a pair of hand paths.
  // Simultaneous catches and early collection need independent grips.
  const shared=manipulate&&!packet&&hold!=='include'&&!(n===1&&hold==='avoid')
  const routes=Array.from({length:n},()=>[])
  for(const e of events){
    const at=e.beat*beat
    const instant=hold==='avoid'&&(n===1||packet&&e.ball===0)
    const air=e.height*beat-(instant?0:beat/2)
    // Keep the booked hand and next release. Collect crossing flights
    // before each phrase repeats, leaving a half-beat for full retention.
    const end=(Math.floor(e.beat/length)+1)*length*beat
    const duration=hold==='include'?Math.min(air,end-at-beat/2):air
    const path=manipulate&&!instant&&!shared?'B'+e.ball:''
    routes[e.ball].push({from:path+hand(e.fromHand??e.beat),to:path+hand(e.toHand??e.beat+e.height),
      at:at/100,flight:duration/100})
  }
  return {period,beat,length,heat,hold,words,routes,motion,shared}
}
