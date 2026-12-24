import assert from 'node:assert/strict'
import {generate,signal} from '../../../../../demo/gravilator/patch/engine.mjs'
import {preset} from '../../../../../demo/gravilator/patch/graph.mjs'
import {observe} from '../../../../../demo/gravilator/model.mjs'

const gcd=(x,y)=>y?gcd(y,x%y):x
const lcm=(x,y)=>x*y/gcd(x,y)
// Independently recover the label period from the winding of the
// destination cycles. This uses just the word, without simulating a queue.
function periods({word,named,beats,scene}){
  const q=word.length, next=word.map((h,i)=>(h+i)%q)
  assert.equal(new Set(next).size,q)
  const visited=new Set(), windings=[]
  for(let i=0;i<q;i++){
    if(visited.has(i)) continue
    let j=i,sum=0
    do{
      visited.add(j)
      sum+=word[j]
      j=next[j]
    }while(j!==i)
    assert.equal(sum%q,0)
    if(sum) windings.push(sum/q)
  }
  assert.equal(windings.reduce((a,b)=>a+b),scene.props.length)
  assert.equal(named,q*windings.reduce(lcm,1))
  assert.equal(beats.length,lcm(2,named))
  for(const [i,b] of beats.entries()){
    if(b.id===null) continue
    const due=beats[(i+b.h)%beats.length]
    assert.equal(b.id,due.id)
    assert.equal(b.to,due.from)
  }
  return {word:word.join(''),windings,named,full:beats.length}
}

const checks={blocks:0,transients:0,labelExtensions:0,handExtensions:0}
for(let n=1;n<=4;n++) for(let key=0;key<5**n;key++){
  const p=preset('531')
  p.nodes.clock.params.window=n
  p.nodes.steps.params.values=key.toString(5).padStart(n,'0')
  for(let balls=1;balls<=4;balls++){
    Object.assign(p.nodes.jug.params,{balls,ceiling:4})
    const r=generate(p)
    periods(r)
    checks.blocks++
    if(r.skipped) checks.transients++
    if(r.named>r.word.length) checks.labelExtensions++
    if(r.beats.length>r.named) checks.handExtensions++
  }
}

function exposure(swing,dwell){
  const p=preset('Cascade')
  p.nodes.clock.params.swing=swing
  p.nodes.jug.params.dwell=dwell
  const r=generate(p), P=40, s=Math.round(P*swing/100), d=Math.round(P*dwell/50)
  const overlap=Math.max(0,d+s-P)
  const free=3*(2*P-2*d+overlap)
  const {counts}=observe(r.scene)
  assert.deepEqual(counts,{'α':free,'ακ':240-free,'κ':0})
  const ticks=[0,0,0,0]
  for(let t=0;t<240;t++){
    // The overlap formula uses only the gap lengths and one dwell.
    // Count individual labelled gates in the generated ballistic schedule.
    const n=['A','B','C'].filter(id=>signal(r,'Ball '+id,t)).length
    ticks[n]++
    assert.equal(signal(r,'Sign',t),n?5:0)
    assert.equal(signal(r,'Held',t),10*n/3)
  }
  assert.deepEqual(observe(r.scene).heldTicks,ticks)
  assert.equal(ticks[2],3*overlap)
  assert.equal(ticks[1]+2*ticks[2],6*d)
  return {swing,dwell,ticks}
}
let grid=0
for(let swing=0;swing<=50;swing++) for(let dwell=5;dwell<=50;dwell++){
  exposure(swing,dwell)
  grid++
}
// In a cascade the hold ending at release j began at the catch from j-3.
// Compare the whole future minimum, the next release alone and tick counts.
function prefix(values,swing){
  const p=preset('Early catch')
  Object.assign(p.nodes.clock.params,{swing,window:values.length})
  p.nodes.steps.params.values=values
  const {scene,beats}=generate(p)
  const n=beats.length
  const start=j=>beats[(j+n)%n].at+Math.floor(j/n)*scene.period+beats[(j+n)%n].flight
  let free=0,local=0
  for(const [i,b] of beats.entries()){
    const pending=Array.from({length:n},(_,k)=>start(i+1+k-3))
    free+=Math.max(0,Math.min(...pending)-b.at)
    local+=Math.max(0,pending[0]-b.at)
  }
  assert.equal(free,observe(scene).counts.α)
  assert.ok(local>=free)
  return {free,local,period:scene.period}
}
const variable={windows:0,overestimates:0,witness:prefix('09',0)}
for(const swing of [0,25,50]) for(let n=1;n<=6;n++) for(let key=0;key<3**n;key++){
  const values=Array.from(key.toString(3).padStart(n,'0'),v=>'049'[v]).join('')
  const {local,free}=prefix(values,swing)
  variable.windows++
  if(local>free) variable.overestimates++
}
console.log(JSON.stringify({checks,variable,examples:['Cascade','531','Patched 441','Flash'].map(n=>periods(generate(preset(n)))),
  grid,cascades:[exposure(0,30),exposure(40,30),exposure(50,30),exposure(0,50),exposure(50,50)]},null,2))
