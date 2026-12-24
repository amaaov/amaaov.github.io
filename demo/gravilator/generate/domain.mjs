// A branch is chosen uniformly, then its parameters are sampled independently.
// Size counts all leaves, regardless of their different probabilities.
export const pick=values=>({size:BigInt(values.length),draw:roll=>values[roll(values.length)]})
export const either=branches=>({
  size:branches.reduce((sum,b)=>sum+b.size,0n),
  draw:roll=>branches[roll(branches.length)].draw(roll)
})
export function combine(record){
  const entries=Object.entries(record)
  return {
    size:entries.reduce((n,[,v])=>n*v.size,1n),
    draw:roll=>Object.fromEntries(entries.map(([k,v])=>[k,v.draw(roll)]))
  }
}
export const repeat=(n,item)=>({
  size:item.size**BigInt(n),
  draw:roll=>Array.from({length:n},()=>item.draw(roll))
})
export const list=(limit,item)=>either(Array.from({length:limit+1},(_,n)=>repeat(n,item)))
export const range=(lo,hi,scale=1)=>({
  size:BigInt(hi-lo+1),draw:roll=>(lo+roll(hi-lo+1))/scale
})

export function sampler(seed){
  if(seed!==''&&(!/^[1-9]\d{0,9}$/.test(seed)||Number(seed)>=2147483647))
    throw Error('Use a seed from 1 to 2147483646 or leave it empty.')
  let state=Number(seed)
  // Seeded mode follows the patch bay's Random node. Warm up small seeds.
  const next=()=>state=state*16807%2147483647
  if(state){
    for(let i=0;i<5;i++) next()
    return n=>Math.floor(next()/2147483647*n)
  }
  const pool=new Uint32Array(256)
  let index=pool.length
  return n=>{
    let x
    do{
      if(index===pool.length){crypto.getRandomValues(pool);index=0}
      x=pool[index++]
    }while(x>=Math.floor(2**32/n)*n)
    return x%n
  }
}
