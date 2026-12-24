import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteswapIsValid} from '../../../pages/20260819100800_grip_algebra/siteswap.js'
import {compile} from '../../gravilator/compiler.mjs'
import {observe,sample} from '../../gravilator/model.mjs'
import {puzzleScore} from '../../gravilator/puzzle.mjs'
import {position} from '../play.mjs'
import {advance,slots,swap} from '../states.mjs'
import {questions} from './observations.mjs'

const snapshot=JSON.parse(readFileSync(new URL('./results.json',import.meta.url)))
const end=word=>slots([...word].reduce((s,d)=>{
  const next=advance(s,Number(d))
  assert.notEqual(next,null)
  return next
},7),5)

test('six hidden queues and the two shortest paths from 11100 to 10110',()=>{
  assert.deepEqual(questions(),snapshot.sixQueues)
  assert.deepEqual(['44','53'].map(end),['10110','10110'])
  assert.deepEqual(['4','451','45141'].map(end),['11010','11010','11100'])
  assert.deepEqual(['3','4','5'].map(end),['11100','11010','11001'])
})

test('repair, adjacent landing exchanges and complementary cuts use different rules',()=>{
  assert.ok(!siteswapIsValid('432'))
  for(const w of ['342','234','423','45141'])assert.ok(siteswapIsValid(w))
  for(const [a,b] of [[1,3],[3,1]])assert.equal(swap(swap('4440',a),b),'5313')
  for(const [cut,word] of [[[2],'501'],[[1,3],'060']]){
    const p=position({kind:'orbit',word:'561',target:2},cut)
    assert.ok(p.won)
    assert.equal(p.result,word)
  }
})

test('both three-person schedules meet the same totals and return at different times',()=>{
  const level={kind:'passing',n:3,totals:[[2,1,1],[1,2,1],[1,1,2]]}
  for(const [beats,code] of [[12,'012.012.120.201'],[24,'012.021.102.210']]){
    const moves=[]
    for(const d of code.replaceAll('.','')){
      const k=Number(d)+1
      assert.ok(position(level,moves).actions.includes(k))
      moves.push(k)
    }
    const p=position(level,moves)
    assert.ok(p.won)
    assert.equal(p.score,'#passing='+code)
    assert.equal(compile(puzzleScore(p.score)).period,36*beats)
  }
})

test('shifting the camera by half a beat hides the opposite state in 531',()=>{
  const trace=observe(compile(puzzleScore('#siteswap=531')))
  assert.equal(trace.counts['α'],66)
  assert.equal(trace.counts['ακ'],66)
  assert.equal(sample(trace,22,5).counts['α'],6)
  assert.equal(sample(trace,22,16).counts['ακ'],6)
})
