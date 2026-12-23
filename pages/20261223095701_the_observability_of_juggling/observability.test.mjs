import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {occupancyState} from '../20260819100800_grip_algebra/holding.js'
import {grip} from '../../demo/holding_numerology/src/engine.mjs'
import {observe,compare} from './observation.js'

const data = JSON.parse(readFileSync(new URL('./results.json',import.meta.url)))

test('half-beat readings agree with the radio exercise and the holding classifier', () => {
  for (const [word,masks] of [
    ['55500',[2,3,1,1,0,0,0,4,4,6]], ['50505',[0,2,2,2,0,1,1,5,4,4]]
  ]) {
    for(let i=0;i<30;i++){
      const trace = observe(word,3,i,3)
      const row = Math.floor(i/3), bit = 4 >> (i%3)
      assert.deepEqual(trace.masks,masks.map((v,j)=>j===row?v & ~bit:v))
      for(const value of [0,bit]){
        const count = trace.masks.filter((m,j)=>{
          const v = j===row ? m|value : m
          return occupancyState([4,2,1].map(b=>Boolean(v&b)))==='ακ'
        }).length
        assert(trace.min<=count && count<=trace.max)
      }
    }
  }
})

test('all missing decisions agree with the independent rotation catalogue', () => {
  for(const {ticks,capacity,ordered,sequence,channels} of data.holes){
    const traces = ['55500','50505'].map(w=>Array.from({length:30},(_,i)=>observe(w,ticks,i,capacity)))
    const counts = [0,0,0]
    for(const a of traces[0]) for(const b of traces[1]){
      const result = compare(a,b)
      counts[0] += result.ordered
      counts[1] += result.sequence
      counts[2] += result.channels
    }
    assert.deepEqual(counts,[ordered,sequence,channels])
  }
})

test('mixed durations at all slider positions', () => {
  for(let i=0;i<=100;i++){
    const d = 2*i
    assert.equal(grip('55500',i).durations[1],Math.min(3*d,200+d))
    assert.equal(grip('50505',i).durations[1],Math.min(3*d,100+2*d))
  }
})

test('two surviving releases specify a pair up to rotation and exchange', () => {
  const distances = ['55500','50505'].map(word => {
    const slots = [...word].flatMap((height,i) => height==='5' ? [i] : [])
    return slots.map((_,lost) => {
      const [x,y] = slots.filter((_,i) => i!==lost)
      return Math.min(y-x,5+x-y)
    })
  })
  const distinct = distances[0].flatMap(x=>distances[1].filter(y=>x!==y)).length
  assert.equal(distinct,5)
  assert.deepEqual(data.wholeChannelDistinctOutOfNine,[distinct,distinct,distinct,distinct])
})

test('the published table agrees with all unrestricted comparisons', () => {
  const text = readFileSync(new URL('../20261223095701_the_observability_of_juggling.md',import.meta.url),'utf8')
  const rows = text.split('\n').filter(line=>/^\| \d/.test(line))
  assert.deepEqual(rows.map(row=>row.split('|').slice(1,-1).map(Number)),
    data.holes.filter(x=>x.capacity===3).map(x=>[x.ticks/2,x.ordered,x.sequence,x.channels]))
})

test('the supplement uses the complete frozen simulation, including unanswered trials', () => {
  const results = JSON.parse(readFileSync(new URL('./weak-results.json',import.meta.url)))
  const page = readFileSync(new URL('./weak-signals.html',import.meta.url),'utf8')
  const embedded = page.match(/<script type="application\/json" id="trials-data">([\s\S]*?)<\/script>/)
  assert.deepEqual(JSON.parse(embedded[1]),results)
  for(const row of results.results) {
    for(const counts of Object.values(row.decisions))
      assert.equal(counts.reduce((x,y)=>x+y),results.trialsPerCondition)
    assert.deepEqual(row.decisions.blank_rotated,row.decisions.blank)
    assert.deepEqual(row.decisions['55500_rotated'],row.decisions['55500'])
    assert.deepEqual(row.decisions.blank_fixed,row.decisions['50505'])
  }
  const lines=page.slice(page.indexOf('Decisions out of 2,000')).match(/<tbody>([\s\S]*?)<\/tbody>/)[1].trim().split('\n')
  const table=lines.map(line=>Array.from(line.matchAll(/<td>([0-9,]+)<\/td>/g),m=>Number(m[1].replaceAll(',',''))))
  const expected=['50505','50505_late'].flatMap(condition=>results.results
    .filter(r=>r.cycles===160).map(r=>r.decisions[condition].slice().reverse()))
  assert.deepEqual(table,expected)
  const control = results.results.find(r=>r.method==='lags' && r.cycles===640)
  const controlRows = page.slice(page.indexOf('Interference test at 640')).match(/<tbody>([\s\S]*?)<\/tbody>/)[1]
  assert.deepEqual(Array.from(controlRows.matchAll(/<td>([0-9,]+)<\/td>/g),m=>Number(m[1].replaceAll(',',''))),
    ['blank_fixed','blank_rotated','55500_fixed','55500_rotated'].flatMap(k=>control.decisions[k]))
})
