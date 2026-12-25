import test from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {scheduleEvents} from '../../../pages/20260819100800_grip_algebra/siteswap.js'
import {compile} from '../compiler.mjs'
import {examples,descriptions} from '../examples.mjs'
import {pose,handAt} from '../model.mjs'
import {turnAt} from '../spin.mjs'
import {solid} from '../space/body.mjs'
import {rotate} from '../space/geometry.mjs'
import {add} from '../space/camera.mjs'

const library=Object.entries(descriptions).filter(([,d])=>d.family==='Cascades')
const near=(x,y,n)=>assert.ok(Math.abs(x-y)<1e-6,n+' '+x+' vs '+y)
const distance=(a,b)=>Math.hypot(...add(a,b,-1))

test('the grip accelerates continuously across both rate joins and the plane change',()=>{
  const s=compile(examples['Poi · turning transition']),p=s.props[0]
  for(const f of p.flights){
    for(const u of [f.ramp/f.carry,1-f.ramp/f.carry]){
      near(f.drive(u-1e-10).alpha,f.drive(u+1e-10).alpha,'angular acceleration')
    }
    near(f.drive(0).alpha,0,'catch')
    near(f.drive(1).alpha,0,'launch')
  }
})

test('wall, mixed and wheel patterns cover every requested prop count',()=>{
  const expected=[]
  for(const kind of ['Ball','Ring','Club','Poi'])for(const n of [4,6,8,10])
    expected.push(kind+' '+n+' · sprung cascade')
  for(const kind of ['Poi','Club']){
    for(const n of [3,4,5]) for(const dir of ['forward','backward'])
      expected.push(kind+' '+n+' · '+dir+' cascade')
    for(const mix of ['FBB','BFB','BBF','FFB','FBF','BFF']) expected.push(kind+' 3 · mixed '+mix)
    for(const mode of ['cascade','halfshower']) expected.push(kind+' 3 · wallplane '+mode)
    expected.push(kind+' 4 · wallplane 534')
    for(const dir of ['forward','backward']) expected.push(kind+' 4 · '+dir+' fountain')
  }
  for(const n of [3,4,5]) for(const mode of ['cascade','halfshower'])
    expected.push('Ring '+n+' · wallplane '+mode)
  expected.push('Ring 4 · wallplane fountain','Poi 4 · wallplane cascade','Poi 5 · wallplane cascade',
    'Poi 4 · wallplane 534 · 3 up 5 down · 4 up','Poi 4 · wallplane 534 · 3 up 5 down · 4 down',
    'Poi 4 · wallplane 53 · 3 up 5 down',
    'Poi 4 · wallplane async fountain','Poi 4 · wallplane sync fountain',
    'Poi 4 · forward sync fountain','Poi 4 · backward sync fountain')
  assert.deepEqual(library.map(([name])=>name).sort(),expected.sort())
})

test('each labelled throw lands in the right hand before its next scheduled release',()=>{
  for(const [name,d] of library){
    const s=compile(examples[name]),{period,props}=s
    const n=Number(name.split(' ')[1])
    const sprung=name.endsWith('sprung cascade')
    const word=sprung?'('+(2*(n-1)).toString(36)+'x,2x)*':name.includes('534')?'534':name.includes('wallplane 53')?'53':n!==4?String(n):
      name.includes(' sync fountain')?'(4,4)':name.includes('fountain')?'4':
      name.includes('halfshower')?'53':'(4x,4x)'
    const {events,cycleLength}=scheduleEvents(word,true,100)
    const active=events.filter(e=>e.beat>=0&&e.beat<cycleLength)
    const beat=period/cycleLength
    const start=Math.min(...props.flatMap(p=>p.flights.map(f=>f.at)))
    assert.equal(props.length,n,name)
    assert.equal(props.flatMap(p=>p.flights).length,active.length,name)
    assert.ok(d.note.includes(word),name)
    const peaks=[[],[]]
    for(const e of active){
      const p=props[e.ball],t=start+e.beat*beat
      const f=p.flights.find(x=>x.at===t)
      assert.ok(f,name)
      assert.equal(f.from,'LR'[e.fromHand],name)
      assert.equal(f.to,'LR'[e.toHand],name)
      assert.equal(f.duration+f.carry,e.height*beat,name)
      assert.ok(f.carry>0&&f.carry<2*beat,name)
      assert.equal(pose(s,p,t).held,null,name)
      assert.equal(pose(s,p,(t+f.duration)%period).held,f.to,name)
      const mix=name.split('mixed ')[1]
      const direction=mix?mix[e.ball]==='F'?'forward':'backward':name.split(' · ')[1].split(' ')[0]
      if(!sprung&&direction!=='wallplane') assert.equal(f.direction,direction,name)
      else assert.equal(p.options.plane,'front',name)
      const turns=p.kind==='ball'?0:p.kind==='ring'&&e.height!==2?1:0.5
      near(Math.abs(f.turns),turns,name)
      const y=Array.from({length:f.duration},(_,i)=>pose(s,p,(t+i)%period).position[1])
      peaks[e.fromHand].push(Math.max(...y))
    }
    if(name.includes('halfshower')){
      const [a,b]=peaks
      assert.ok(Math.max(Math.min(...a)-Math.max(...b),Math.min(...b)-Math.max(...a))>0.1,name)
    }
    for(const p of props){
      near(distance(pose(s,p,period).position,pose(s,p,0).position),0,name)
      near(turnAt(p,period,period)-turnAt(p,0,period),p.netTurns,name)
    }
    for(let t=0;t<period;t++){
      const held=new Set()
      for(const p of props){
        const {position,handle,held:h}=pose(s,p,t)
        if(h){
          assert.ok(!held.has(h),name)
          held.add(h)
          near(distance(p.kind==='ball'?position:handle,handAt(s,h,t)),0,name)
        }
        if(p.kind==='poi') near(distance(position,handle),p.length,name)
        if(p.kind==='ring'){
          const q=solid(p,p.kind,t,period,null,position).rotation
          near(rotate(q,[0,0,1])[2],1,name)
          near(distance(handle,position),p.options.radius-p.options.thickness/2,name)
        }
      }
    }
  }
})

