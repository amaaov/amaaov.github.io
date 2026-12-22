import test from 'node:test'
import assert from 'node:assert/strict'
import {Tour} from '../tour.mjs'

// Witnesses from analysis/lean/Juggling/Five.lean. Rotate the 26-step
// witness to the same starting mask as the other five-object challenge.
const witnesses=[
  [1,3,2,6,4,5],
  [3,7,5,13,9,11,10,26,24,25,17,21,20,28,12,14,6,22,18,19],
  [3,7,6,14,12,28,24,25,24,26,18,22,20,21,5,13,9,11,10,26,24,28,24,25,17,19]
]
for(const [level,walk] of witnesses.entries()){
  test('Witness '+level+' closes and meets the deadline from every starting cut',()=>{
    for(let i=0;i<walk.length;i++){
      const g=new Tour(level)
      const route=walk.slice(i).concat(walk.slice(0,i))
      g.first=route[0];g.history=[g.first]
      for(const m of route.slice(1).concat(g.first)){
        assert.equal(g.move(Math.log2(g.current^m)),'')
        assert.equal(g.current,m)
      }
      assert.equal(g.steps,g.budget)
      assert.ok(g.solved)
    }
  })
  test('Hint search solves level '+level+' one move at a time',()=>{
    const g=new Tour(level)
    while(!g.finished){
      const path=g.solution()
      assert.deepEqual(path.slice(0,g.history.length),g.history)
      const next=path[g.history.length]
      assert.equal(g.move(Math.log2(g.current^next)),'')
    }
    assert.ok(g.solved)
  })
}
test('An interior state and a correct return are both required',()=>{
  const g=new Tour(0)
  assert.equal(g.move(0),'low')
  assert.equal(g.move(1),'')
  assert.equal(g.move(2),'high')
  g.move(1)
  assert.equal(g.solution(),null)
  g.undo()
  assert.ok(g.solution())
  assert.ok(!g.solved)
  const other=new Tour(2)
  assert.ok(!other.seam(witnesses[1].concat(3)))
})
test('Prevent exceeding the wait budget even on a repeated state',()=>{
  const g=new Tour(0)
  g.move(1);g.move(1)
  assert.equal(g.move(1),'late')
  assert.equal(g.current,1)
  assert.equal(g.steps,2)
})
