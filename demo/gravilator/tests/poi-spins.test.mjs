import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from '../examples.mjs'
import {compile} from '../compiler.mjs'
import {spinLabel} from '../spin.mjs'
import {pose} from '../model.mjs'
import {generate} from '../generate/score.mjs'

const draw=(route,seed,spins)=>generate({pattern:'poi',route,seed:String(seed),spins})
test('height controls follow the throw across both hands and the loop seam',()=>{
  const original=compile(examples['Poi 4 · wallplane 534'])
  assert.ok(original.props.every(p=>p.flights.every(f=>f.turns===0.5&&f.launch===45)))
  for(const word of ['534','53']){
    const code=examples['Poi 4 · wallplane '+word+' · 3 up 5 down'+(word==='534'?' · 4 up':'')]
    assert.ok(code)
    assert.equal(draw(word+'h',2).code,code)
    const s=compile(code)
    const heights=new Set()
    for(const p of s.props)for(const f of p.flights){
      const h=(f.duration+f.carry)/26
      heights.add(h)
      const y=t=>{
        const {position,handle}=pose(s,p,(f.at+t)%s.period)
        return position[1]-handle[1]
      }
      const sign=h===5?-1:1
      assert.ok(y(0)*sign<0&&y(f.duration)*sign>0)
      assert.ok(sign*(y(0.01)-y(0))>0)
      assert.equal(f.turns,sign*0.5)
      assert.equal(f.launch,h===5?135:45)
      assert.ok(spinLabel(s,p,f.at).includes(h===5?'down':'up'))
      assert.ok(f.carry>0)
    }
    assert.deepEqual([...heights].sort().join(''),[...word].sort().join(''))
  }
})

test('one seed per labelled direction assignment, including simultaneous fountains',()=>{
  for(const [route,n] of Object.entries({'3':3,'(4x,4x)':4,'5':5,'4':4,'(4,4)':4,'53':4,'534':4,'side4':4,'side(4,4)':4})){
    const seen=new Set()
    for(let i=1;i<=2**n;i++){
      const {code,variations}=draw(route,i)
      assert.equal(variations,2**n)
      const s=compile(code)
      const signs=s.props.map(p=>p.options.turns)
      seen.add(signs.join())
      for(const [k,p] of s.props.entries()){
        assert.equal(p.options.plane,route.startsWith('side')?'side':'front')
        for(const f of p.flights){
          assert.equal(f.turns,signs[k])
          if(['4','side4','(4,4)','side(4,4)'].includes(route))assert.equal(f.from,f.to)
        }
      }
      if(route.endsWith('(4,4)'))assert.equal(new Set(s.props.flatMap(p=>p.flights.map(f=>f.at))).size,2)
    }
    assert.equal(seen.size,2**n)
    assert.equal(draw(route,1).code,draw(route,1+2**n).code)
  }
})

test('mixed turn choices count only unlocked positions and respect seed limits',()=>{
  for(const route of ['4','(4,4)','side4','side(4,4)']){
    const spins=['any','-1.5','half','2']
    const distinct=new Set()
    for(let seed=1;seed<=16;seed++){
      const score=draw(route,seed,spins)
      assert.equal(score.variations,16)
      const s=compile(score.code)
      assert.equal(s.props[1].flights[0].turns,-1.5)
      assert.equal(s.props[3].flights[0].turns,2)
      distinct.add(score.code)
    }
    assert.equal(distinct.size,16)
  }
  assert.equal(draw('5',2147483646,Array(5).fill('any')).variations,32768)
  assert.equal(draw('534h',1).variations,8)
  assert.equal(draw('53h',1).variations,4)
  assert.throws(()=>draw('3',0))
  assert.throws(()=>draw('3',2147483647))
  assert.throws(()=>draw('3',1,['any']))
  assert.throws(()=>draw('53h',1,['2','half']))
  assert.throws(()=>draw('invalid',1))
})

test('height reversals take the short arc and a whole spin keeps circulating in hand',()=>{
  for(const name of ['53','534']){
    const s=compile(draw(name+'h',2).code)
    for(const p of s.props)for(const f of p.flights){
      const next=p.flights[(p.flights.indexOf(f)+1)%p.flights.length]
      if(f.turns*next.turns<0){
        assert.ok(Math.abs(f.sweep(1))<=0.5)
        assert.ok(f.drive(0).speed*f.drive(1).speed<0)
      }
    }
  }
  const whole=compile(draw('(4,4)',1,['1','-1','2','-2']).code)
  for(const p of whole.props)for(const f of p.flights){
    for(let i=0;i<=100;i++)assert.ok(f.turns*f.drive(i/100).speed>0)
  }
})

test('the alternate 534 reverses only the four and is directly replayable',()=>{
  const alternate=examples['Poi 4 · wallplane 534 · 3 up 5 down · 4 down']
  assert.ok(alternate)
  assert.equal(alternate,draw('534h',6).code)
  const a=compile(draw('534h',2).code),b=compile(alternate)
  for(const [i,p] of a.props.entries())for(const [j,f] of p.flights.entries()){
    const g=b.props[i].flights[j]
    const four=f.duration+f.carry===104
    assert.deepEqual([f.from,f.to,f.at,f.duration],[g.from,g.to,g.at,g.duration])
    assert.equal(g.turns,four?-f.turns:f.turns)
    assert.equal(g.launch,four?135:f.launch)
  }
})