test('wallplane lanes separate even when two props overlap in front view',()=>{
  const envelopes=new Map()
  for(const [name] of library.filter(([n])=>n.includes('wallplane')||n.endsWith('sprung cascade'))){
    const s=compile(examples[name])
    for(let i=0;i<s.props.length;i++){
      const p=s.props[i],z=pose(s,p,0).position[2]
      assert.equal(p.options.plane,'front')
      for(const f of p.flights){
        near(f.depth,z,name)
        if(p.kind!=='ball'){
          near(f.tilt,0,name)
          near(f.steer,0,name)
        }
      }
      for(let t=0;t<=s.period;t++) near(pose(s,p,t).position[2],z,name)
      for(const q of s.props.slice(i+1)){
        const width=p.kind==='ring'?p.options.thickness:p.kind==='club'?p.options.radius*0.85:2*p.options.radius
        const lanes=s.props.map(r=>pose(s,r,0).position[2]).sort((a,b)=>a-b)
        const other=pose(s,q,0).position[2]
        const pitch=(other-z)/(lanes.indexOf(other)-lanes.indexOf(z))
        const values=[pitch,width/2,pitch-width].map(x=>Math.round(x*1e6))
        assert.ok(pitch>width,name)
        near(pitch*1e6,values[0],name)
        near(width*5e5,values[1],name)
        const row=values.join(' ')
        assert.equal(envelopes.get(p.kind)??row,row,name)
        envelopes.set(p.kind,row)
      }
    }
  }
  const file=new URL('../../../pages/20260819100800_grip_algebra/analysis/studies/checks/Launch.lean',import.meta.url)
  const rows=readFileSync(file,'utf8').match(/wallGap [0-9]+ [0-9]+ [0-9]+/g)
  assert.equal(envelopes.get('ball'),envelopes.get('poi'))
  assert.deepEqual(rows,[...new Set(envelopes.values())].map(v=>'wallGap '+v))
})

test('the hand returns smoothly from local cord support to the orbit',()=>{
  const s=compile(examples['Poi 3 · forward cascade'])
  const h=0.001
  for(const [id,hand] of s.circles)for(const {t,pull} of hand.knots){
    const edge=t+pull.side*pull.drive
    const acc=step=>add(add(handAt(s,id,edge),handAt(s,id,edge+step),-2),
      handAt(s,id,edge+2*step)).map(x=>x*1e4/h**2)
    assert.ok(distance(acc(-h),acc(h))<0.2)
  }
})

test('the compiled schedules are exactly the inputs of the Lean route check',async()=>{
  const file=new URL('../../../pages/20260819100800_grip_algebra/analysis/studies/checks/Cascades.lean',import.meta.url)
  const rows=new Set()
  for(const [name,d] of library){
    const s=compile(examples[name])
    const word=d.note.split(' ')[0],sync=word.startsWith('('),cross=word.includes('x')
    const flights=s.props.flatMap((p,i)=>p.flights.map(f=>[f.at,i,+(f.from==='R'),+(f.to==='R'),f.duration]))
      .sort((a,b)=>a[0]-b[0]||a[2]-b[2])
    const high=parseInt(word[1],36)
    const heights=word.endsWith('*')?[high,2,2,high].join(','):sync?'4':[...word].join(',')
    const data=flights.map(f=>'⟨'+f.join(',')+'⟩').join(',')
    rows.add('  ⟨'+s.period+','+s.props.length+',['+heights+'],'+sync+','+cross+',['+data+']⟩')
  }
  const lines=readFileSync(file,'utf8').split('-- BEGIN compiled schedules\n')[1].split('-- END compiled schedules')[0]
  assert.equal(lines,'def schedules : List Route := [\n'+[...rows].join(',\n')+']\n')
})

test('the higher halfshower crosses outside the lower return',()=>{
  for(const [name] of library.filter(([n])=>n.endsWith('halfshower'))){
    const s=compile(examples[name]),p=s.props[0]
    const [high,low]=p.flights.slice().sort((a,b)=>b.duration-a.duration)
    const ends=f=>[f.at,(f.at+f.duration)%s.period].map(t=>pose(s,p,t).position[0])
    const [a,b]=ends(high),[c,d]=ends(low)
    assert.ok(a*b<0&&c*d<0&&Math.abs(a-b)>Math.abs(c-d),name)
  }
})
