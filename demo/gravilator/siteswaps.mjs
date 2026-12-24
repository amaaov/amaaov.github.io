import {scheduleEvents,siteswapPeriod} from '../../pages/20260819100800_grip_algebra/siteswap.js'
import {fromJSON} from './language.mjs'

// A half-beat dwell on a centisecond grid. Shorten the beat for high
// patterns so their longest flight stays near one second.
export function siteswapScore(word,holdTwos=true){
  // Up to seven labels take at most 12 repetitions to return after
  // both hand phases. The same bound is used by the game generator.
  const {ballCount,cycleLength,highest,events}=scheduleEvents(word,holdTwos,24*siteswapPeriod(word))
  const loop=events.filter(e=>e.beat>=0 && e.beat<cycleLength).sort((a,b)=>a.beat-b.beat)
  const beat=Math.min(40,2*Math.round(50/(highest-0.5)))
  const rows=[['scene',null,{duration:cycleLength*beat/100,yaw:25,pitch:12}]]
  const hands=['L','R'], names='ABCDEFG'
  for(const [i,hand] of hands.entries()){
    const side=i?1:-1
    const options={at:[side*0.39,1,0]}
    // Use fixed hands for packet launches, vertical Box columns and permanent holds.
    if(!word.includes('[') && word!=='(4,2x)*' && loop.some(e=>e.fromHand===i&&!e.hold))
      options.release=[side*0.18,1,0]
    rows.push(['hand',hand,options])
  }
  for(let id=0;id<ballCount;id++){
    const hand=hands[loop.find(e=>e.ball===id).fromHand]
    // Give each labelled ball a depth lane, including simultaneous crossings.
    const z=(2*id-ballCount+1)*5/100
    rows.push(['ball',names[id],{hand,radius:0.04,offset:[0,0,z]}])
  }
  for(const e of loop){
    if(e.hold) continue
    rows.push(['toss',names[e.ball],{from:hands[e.fromHand],to:hands[e.toHand],
      at:e.beat*beat/100,flight:(e.height-0.5)*beat/100}])
  }
  return fromJSON(JSON.stringify(rows))
}
