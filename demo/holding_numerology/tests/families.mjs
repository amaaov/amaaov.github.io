// Direct landing checks against the period criterion and counts of marked circles.
// The retention oracle below uses only adjacent pairs, never flight endpoints.
import assert from 'node:assert/strict'
import {legal,grip,search,recover} from '../src/engine.mjs'

const gcd=(x,y)=>y?gcd(y,x%y):x
function choose(n,k){
  let x=1
  for(let j=1;j<=k;j++)x=x*(n+1-j)/j
  return x
}
const census=[]
for(let n=2;n<=14;n++){
  let words=0,closed=0,checks=0
  for(let a=0;a<9;a++)for(let b=a+1;b<=9;b++){
    const gap=b-a, block=gcd(n,gap), copies=n/block
    const groups=new Map()
    for(let bits=1;bits<2**n-1;bits++){
      const s=bits.toString(2).padStart(n,'0').replace(/[01]/g,x=>x==='0'?a:b)
      const period=(s+s).indexOf(s,1)
      words++
      for(let k=1;k<=n;k++){
        if(legal(s,k)!==(k*gap%period===0))assert.fail(s+' × '+k)
        checks++
      }
      if(!legal(s))continue
      closed++
      const row=[...s.slice(0,block)]
      const weight=row.filter(x=>+x===b).length
      const runs=row.filter((x,i)=>+x===b && +row.at(i-1)===a).length
      const key=weight+','+runs
      groups.set(key,(groups.get(key)||0)+1)
      if(a===2)assert.equal(grip(s,40).durations[0],20*copies*(weight-runs))
    }
    let count=0
    for(let w=1;w<block;w++)for(let c=1;c<=Math.min(w,block-w);c++){
      const ways=block*choose(w-1,c-1)*choose(block-w-1,c-1)/c
      assert.equal(groups.get(w+','+c),ways)
      count+=ways
    }
    assert.equal(count,2**block-2)
    assert.equal([...groups.values()].reduce((x,y)=>x+y,0),count)
  }
  census.push({n,words,closed,checks})
}

function profile(s){
  const row=[...s]
  const count=x=>row.filter((_,i)=>(s+s).startsWith(x,i)).length
  const n=s.length,t=count('2'),z=count('0')
  // Each pair gives (number of beats with 0 held, number with 2 held).
  return [[n-2*t+count('22'),count('22')],[z-count('20'),t-count('20')],
          [count('00'),n-2*z+count('00')]]
}
let words=0,comparisons=0
for(let n=1;n<=6;n++){
  for(const {s} of search({n},Infinity).hits){
    const q=profile(s)
    if(!s.includes('1')){
      const {anchors}=recover(grip(s,49).byCount,grip(s,51).byCount)
      assert.deepEqual(anchors.map(row=>[row[0],row[2]||0]),q,s)
    }
    words++
    for(const d of [0,1,25,40,49,50,51,75,99,100]){
      const g=grip(s,d)
      if(s.includes('1') && d>50){assert.equal(g,null);continue}
      const i=d<=50?0:1, f=2*d-100*i
      const [zero,two]=q[i].map((x,j)=>x*(100-f)+q[i+1][j]*f)
      assert.deepEqual([g.byCount[0],g.byCount[1],g.byCount[2]||0],[zero,n*100-zero-two,two],s)
      comparisons++
    }
  }
}
const pairs=['72227','27272','2229999','2292999','2299299'].map(s=>{
  const g=grip(s,40)
  return {s,profile:profile(s),held:g.byCount,mean:g.mean,trace:g.segments.map(x=>[x.from,x.to,x.held])}
})
console.log(JSON.stringify({census,words,comparisons,pairs},null,2))
