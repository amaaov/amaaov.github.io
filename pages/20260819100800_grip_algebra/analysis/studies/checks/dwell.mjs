import assert from 'node:assert/strict'
import { scheduleEvents } from '../../../siteswap.js'
import { throwFlight } from '../../../schedule.js'

// Rotate whole beats. Packets and sub-beat observations stay intact.
export function cycleKey(rows){
  const keys=rows.map(row=>JSON.stringify(row))
  const n=keys.findIndex((_,i)=>i>0 && keys.length%i===0 && keys.every((k,j)=>k===keys[j%i]))
  const unit=n<0?keys:keys.slice(0,n)
  return unit.map((_,i)=>unit.slice(i).concat(unit.slice(0,i)).join('|')).sort()[0]
}

function routes(beats){
  const row=beats.map(events=>[0,1].map(hand=>events.filter(e=>e.fromHand===hand)
    .map(e=>[e.height,e.toHand!==hand]).sort()))
  return [cycleKey(row),cycleKey(row.map(([a,b])=>[b,a]))].sort()[0]
}

// Independent check by marking each free interval on a four-tick clock.
// Every boundary for the three timing rules in this study is on this grid.
function trace(beats,n,flight){
  const length=4*beats.length
  const bits=Array.from({length:n},()=>Array(length).fill(1))
  const held=Array(length).fill(n)
  for(const [i,events] of beats.entries()){
    for(const e of events){
      const ticks=4*flight(e)
      assert.ok(Number.isInteger(ticks)&&ticks>=0)
      for(let j=0;j<ticks;j++){
        const t=(4*i+j)%length
        assert.equal(bits[e.ball][t],1,'overlapping flights')
        bits[e.ball][t]=0
        held[t]--
      }
    }
  }
  return {bits,held}
}

export function profile(word){
  const {period,cycleLength,ballCount:n}=scheduleEvents(word,true,0)
  const {events}=scheduleEvents(word,true,cycleLength-1)
  const beats=Array.from({length:cycleLength},()=>[])
  for(const e of events) if(e.beat>=0) beats[e.beat].push(e)
  // Replay the labelled return independently of the occupancy calculation.
  for(let id=0;id<n;id++){
    const path=beats.flat().filter(e=>e.ball===id)
    assert.equal(path.reduce((s,e)=>s+e.height,0),cycleLength,word)
    for(const [i,e] of path.entries()){
      const next=path[(i+1)%path.length]
      assert.equal((e.beat+e.height)%cycleLength,next.beat,word)
      assert.equal(e.toHand,next.fromHand,word)
    }
  }
  const holds=beats.map(es=>es.filter(e=>e.hold).length)
  const launches=beats.map((es,i)=>es.length-holds[i])
  const carried=holds.map((h,i)=>h+holds.at(i-1))
  const cells=[],clipped=[],live=[],long=[]
  for(let i=0;i<cycleLength;i++){
    const next=(i+1)%cycleLength
    const late=carried[next]+launches[next]
    const ones=beats[i].filter(e=>e.height===1).length
    cells.push([carried[i],late])
    clipped.push([carried[i],late-ones,late,late])
    live.push([0,beats[next].length])
    const second=(i+2)%cycleLength
    long.push([late,carried[second]+launches[next]+launches[second]])
  }
  const half=trace(beats,n,e=>e.hold?0:e.height-.5)
  const double=rows=>rows.flatMap(row=>row.flatMap(x=>[x,x]))
  assert.deepEqual(double(cells),half.held,word)
  assert.deepEqual(double(live),trace(beats,n,e=>e.height-.5).held,word)
  assert.deepEqual(clipped.flat(),trace(beats,n,e=>throwFlight(e.height,.375,e.hold)).held,word)
  const feasible=beats.every(es=>es.every(e=>e.height>=2))
  if(feasible){
    // d=1 aligns catches with releases. d=1.5 tests the second window.
    assert.deepEqual(double(long),trace(beats,n,e=>e.hold?0:e.height-1.5).held,word)
    assert.deepEqual(long.flatMap(([a])=>[a,a,a,a]),trace(beats,n,e=>e.hold?0:e.height-1).held,word)
  }
  const sign=q=>q===0?'a':q===n?'k':'ak'
  const key=rows=>n+':'+cycleKey(rows)
  return {word,n,period,cycleLength,cells:cells.slice(0,period),holds,bits:half.bits,
    route:n+':'+routes(beats),count:key(cells),live:key(live),clipped:key(clipped),
    longCount:feasible?key(long):null,longSign:feasible?key(long.map(row=>row.map(sign))):null,
    sign:key(cells.map(row=>row.map(sign))),flags:cycleKey(cells.map(row=>row.map(sign)))}
}

export function census(rows){
  const distinct=k=>new Set(rows.map(r=>r[k])).size
  return {occurrences:rows.length,spellings:distinct('word'),routes:distinct('route'),
    counts:distinct('count'),signsByInventory:distinct('sign'),signs:distinct('flags'),
    clippedCounts:distinct('clipped'),twosThrownCounts:distinct('live')}
}

// For the four comparison scores, all live heights exceed two beats.
// Each late minus early difference gives the next live catch count.
export function dwellTicks(cells,dwell){
  return cells.flatMap(([early,late],i)=>{
    const [a,b]=cells[(i+1)%cells.length]
    return Array.from({length:20},(_,j)=>j+dwell<20?early:j+dwell<40?late:late+b-a)
  })
}

// A three-beat block in twentieths, with independent advances by height.
export function pairTicks(packet,four,three){
  return Array.from({length:60},(_,t)=>{
    const fromThree=packet?t>=60-three:t>=40-three&&t<40
    return Number(t>=20-four)+Number(t>=80-four)+Number(fromThree)
  })
}
