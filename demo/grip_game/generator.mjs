import {completeSiteswapMask} from '../../pages/20260819100800_grip_algebra/siteswap_generator.js'
import {scheduleEvents,siteswapBallCount,siteswapIsValid} from '../../pages/20260819100800_grip_algebra/siteswap.js'

export const ballCounts=[3,4,5,6,7]

function playable(word){
  // Exclude repeated shorter words and a hand permanently parked on twos.
  return word.length===5 ? word.includes('2') :
    word.slice(0,2)!==word.slice(2) && !/2.2/.test(word)
}

export function generatePattern(count,previous='',random=Math.random){
  if(!ballCounts.includes(count))throw new RangeError('Unsupported ball count')
  // A five-beat rhythm with a hold cannot repeat a four-beat rhythm.
  const mask=previous.length===4?'2????':'????'
  const {patterns}=completeSiteswapMask({mask,objectCount:count,maximumThrow:9,limit:500,random})
  const choices=patterns.filter(playable)
  const word=choices[Math.floor(random()*choices.length)]
  const starts=Array.from(word,(_,i)=>i).filter(i=>Number(word[i])>=3)
  const offset=starts[Math.floor(random()*starts.length)]
  return word.slice(offset)+word.slice(0,offset)
}

export function generatedSchedule(word){
  if(!/^[0-9]{4,5}$/.test(word)||!playable(word)||!siteswapIsValid(word)||!ballCounts.includes(siteswapBallCount(word))){
    throw new RangeError('Invalid generated pattern')
  }
  // The hand phase repeats within ten beats. Permuting seven labels
  // takes at most twelve such periods to return to the initial labelling.
  const {events,period,cycleLength:cycle}=scheduleEvents(word,true,120)
  const rows=events.filter(e=>e.beat>=0 && e.beat<cycle)
    .map(e=>[e.beat,e.fromHand,0,e.hold?'hold':'throw',e.ball,e.height,e.toHand])
    .sort((a,b)=>a[0]-b[0])
  return {word,period,cycle,rows}
}
