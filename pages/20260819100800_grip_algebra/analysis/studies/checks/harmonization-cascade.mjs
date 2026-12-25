import assert from 'node:assert/strict'
import {scheduleEvents} from '../../../siteswap.js'
import {holdingFlagsAtTime} from '../../../schedule.js'
import {radius} from './harmonization.mjs'

const ticks = 4

// The schedule assigns hands to releases. Translate both ends of each
// booking with its label. Require the next booking to respect the hand gap.
function handMargin(events, period, dwell, gap) {
  const limits = [0,1].map(hand => {
    const bookings = events.filter(e => e.fromHand===hand)
    return Math.min(...bookings.map(({ball,beat},i) => {
      const previous = bookings.at(i-1)
      assert.notEqual(ball,previous.ball)
      return (beat-previous.beat+period)%period-dwell-gap
    }))/2
  })
  return Math.min(...limits)
}

export function cascades() {
  const results=[]
  for (const n of [3,5,7,9]) {
    const word = String(n)
    const {cycleLength:T} = scheduleEvents(word,true,0)
    const run = scheduleEvents(word,true,T)
    const events = run.events.filter(e => e.beat>=0 && e.beat<T)
    assert.equal(events.length,T)
    const values=[]
    for (let j=4; j<=8; j++) {
      const D = j/ticks
      const samples = Array.from({length:T*ticks},(_,i) =>
        holdingFlagsAtTime(run,(i+0.5)/ticks,D/2))
      const rows = Array.from({length:n},(_,i) => samples.map(s => Number(s[i])).join(''))
      const margin = radius(rows)
      assert.notEqual(margin,null)
      const mixed = margin/ticks
      assert.equal(mixed,Math.min(D-1,n-D-1)/2)
      const joint = gap => {
        const r = Math.min(mixed,handMargin(events,T,D,gap))
        assert.equal(r,Math.min(D-1,2-gap-D)/2)
        return r<0 ? null : r
      }
      values.push({D,mixed,onePerHand:joint(0),halfBeatReset:joint(0.5)})
    }
    results.push({n,values})
  }
  return results
}
