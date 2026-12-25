import test from 'node:test'
import assert from 'node:assert/strict'
import {examples,descriptions} from '../examples.mjs'
import {compile} from '../compiler.mjs'
import {handAt,pose} from '../model.mjs'
import {siteswapBallCount,siteswapIsValid} from '../../../pages/20260819100800_grip_algebra/siteswap.js'

const words=new Map([[4,'(6x,2x)*'],[6,'(ax,2x)*'],[8,'(ex,2x)*'],[10,'(ix,2x)*']])
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
for(const [n,word] of words)test(word+' alternates a high cascade with the same low crossing prop',()=>{
  assert.equal(siteswapBallCount(word),n)
  assert.ok(siteswapIsValid(word))
  for(const kind of ['Ball','Ring','Club','Poi']){
    const name=kind+' '+n+' · sprung cascade'
    assert.ok(examples[name],name)
    assert.equal(descriptions[name].note.split(' ')[0],word)
    const s=compile(examples[name]),beat=s.period/(4*(n-1))
    assert.equal(s.props.length,n)
    const low=s.props.filter(p=>p.flights.length===2*(n-1))
    assert.equal(low.length,1)
    const shuttle=low[0]
    const pairs=new Map()
    for(const p of s.props){
      assert.equal(p.kind,kind.toLowerCase())
      if(p.kind==='ring')assert.equal(p.options.style,'spin')
      if(p!==shuttle)assert.equal(p.flights.length,2)
      for(const f of p.flights){
        const short=p===shuttle
        assert.notEqual(f.from,f.to)
        assert.equal(f.duration+f.carry,beat*(short?2:2*(n-1)))
        if(!pairs.has(f.at))pairs.set(f.at,[])
        pairs.get(f.at).push({short,from:f.from})
        const at=t=>pose(s,p,(f.at+t)%s.period)
        const center=t=>{
          const {position,handle}=at(t)
          return p.kind==='poi'?position.map((x,i)=>(x+handle[i])/2):position
        }
        const start=center(0),end=center(f.duration)
        const rise=center(f.duration/2)[1]-(start[1]+end[1])/2
        close(rise,s.gravity*(f.duration/100)**2/8)
        if(short){
          close(start[1],end[1])
          assert.ok(Math.abs(start[0]-end[0])>0.4)
          assert.ok(rise<0.08)
        }else assert.ok(rise>0.5)
        for(const [t,h] of [[0,f.from],[f.duration,f.to]]){
          const {position,handle}=at(t)
          const palm=handAt(s,h,(f.at+t)%s.period)
          const grip=handle??position
          grip.forEach((x,i)=>close(x,palm[i]))
        }
      }
    }
    const ordered=[...pairs.keys()].sort((a,b)=>a-b)
    assert.equal(ordered.length,2*(n-1))
    for(const [i,t] of ordered.entries()){
      assert.equal(t,ordered[0]+2*beat*i)
      assert.deepEqual(pairs.get(t).sort((a,b)=>a.short-b.short),[
        {short:false,from:i%2?'R':'L'},{short:true,from:i%2?'L':'R'}])
    }
  }
})

test('a depth-guided ball uses its centre and rejects lever controls',()=>{
  const code=examples['Ball 4 · sprung cascade']
  assert.throws(()=>compile(code.replace('depth:', 'launch: 75, depth:')),/Grip depth alone/)
  assert.throws(()=>compile(code.replace('depth:', 'extra: 1, depth:')),/Grip depth alone/)
  const s=compile(code)
  for(const p of s.props)for(const f of p.flights){
    for(const t of [f.at,(f.at+f.duration)%s.period]){
      const x=d=>pose(s,p,(t+d+s.period)%s.period).position
      const h=0.0001,a=x(-h),b=x(0),c=x(h)
      for(let i=0;i<3;i++)assert.ok(Math.abs((a[i]+c[i]-2*b[i])*100/h)<0.002)
    }
  }
})
