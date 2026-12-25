import {scheduleEvents} from '../../pages/20260819100800_grip_algebra/siteswap.js'
import {fromJSON} from './language.mjs'

// A pair every two beats. The short crossing returns for the next pair.
// The other n-1 labels each return after n-1 pairs, on the opposite side.
const hands='LR',ids='ABCDEFGHIJ'
const bodies={
  Ball:{radius:0.042},
  Ring:{radius:0.14,thickness:0.016},
  Club:{radius:0.105},
  Poi:{radius:0.042,length:0.36}
}

function sprung(kind,n,beat){
  const high=2*(n-1),word='('+high.toString(36)+'x,2x)*'
  const {events,cycleLength}=scheduleEvents(word,true,4*(n-1))
  const loop=events.filter(e=>e.beat>=0&&e.beat<cycleLength)
  const shuttle=loop.find(e=>e.height===2).ball
  const rows=[['scene',null,{duration:cycleLength*beat/100,projection:'orthographic',yaw:0,pitch:0,trail:0.13}]]
  // One revolution per two pairs puts the low pass below both high endpoints.
  for(const [i,id] of [...hands].entries()){
    const side=2*i-1
    rows.push(['hand',id,{at:[0.43*side,1.22,0],plane:'front',circle:0.1,
      turns:side*cycleLength/4,angle:i?0:180}])
  }
  for(let i=0;i<n;i++){
    const hand=hands[loop.find(e=>e.ball===i).fromHand]
    const body={hand,...bodies[kind],color:i===shuttle?'ffb84c':i%2?'77cfff':'54f1d2'}
    if(kind!=='Ball'){
      body.plane='front'
      body.turns=i===shuttle?-0.5:kind==='Ring'?1:0.5
      body.style=kind==='Ring'?'spin':'no_beat'
    }
    rows.push([kind.toLowerCase(),ids[i],body])
  }
  for(const e of loop){
    // Put the frequent transfer near the middle of the depth range.
    const lane=(e.ball-shuttle+n+n/2)%n
    const toss={from:hands[e.fromHand],to:hands[e.toHand],at:(e.beat+0.5)*beat/100,
      flight:(e.height-1)*beat/100,depth:(lane-(n-1)/2)*(kind==='Ring'?35:110)/1000}
    if(kind!=='Ball')toss.launch=e.height===2?90:kind==='Ring'?180:45
    rows.push(['toss',ids[e.ball],toss])
  }
  return {name:kind+' '+n+' · sprung cascade',group:'Sprung cascades',mixed:kind==='Poi',
    note:word+' · '+ids[shuttle]+' crosses low every time. The other '+(n-1)+' alternate high throws.',
    code:fromJSON(JSON.stringify(rows))}
}

export const sprungCascades=Object.keys(bodies).flatMap(kind=>
  [[4,20],[6,16],[8,14],[10,12]].map(([n,beat])=>sprung(kind,n,beat)))
