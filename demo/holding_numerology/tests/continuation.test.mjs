import test from 'node:test'
import assert from 'node:assert/strict'
import {witnesses} from './witnesses.mjs'
import {grip, search} from '../src/engine.mjs'
import {profiles, reading, study} from './precision.mjs'
import {triples,catalogue} from './triples.mjs'
import {readFileSync} from 'node:fs'

const frozen = () => JSON.parse(readFileSync(new URL('../data/continuation.json', import.meta.url)))

test('independent enumeration recovers the complete duration distribution', () => {
  for (let n=1; n<=6; n++) {
    const expected = new Map(), actual = new Map()
    const add = (map, key, weight) => map.set(key, (map.get(key) || 0) + weight)
    const settings = [0,17,50,83,100]
    for (const {s} of search({n},Infinity).hits) {
      if (s.includes('1')) continue
      const bins = settings.flatMap(d => {
        const {byCount} = grip(s,d)
        return [byCount[0],byCount[1],byCount[2] || 0]
      })
      add(expected,bins.join(),1)
    }
    for (const {counts,words} of profiles(n)) {
      const bins = settings.flatMap(d => reading(n,counts,d).map(v => 2*v))
      add(actual,bins.join(),words)
    }
    assert.deepEqual(actual,expected)
  }
})

test('upper bounds have closed witnesses with equal inventory', () => {
  for (const [a,b,c,s,t] of witnesses) {
    const count = (w,p) => [...w].filter((_,i)=>(w+w).startsWith(p,i)).length
    const inventory = w => [...w].reduce((v,h)=>v+Number(h),0)/w.length
    assert.equal(s.length,t.length)
    assert.equal(inventory(s),inventory(t))
    assert.deepEqual(['2','0','22','20','00'].map(p=>count(s,p)-count(t,p)),[0,0,a,b,c],s)
    for (const d of [0,16,17,50,83,92,93,100]) {
      const outer = Math.abs(d-50)
      const u = outer*(d<50?a:c) - (50-outer)*b
      const other = sample(t,50,d)
      const diff = sample(s,50,d).map((v,i)=>v-other[i])
      assert.deepEqual(diff,[u,-2*u || 0,u])
    }
  }
})

test('upper bounds over the complete slider grid', () => {
  for (const [limit,bound] of [[12,32],[26,28]]) {
    const pairs = witnesses.filter(([,,,s])=>s.length<=limit)
    let best = 0
    for (let x=0; x<=50; x++) for (let y=0; y<=50; y++) {
      const values = pairs.map(([a,b,c])=>2*Math.max(Math.abs(x*a-(50-x)*b),Math.abs(y*c-(50-y)*b)))
      best = Math.max(best,Math.min(...values))
    }
    assert.equal(best,bound)
  }
})

// Count airborne copies at each tick directly, including releases before the seam.
function sample(s,unit,dwell) {
  assert.equal(new Set([...s].map((h,i)=>(i+Number(h))%s.length)).size,s.length)
  const balls = [...s].reduce((x,h)=>x+Number(h),0)/s.length
  const bins = [0,0,0]
  for (let tick=0; tick<s.length*unit; tick++) {
    let held = balls
    for (let i=Math.floor(tick/unit)-9; i*unit<=tick; i++) {
      const h = Number(s.at(i%s.length))
      if (h>2 && tick<(i+h)*unit-dwell) held--
    }
    bins[held]++
  }
  return bins
}

test('triple counts and primitive rotations match direct landings', () => {
  const {lengths,representatives} = triples()
  assert.deepEqual(lengths,frozen().triples)
  assert.deepEqual(representatives,frozen().catalogue.filter(s=>new Set(s).size===3))
})

test('the first eight lengths reproduce the recorded precision census', () => {
  assert.deepEqual(study(8).lengths,frozen().precision.lengths.slice(0,8))
})

test('each guarantee breaks at the next length', () => {
  for (const [n,unit,low,high,left,right,gap] of [
    [16,3,1,5,17,83,2], [26,15,5,27,16,92,20], [36,21,7,39,17,93,6]
  ]) {
    const [,,,x,y] = witnesses.find(([a,b,c,s])=>s.length===n && c===1 && b>=2)
    for (const d of [low,high]) assert.deepEqual(sample(x,unit,d),sample(y,unit,d))
    const diff = d => {
      const other = sample(y,50,d)
      return sample(x,50,d).map((v,i)=>Math.abs(v-other[i]))
    }
    assert.equal(Math.max(...diff(left),...diff(right)),gap)
  }
})

test('the frozen grid supports the rounding experiment and the exact bound', () => {
  const {grid,optimal,collisions,best,lengths,rounding} = frozen().precision
  assert.equal(lengths.reduce((s,v)=>s+v.words,0),1191814295)
  assert.equal(lengths.reduce((s,v)=>s+v.profiles,0),3875)
  assert.equal(best,32)
  assert.equal(optimal.length,104)
  assert.equal(grid[49][0],1)
  assert.equal(grid[17][32],32)
  assert.equal(grid[16][41],32)
  assert.deepEqual(collisions,[[0,60],[0,75],[0,100],[25,75],[25,100],[40,100]])
  for (const {low,high,lost} of rounding) {
    const gap = grid[low][high-51]/50
    for (const [k,size] of Object.entries({tenth:0.1,quarter:0.25,half:0.5,percent:0.15})) {
      if (gap>size) assert.equal(lost[k],0)
    }
  }
  for (const d of [49,51]) {
    const [a,b] = ['02525505','00202246'].map(s=>grip(s,d).byCount.slice(0,3))
    assert.equal(Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),2)
  }
})

test('all nonempty decimal alphabets give 783 primitive rotation classes', () => {
  const words = catalogue()
  assert.deepEqual(words,frozen().catalogue)
  const classes = new Map()
  for (const word of words) {
    const n = word.length, size = new Set(word).size
    assert(n<=24 && /[1-9]/.test(word))
    assert.equal((word+word).indexOf(word,1),n)
    for (let k=1; k<=n; k++) {
      assert.equal(new Set([...word].map((h,i)=>(i+k*Number(h))%n)).size,n)
      assert(word<=word.slice(k)+word.slice(0,k))
    }
    const group = classes.get(size) || new Set()
    group.add(word)
    classes.set(size,group)
  }
  assert.equal(words.length,783)
  assert.deepEqual([1,2,3,4,5].map(k=>classes.get(k).size),[9,304,350,116,4])
  assert.deepEqual([...classes.get(5)],['02468246','06428642','13579357','17539753'])
})
