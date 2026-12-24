import assert from 'node:assert/strict'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {observe} from '../../../../../demo/gravilator/model.mjs'

// Enumerate disjoint circular intervals directly, without starting from
// a desired grip word or selecting cuts inside its free runs.
export function flightCuts(n){
  const byFree=Array.from({length:2**n},()=>Array(n+1).fill(0))
  function visit(t,occupied,flights){
    if(t===n){
      const code=['Gravilator.scene(duration: '+n/100+') do',
        'hand :H, at: [0,1,0]','ball :P, hand: :H',...flights,'end'].join('\n')
      const row=observe(compile(code)).signs
      const mask=row.reduce((m,s,i)=>m+(s==='α'?2**i:0),0)
      assert.equal(mask,occupied)
      byFree[mask][flights.length]++
      return
    }
    visit(t+1,occupied,flights)
    let interval=0
    for(let d=1;d<=n;d++){
      interval|=1<<((t+d-1)%n)
      if(interval&occupied) break
      const f=`toss :P, from: :H, to: :H, at: ${t/100}, flight: ${d/100}`
      visit(t+1,occupied|interval,[...flights,f])
    }
  }
  visit(0,0,[])
  const choose=(m,k)=>k<0||m<k?0:k===0?1:choose(m-1,k-1)+choose(m-1,k)
  const byCount=Array(n+1).fill(0)
  let schedules=0
  for(const [mask,hist] of byFree.entries()){
    const free=Array.from({length:n},(_,i)=>(mask>>i)&1)
    const F=free.filter(Boolean).length,R=free.filter((v,i)=>v&&!free.at(i-1)).length
    for(const [k,count] of hist.entries()){
      assert.equal(count,F===n&&k===0?0:choose(F-R,k-R))
      byCount[k]+=count
      schedules+=count
    }
  }
  // The trace polynomial of [[1,z],[1,1+z]] has determinant 1.
  let a=[2],b=[2,1]
  for(let i=2;i<=n;i++) [a,b]=[b,Array.from({length:i+1},(_,j)=>
    2*(b[j]??0)+(b[j-1]??0)-(a[j]??0))]
  b[0]--
  assert.deepEqual(byCount,b)
  return {period:n,words:byFree.length,schedules,byCount,alwaysFree:byFree.at(-1)}
}
