// Sweep the full generator domain separately from the interactive test run.
import assert from 'node:assert/strict'
import {poiRoutes,poiChoices} from '../cascades.mjs'
import {generate} from '../generate/score.mjs'
import {compile} from '../compiler.mjs'
import {pose} from '../model.mjs'

let total=0
for(const route of poiRoutes.keys()){
  const {labels,height}=poiChoices(route)
  const spins=labels.map(()=>height?'half':'any')
  const count=(height?2:8)**labels.length
  const seen=new Set()
  for(let i=1;i<=count;i++){
    const options={pattern:'poi',route,spins,seed:String(i)}
    const {code,variations}=generate(options)
    assert.equal(variations,count)
    const s=compile(code)
    const values={}
    for(const p of s.props){
      for(const f of p.flights){
        const id=height?(f.duration+f.carry)/26:p.id
        assert.equal(values[id]??f.turns,f.turns)
        values[id]=f.turns
        const at=t=>pose(s,p,t%s.period)
        assert.equal(at(f.at).held,null)
        assert.equal(at(f.at+f.duration).held,f.to)
        assert.ok(at(f.at+f.duration+f.carry/2).position.every(Number.isFinite))
      }
    }
    assert.deepEqual(Object.keys(values).sort(),[...labels].sort())
    seen.add(labels.map(k=>values[k]).join(','))
  }
  assert.equal(seen.size,count)
  total+=seen.size
  console.log(route,seen.size)
}
console.log(total,'route and spin assignments checked')
