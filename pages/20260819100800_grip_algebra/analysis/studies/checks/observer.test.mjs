import test from 'node:test'
import assert from 'node:assert/strict'
import {occupancyProfile} from '../../../../../demo/holding_calculator/occupancy.mjs'
import {siteswapIsValid} from '../../../siteswap.js'
import {classes,legal} from './observer.mjs'
import {gridSurvey} from './observer-grids.mjs'
import {tagTrials,repeatWitness,scan} from './observer-timing.mjs'

test('two all-crossing scores hide the same five-ball inventory but split at the second throw',()=>{
  const [a,b]=['3377','3737'].map(w=>occupancyProfile(w))
  assert.equal(a.objects,5)
  for(const ratio of [.125,.25,.5,.75]){
    const x=a.measure(ratio),y=b.measure(ratio)
    assert.deepEqual(x.segments,y.segments)
    assert.equal(x.ak,Math.min(1,ratio*2))
  }
  assert.deepEqual(classes(3,5,7),[1,4,6])
  assert.equal(legal('3377',[3,3],3,7),true)
  assert.equal(legal('3737',[3,3],3,7),false)
  // A later rest cannot remove a booking. Allowing a gap instead
  // distinguishes the states on the very first throw of height four.
  assert.equal(legal('3737',[3,3],3,7,true),false)
  assert.equal(legal('3377',[4],3,7),false)
  assert.equal(legal('3377',[4],3,7,true),true)
  assert.equal(legal('3737',[4],3,7,true),false)
})

test('height bounds include both rigid endpoints and translated live twos',()=>{
  assert.deepEqual(classes(1,1,1),[1])
  assert.deepEqual(classes(2,2,6),[1])
  assert.deepEqual(classes(2,6,6),[1])
  assert.deepEqual(classes(2,3,6),[1,2,3,4])
  assert.notDeepEqual(occupancyProfile('24',true).measure(.25).segments,
    occupancyProfile('24',false).measure(.25).segments)
})

test('two kinds of equal timing readings survive a fixed inventory and whole-trace comparison',()=>{
  for(const tags of [[0,0,1],[0,1,2,3]]){
    const pair=repeatWitness(3,5,7,tags)
    assert.notEqual(pair.a,pair.b)
    assert.ok(siteswapIsValid(pair.a)&&siteswapIsValid(pair.b))
    assert.equal(occupancyProfile(pair.a).objects,5)
    assert.deepEqual(pair.traceA,pair.traceB)
  }
  assert.equal(repeatWitness(3,5,7,[0,1,2,3,4]),null)
  assert.ok(tagTrials().collisions>0)
})

test('row and board are different observation problems',()=>{
  const {rows,boards}=gridSurvey()
  assert.equal(rows.total,2025)
  assert.deepEqual(rows.grip,{'225':9})
  assert.equal(boards.total,2916)
  assert.deepEqual(boards.grip,{'1':2520,'2':180,'6':6})
  assert.deepEqual(boards.parity,{'1':2916})
  assert.deepEqual(boards.gripAndParity,{'1':2916})
})

test('a repeating mark can lock to the pattern or scan all its phases',()=>{
  const a=[3,3,7,7],b=[3,7,3,7]
  assert.deepEqual(scan(a,4,3,7).arrivals,scan(b,4,3,7).arrivals)
  for(const w of [a,b]){
    assert.equal(scan(w,4,3,7).decoded,null)
    assert.deepEqual(scan(w,5,3,7).decoded,w)
  }
})
