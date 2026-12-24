import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
const gcd=(a,b)=>b?gcd(b,a%b):a

// Indexed by landing beat. Each value is the timing mark of its source.
function read(word,tags){
  const arrivals=Array(word.length).fill(null)
  word.forEach((v,i)=>{
    const j=(v+i)%word.length
    assert.equal(arrivals[j],null)
    arrivals[j]=tags[i%tags.length]
  })
  return arrivals
}

export function repeatWitness(m,b,H,tags){
  const D=H-m,k=b-m,T=tags.length
  assert(0<k&&k<D&&T>0)
  const n=D*T/gcd(D,T)
  function pair(a,c){
    for(const w of [a,c]){
      assert(w.every(v=>v>=m&&v<=H))
      assert.equal(w.reduce((s,v)=>s+v,0),b*n)
    }
    assert.notDeepEqual(a,c)
    const traceA=read(a,tags),traceB=read(c,tags)
    assert.deepEqual(traceA,traceB)
    return {a:a.join(''),b:c.join(''),traceA,traceB}
  }
  for(let i=0;i<T;i++)for(let r=1;r<D;r++)if(tags[i]===tags[(i+r)%T]){
    const long=new Set(range(D).filter(v=>v!==r).slice(0,k))
    const a=range(n).map(j=>long.has((j-i+n)%D)?H:m)
    const other=a.slice()
    other[i]=m+r
    other[(i+r)%n]=H-r
    return pair(a,other)
  }
  if(tags.some((t,i)=>t!==tags[(i+D)%T]))return null
  return pair(range(n).map(i=>i%D<k?H:m),range(n).map(i=>(i+1)%D<k?H:m))
}

export function tagTrials(){
  let collisions=0,decoded=0
  for(let D=2;D<=5;D++)for(let k=1;k<D;k++){
    const m=3,H=m+D
    // Include periods that do not divide the height range.
    for(let t=1;t<=5;t++)for(let code=0;code<D**t;code++){
      const tags=range(t).map(i=>Math.floor(code/D**i)%D)
      assert(repeatWitness(m,m+k,H,tags))
      collisions++
    }
    const Q=D+1
    for(const landing of range(Q))for(let v=m;v<=H;v++){
      const tag=(landing-v+H*Q)%Q
      const candidates=range(Q).map(i=>m+i).filter(h=>(landing-h+H*Q)%Q===tag)
      assert.deepEqual(candidates,[v])
      decoded++
    }
  }
  const scans=[[3,3,7,7],[3,7,3,7]].map(word=>({
    word:word.join(''),locked:scan(word,4,3,7),drifting:scan(word,5,3,7)
  }))
  return {collisions,decoded,scans,local:repeatWitness(3,5,7,[0,0,1,2]),
    endpoint:repeatWitness(3,5,7,[0,1,2,3])}
}

// One catch-time change every L launches. Estimate each landing phase
// from marked arrivals only, without looking up the originating launch.
export function scan(word,L,m,H){
  const P=word.length
  const full=range(P*L/gcd(P,L)).map(i=>word[i%P])
  const trace=read(full,range(L).map(i=>Number(i===0)))
  const arrivals=range(trace.length).filter(j=>trace[j]===1)
  const decoded=Array(P).fill(null)
  for(const j of arrivals){
    const choices=range(H-m+1).map(i=>i+m).filter(h=>(j-h)%L===0)
    if(choices.length!==1)continue
    const h=choices[0]
    decoded[((j-h)%P+P)%P]=h
  }
  return {arrivals,decoded:decoded.includes(null)?null:decoded}
}
