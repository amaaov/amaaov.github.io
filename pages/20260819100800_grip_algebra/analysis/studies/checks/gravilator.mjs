import assert from 'node:assert/strict'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {closestTick, nearest, observe, pose, sample} from '../../../../../demo/gravilator/model.mjs'

// A binary trace marks membership in one chosen sign. Independently test
// exactness by accumulating tick counts, without reading any transition.
let grids=0, balanced=0, divisibleButBiased=0
for(let n=1;n<=12;n++){
  for(let mask=0;mask<2**n;mask++){
    const signs=Array.from({length:n},(_,i)=>mask & (1<<i) ? 'κ' : 'α')
    for(let step=1;step<=n;step++){
      if(n%step) continue
      grids++
      const hits=Array(step).fill(0)
      for(let t=0;t<n;t++) if(signs[t]==='κ') hits[t%step]++
      const total=hits.reduce((x,y)=>x+y)
      const exact=hits.every(x=>x*step===total)
      if(exact) balanced++
      else if(total%step===0) divisibleButBiased++
      const reported=sample({signs},step,0)
      assert.equal(reported.balanced,exact)
      assert.equal(reported.counts.κ,hits[0])
    }
  }
}

const scores = ['Cascade','Fixed hands'].map(key=>compile(examples[key]))
const results=scores.map(scene=>{
  const trace=observe(scene)
  // Independent three-ball clock. For release at 40*i ticks, hand
  // alternates and each label is free for 100 ticks out of 120.
  const grips=trace.signs.map((_,t)=>scene.props.map((p,i)=>{
    const elapsed=(t-40*i+240)%240
    const hand=(i+Math.floor(elapsed/120))%2 ? 'R':'L'
    const expected=elapsed%120<100 ? null:hand
    assert.equal(pose(scene,p,t).held,expected)
    return expected
  }))
  const closest=nearest(scene,closestTick(scene))
  const report={period:scene.period,ticks:trace.counts,closestTick:closest.tick,
    minimumMetres:Number(closest.distance.toFixed(8)),
    samples:[sample(trace,40,0),sample(trace,40,20),sample(trace,20,0)]}
  return {grips, report}
})
assert.deepEqual(results[0].grips,results[1].grips)
console.log(JSON.stringify({grids,balanced,divisibleButBiased,
  cascade:results[0].report,fixed:results[1].report},null,2))
