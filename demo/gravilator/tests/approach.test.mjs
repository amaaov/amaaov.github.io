import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {examples} from '../examples.mjs'
import {handAt,pose} from '../model.mjs'
import {world} from '../space/world.mjs'
import {add} from '../space/camera.mjs'

const length=v=>Math.hypot(...v)
const diff=(a,b)=>add(a,b,-1)
function jerk(s){
  const w=world(s)
  const points=Array.from({length:s.period},(_,t)=>w.frame(t)
    .filter(p=>p.type==='elbow'||p.type==='grip').map(p=>p.position))
  const energy=[0,0]
  for(let t=0;t<s.period;t++)for(let i=0;i<4;i++){
    const at=k=>points[(t+k)%s.period][i]
    const a=k=>add(diff(at(k+2),at(k+1)),diff(at(k),at(k+1)))
    energy[i%2]+=length(diff(a(1),a(0)))**2
  }
  return energy.map(e=>Math.sqrt(e/(2*s.period))*1e6)
}

test('prepared arm paths reduce wrist and elbow jerk in body throws and turns',()=>{
  // Upper bounds in m/s³, measured from third differences at the 100 Hz score clock.
  for(const [name,elbow,wrist] of [
    ['Backcrosses',6000,2100],['Back under shoulder',7500,2100],['Froggy cascade',1500,2000],
    ['Under leg',7100,5200],['Ball 3 · cascade · pirouette',1600,3000],
    ['Poi 3 · flash · frontflip',3000,4200],['Club 3 · flash · pirouette',2600,4200]
  ]){
    const [e,w]=jerk(compile(examples[name]))
    assert.ok(e<elbow&&w<wrist,name+' '+[e,w])
  }
})

test('the prepared hand follows the falling ball earlier while both styles meet the same flight',()=>{
  for(const name of ['Backcrosses','Ball 3 · cascade · pirouette']){
    const code=examples[name],s=compile(code)
    const late=compile(code.replace('duration:', 'approach: "late", duration:'))
    const f=s.props[0].flights[0],t=(f.at+f.duration)%s.period
    const hand=(scene,dt)=>handAt(scene,f.to,t+dt)
    assert.ok(hand(s,-5)[1]-hand(s,0)[1]>hand(late,-5)[1]-hand(late,0)[1]+0.02)
    for(const n of [s,late]){
      const p=n.props[0]
      const v=diff(hand(n,0),hand(n,-0.0001))
      const q=diff(hand(n,0),pose(n,p,t-0.0001).position)
      assert.ok(length(diff(v,q))*1e6<0.002)
    }
    for(const u of [0,0.5,1]){
      const tick=f.at+f.duration*u
      assert.ok(length(diff(pose(s,s.props[0],tick).position,pose(late,late.props[0],tick).position))<1e-8)
    }
  }
})

test('acceleration joins at the keyed wrist, including at the seam',()=>{
  const s=compile(examples.Backcrosses)
  for(const [id,path] of s.grips)for(const {at} of path){
    const q=d=>handAt(s,id,at+d)
    const acc=d=>add(diff(q(2*d),q(d)),diff(q(0),q(d))).map(x=>x*10000/d**2)
    assert.ok(length(diff(acc(0.001),acc(-0.001)))<0.2,id+' '+at)
  }
})

test('short neighbouring moves cannot bend a long rest or overshoot the keyed range',()=>{
  const s=compile(`Gravilator.scene(duration: 3) do
  hand "R", at: [0,1,0]
  grip "R", at: 0.1, position: [1,1,0]
  grip "R", at: 2, position: [1,1,0]
  ball "A", hand: "R"
end`)
  for(let t=0;t<s.period;t+=0.5){
    const x=handAt(s,'R',t)[0]
    if(t>=10&&t<=200)assert.equal(x,1)
    assert.ok(x>=0&&x<=1)
  }
})
