import {scheduleEvents} from '../../pages/20260819100800_grip_algebra/siteswap.js'
import {fromJSON} from './language.mjs'

const props={
  Poi:{length:0.28,radius:0.042},
  Club:{radius:0.094},
  Ball:{radius:0.068},
  Ring:{radius:0.095,thickness:0.015}
}
const names='ABC',hands='LR'
export const bodyTurns=[]

// [distance to the hand orbit, absolute launch angle]. In 33333355500
// the last low flight crosses the first high one. Use separate lanes.
const linkedGrips={
  frontflip:{Poi:[0.35,115],Club:[0.42,75],Ring:[0.35,115],Ball:[0.35,0]},
  backflip:{Poi:[0.42,45],Club:[0.45,45],Ring:[0.35,115],Ball:[0.35,0]}
}

function makeTurn(prop,turn,steps,spins,flash,approach){
  const half=steps===2&&turn==='pirouette'
  const stages=!flash&&steps===4
  const linked=!flash&&turn!=='pirouette'
  const beats=linked?22:flash?10:stages?36:18
  const beat=flash||linked?34:stages?44:46,period=beats*beat
  const span=flash||linked?2:stages?3:half?7:14
  const begin=linked?8.5:flash?2.5:stages?6:2
  const x=stages?0.37:0.34
  let z=flash?0.41:0.44
  // Club levers need a later launch phase to clear the head in a
  // forward flip and to separate the two crossing lines in a half turn.
  let angle=stages?65:flash||linked?75:half?45:115
  if(!flash&&steps===1&&['Club','Poi'].includes(prop))angle=130
  if(prop==='Club'&&(turn==='frontflip'||half&&!flash))angle=115
  if(linked)[z,angle]=linkedGrips[turn][prop]
  const word=linked?'33333355500':flash?'55500':'3'
  const {events,cycleLength}=scheduleEvents(word,true,100)
  const loop=events.filter(e=>e.beat>=0&&e.beat<cycleLength)
  const rows=[['scene',null,{duration:period/100,turn,steps,approach,begin:begin*beat/100,span:span*beat/100,
    projection:'orthographic',ambient:0.64,light:[3,5,-4],yaw:turn==='pirouette'?146:115,pitch:9,trail:0.15}]]
  for(const [i,id] of [...hands].entries()){
    const side=2*i-1
    rows.push(['hand',id,{at:[x*side,1.32,-z],circle:stages?0.09:flash&&half?0.15:0.12,
      plane:'front',turns:-side*beats/2,angle:i*180}])
  }
  for(const [i,id] of [...names].entries()){
    const turns=spins[i],hand=hands[loop.find(e=>e.ball===i).fromHand]
    const spin=prop==='Ball'?{turns,plane:'front'}:{turns,plane:'side',style:Math.abs(turns)===0.5?'no_beat':'spin'}
    rows.push([prop.toLowerCase(),id,{hand,...props[prop],...spin}])
  }
  for(let offset=0;offset<beats;offset+=cycleLength)for(const e of loop){
    const j=offset+e.beat,turns=spins[e.ball]
    const wall=stages&&Math.floor(j/9)%2===1&&j%9<6
    // Give the crossing flights different heights at the two walls.
    // The three bridge throws adjust dwell before the next stage.
    const bridge=stages&&j%9>=6
    const skew=wall?(e.fromHand?14:-14):bridge?[-4,7,7][j%3]:0
    const toss={from:hands[e.fromHand],to:hands[e.toHand],at:(j+0.5)*beat/100,
      flight:((e.height-1)*beat+skew)/100}
    if(stages)toss.depth=bridge?[-0.01,-0.02,-0.01][j%3]:(e.ball-1)*0.08
    if(linked){
      const gap=prop==='Ball'?0.09:0.105
      toss.depth=(e.height===5)===(turn==='backflip')?gap:-gap
    }
    else if(prop==='Ball')toss.depth=0
    if(prop!=='Ball'){
      toss.launch=angle*Math.sign(turns)
      if(Number.isInteger(turns))toss.extra=1
    }
    rows.push(['toss',names[e.ball],toss])
  }
  const route=flash?'flash':'cascade'
  const title=stages?'pirouette · backward to forward':route+' · '+turn+(half?' · 2 × 180°':'')
  const note=linked?'33333355500 · Six cascade throws, then three high throws. Flip with both hands empty and resume on the other side.':stages?'Backward cascade → wallplane halfshower → forward cascade → opposite halfshower. The spin stays fixed in the room.':
    (flash?'55500 · Turn while all three are free. ':'3 · Continue crossing through the turn. ')+
    'Flight turns A, B, C · '+spins.join(', ')
  return {name:prop+' 3 · '+title,group:prop+' · body turns',note,code:fromJSON(JSON.stringify(rows))}
}

function score(prop,turn,steps,spins,flash=false){
  const make=(values,approach)=>makeTurn(prop,turn,steps,values,flash,approach)
  bodyTurns.push({...make(spins),make,prop})
}
score('Poi','pirouette',4,[-0.5,-0.5,-0.5])
for(const prop of Object.keys(props)){
  const half=prop==='Poi'||prop==='Club'
  score(prop,'pirouette',2,prop==='Poi'?[0.5,-0.5,0.5]:[1,-1,1])
  score(prop,'pirouette',1,half?[0.5,1,1.5]:[1,1,1])
  score(prop,'pirouette',2,half?[-0.5,-0.5,-0.5]:[1,1,1],true)
  score(prop,'pirouette',1,[1,-1,2],true)
  score(prop,'frontflip',2,half?[0.5,0.5,0.5]:[1,1,1])
  score(prop,'backflip',2,half?[-0.5,-0.5,-0.5]:[-1,-1,-1])
  score(prop,'frontflip',2,half?[1.5,1.5,1.5]:[1,2,1],true)
  score(prop,'backflip',2,half?[-1.5,-1.5,-1.5]:[-1,-2,-1],true)
}
