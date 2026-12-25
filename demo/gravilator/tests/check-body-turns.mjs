// Exhaustive generator audit. Compare physical positions across the seam.
// Clearance tests cover the named library scores, not every variation.
import assert from 'node:assert/strict'
import {generate} from '../generate/score.mjs'
import {bodyTurns} from '../turn-examples.mjs'
import {compile} from '../compiler.mjs'
import {handAt,pose} from '../model.mjs'
import {turnAt} from '../spin.mjs'
import {add} from '../space/camera.mjs'

const same=(a,b)=>assert.ok(Math.hypot(...add(a,b,-1))<1e-8)
let total=0
for(const {name:route} of bodyTurns){
  const seen=new Set()
  for(let i=1;i<=512;i++){
    const {code,variations,spins}=generate({pattern:'turn',route,spins:['any','any','any'],seed:String(i)})
    assert.equal(variations,512)
    seen.add(spins.join(','))
    const s=compile(code),end=s.period
    assert.equal(s.finite,false)
    for(const id of s.hands.keys())same(handAt(s,id,0),handAt(s,id,end))
    for(const [j,p] of s.props.entries()){
      const a=pose(s,p,0),b=pose(s,p,end)
      assert.equal(a.held,b.held)
      same(a.position,b.position)
      if(a.handle)same(a.handle,b.handle)
      assert.ok(Math.abs(turnAt(p,end,end)-turnAt(p,0,end)-p.netTurns)<1e-8)
      for(const f of p.flights){
        assert.equal(f.turns,spins[j])
        if(f.drive)for(const u of [0,0.25,0.5,0.75,1])assert.ok(f.turns*f.drive(u).speed>0)
      }
    }
  }
  assert.equal(seen.size,512)
  total+=seen.size
}
console.log(total,'route and spin assignments checked')
