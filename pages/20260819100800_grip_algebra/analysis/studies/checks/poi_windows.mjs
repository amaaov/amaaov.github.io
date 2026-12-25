import assert from 'node:assert/strict'
import {generate} from '../../../../../demo/gravilator/generate/score.mjs'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {pose,observe} from '../../../../../demo/gravilator/model.mjs'

const events=s=>s.props.flatMap(p=>p.flights.map(f=>({p,f}))).sort((a,b)=>a.f.at-b.f.at)
function spin(word){
  const families=[new Set(),new Set()],switches={}
  let labels,reference
  for(const [i,route] of [word,word+'h'].entries()){
    const count=2**(i?word.length:4)
    for(let j=1;j<=count;j++){
      const {code,variations}=generate({pattern:'poi',route,seed:String(j)})
      assert.equal(variations,count)
      const s=compile(code),list=events(s)
      assert.equal(s.period,26*list.length)
      assert.ok(list.every(({f})=>f.carry===26))
      const trace=list.map(({p,f})=>[p.id,f.from,f.to,f.at,f.duration,f.carry])
      reference??=trace
      assert.deepEqual(trace,reference)
      labels=list.map(({p})=>p.id).join('')
      const signs=list.map(({p,f},k)=>{
        assert.equal(f.duration+f.carry,26*Number(word[k%word.length]))
        assert.equal(Math.abs(f.turns),0.5)
        const cord=t=>{
          const {position,handle}=pose(s,p,t%s.period)
          return position.map((x,i)=>x-handle[i])
        }
        const a=cord(f.at),b=cord(f.at+f.duration/2)
        assert.equal(Math.sign(a[0]*b[1]-a[1]*b[0]),Math.sign(f.turns))
        return f.turns<0?'-':'+'
      }).join('')
      families[i].add(signs)
      const changes=list.filter(({f})=>f.drive(0).speed*f.drive(1).speed<0).length
      if(i)switches[signs.slice(0,word.length)]=changes
      else assert.equal(changes,0)
    }
    assert.equal(families[i].size,count)
  }
  const words=[...new Set([...families[0],...families[1]])].sort()
  const readings=(start,k)=>new Set(words.map(w=>(w+w).slice(start,start+k))).size
  const five=[...labels].map((_,i)=>readings(i,5))
  const minimum=[...labels].map((_,start)=>{
    for(let k=1;k<=labels.length;k++)
      if(readings(start,k)===words.length)return k
    throw Error('unresolved full word')
  })
  let distance=labels.length
  for(const a of words)for(const b of words)if(a!==b)
    distance=Math.min(distance,[...a].filter((x,i)=>x!==b[i]).length)
  return {labels,words,shared:[...families[0]].filter(w=>families[1].has(w)).length,
    minimum,five,distance,switches}
}

function mirror(seed){
  const s=compile(generate({pattern:'poi',route:'534',seed:String(seed)}).code)
  const {p,f}=events(s)[2]
  assert.equal(p.id,'D')
  assert.equal(f.duration,78)
  const y=t=>{
    const {position,handle}=pose(s,p,f.at+t)
    const cord=position.map((x,i)=>x-handle[i])
    assert.ok(Math.abs(Math.hypot(...cord)-0.36)<1e-10)
    return cord[1]
  }
  // Estimate the right derivative in metres per second from pose samples.
  const rise=(y(0.0001)-y(0))*1e6
  return {seed,launch:f.launch,turns:f.turns,rise:Number(rise.toFixed(5))}
}

function packets(n,sprung){
  const title=n+' · '+(sprung?'sprung cascade':'wallplane cascade')
  const s=compile(examples['Poi '+title]),list=events(s)
  const {period}=s,pairs=list.length/2,beat=period/list.length
  // Delay one catch of each pair by one tick, preserving all releases.
  const count=split=>{
    const air=f=>f.duration+(f.to==='R'?split:0)
    return list.map(({f})=>list.filter(({f:g})=>{
      const delay=(g.at+air(g)-f.at+period)%period
      return delay>0&&delay<air(f)
    }).length).sort((a,b)=>a-b)
  }
  const waits=count(0),splitTotal=count(1).reduce((a,b)=>a+b,0)
  const {signs,heldTicks}=observe(s)
  assert.equal(heldTicks[2],period/2)
  assert.equal(heldTicks[0],period/2)
  for(const [t,sign] of signs.entries())
    assert.equal(sign,(t+2*beat-beat/2)%(2*beat)<beat?'α':'ακ')
  return {n,sprung,pairs,period,freeTicks:heldTicks[0],waits,splitTotal}
}

console.log(JSON.stringify({'53':spin('53'),'534':spin('534'),
  mirror:[1,16].map(mirror),
  pairs:[packets(4,false),...[4,6,8,10].map(n=>packets(n,true))]},null,2))
