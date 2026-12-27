import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteswapBallCount,siteswapIsValid} from '../../../pages/20260819100800_grip_algebra/siteswap.js'
import {occupancyProfile} from '../../holding_calculator/occupancy.mjs'
import {compile} from '../../gravilator/compiler.mjs'
import {puzzleScore} from '../../gravilator/puzzle.mjs'
import {booking,trace} from '../states.mjs'
import {questions} from './observations.mjs'
import {heights,inventory,slides,solve,census,heldCounts} from './slides.mjs'
import {deduction,returns,openings} from './classics.mjs'

const saved=JSON.parse(readFileSync(new URL('./classics.json',import.meta.url)))

test('the blank is destination zero, including when its height is positive',()=>{
  assert.equal(heights('456780123'),'444444444')
  assert.equal(heights('456728103'),'444473424')
  assert.equal(slides('456780123').has('4'),false)
  assert.equal(slides('456780123').has('7'),false)
  for(const [board,count] of [['485176203',4],['56B79A8CDEF01234',5]]){
    const path=solve(board,count)
    assert.equal(path.length,6)
    let s=board
    for(const tile of path){
      const word=heights(s)
      assert.ok(siteswapIsValid(word))
      assert.equal(siteswapBallCount(word),count)
      assert.equal(inventory(s),count)
      const {segments}=occupancyProfile(word).measure(.25)
      const expected=Array.from({length:word.length*2},(_,i)=>count-segments.find(p=>p.end>i/2).unheld)
      assert.deepEqual(heldCounts(word),expected)
      s=slides(s).get(tile)
    }
    assert.equal(heights(s),String(count).repeat(board.length))
  }
})

test('holding a two can change the observed counts on a legal slide',()=>{
  const counts=(s,hold)=>occupancyProfile(heights(s),hold).measure(.25).minimum
  const s='456728103',next=slides(s).get('2')
  assert.ok(counts(s,true)<counts(next,true))
  assert.equal(counts(s,false),counts(next,false))
})

test('ordinary solvability need not survive the four-ball rule',()=>{
  for(const s of ['012384567','012438567']){
    assert.equal(inventory(s),4)
    assert.equal(slides(s).size,0)
    const inversions=[...s].flatMap((a,i)=>[...s.slice(i+1)].filter(b=>b<a))
    assert.equal(inversions.length%2,0)
  }
  assert.equal(saved.slide.boards,156190)
})

test('reset queries reproduce the known bounds and distinguish every pair',()=>{
  const {rows}=questions()
  const game=deduction(rows.map(r=>r.word))
  assert.equal(game.questions.adaptive.cost,3)
  assert.equal(game.questions.fixed.cost,4)
  for(const [test,answers] of Object.entries(game.probes))
    assert.equal(answers,rows.map(r=>Number(!trace(booking(r.word),test,3))).join(''))
  for(const rule of [game.questions,game.digits]){
    const codes=rows.map((_,i)=>rule.fixed.tests.map(t=>game.probes[t][i]).join(''))
    assert.equal(new Set(codes).size,rows.length)
  }
})

test('all return times agree with labelled studio playback',()=>{
  const {original,remix}=returns()
  assert.equal(original.length,36)
  assert.equal(remix.length,24)
  for(const {code,beats} of [...original,...remix])
    assert.equal(compile(puzzleScore('#passing='+code)).period,36*beats)
})

test('the measured boards, strategies and periods reproduce the saved data',()=>{
  assert.deepEqual(census(),saved.slide)
  assert.deepEqual(returns(),saved.homecoming)
  for(const game of saved.queues)assert.deepEqual(deduction(game.words),game)
})

test('the opening depends on queues already visited, including forced zero beats',()=>{
  assert.deepEqual(openings()['11100'],[4])
  assert.deepEqual(openings()['01101'],[0])
  assert.deepEqual(openings()['01110'],[])
  assert.deepEqual(openings(),saved.lastThrow)
})

test('each adaptive strategy identifies the right loop at its advertised worst cost',()=>{
  for(const g of saved.queues){
    const grip=w=>occupancyProfile(w).measure(.25).segments
    for(const word of g.words)assert.deepEqual(grip(word),grip(g.words[0]))
    for(const [rule,cost] of [[g.questions,()=>1],[g.digits,t=>t.length]]){
      const costs=g.words.map(word=>{
        let node=rule.adaptive,total=0
        while(node.test){
          total+=cost(node.test)
          node=trace(booking(word),node.test,3)?node.no:node.yes
        }
        assert.equal(node.word,word)
        return total
      })
      assert.equal(Math.max(...costs),rule.adaptive.cost)
      assert.equal(rule.fixed.tests.reduce((sum,t)=>sum+cost(t),0),rule.fixed.cost)
    }
  }
})
