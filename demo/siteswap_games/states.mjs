// Bit zero is due now. Look back one maximum flight to recover a loop's queue.
export const range=n=>Array.from({length:n},(_,i)=>i)
export function booking(word){
  let state=0
  for(let i=1;i<=9;i++){
    const due=Number(word.at(-1-(i-1)%word.length))-i
    if(due>=0)state|=1<<due
  }
  return state
}
export function advance(state,h){
  if(h===0)return state&1?null:state>>1
  if(!(state&1)||state&(1<<h))return null
  return (state>>1)|(1<<(h-1))
}
export function trace(state,word,minimum=0){
  const required=(1<<minimum)-1
  for(const [i,d] of [...word].entries()){
    const next=advance(state,Number(d))
    if(next===null){
      const why=!+d?'a ball is due.':!(state&1)?'no ball is due.':'landing +'+d+' is already booked.'
      return 'Beat '+(i+1)+' — '+why
    }
    // Q43 requires uninterrupted play. No later throw can fill a hole
    // in the first minimum slots of the next queue.
    if((next&required)!==required)return 'Beat '+(i+1)+' leaves a gap below height '+minimum+'.'
    state=next
  }
  return null
}

export function swap(word,i){
  const a=Number(word[i-1]),b=Number(word[i])
  if(!(a>0&&b<9))return null
  return word.slice(0,i-1)+(b+1)+(a-1)+word.slice(i+1)
}

// In a breadth-first traversal the first path to a vertex is shortest.
export function paths(start,width,depth=Infinity){
  const bridge=typeof start==='number'
  const map=new Map([[start,[]]])
  const keys=bridge?range(width+1):range(start.length).slice(1)
  for(const [state,path] of map){
    if(path.length>=depth)break
    for(const k of keys){
      const next=bridge?advance(state,k):swap(state,k)
      if(next!==null&&!map.has(next))map.set(next,[...path,k])
    }
  }
  return map
}

export function challenge(kind,{pick},catalog,mode){
  const width=mode==='high'?7:5
  const starts=kind==='bridge'?range(1<<width).filter(n=>n.toString(2).split('1').length===4):
    ['333','444',...catalog.map(([,w])=>w).filter(w=>w.length>=4)]
  const start=pick(starts)
  const routes=paths(start,width,width)
  const target=pick([...routes.keys()].filter(k=>routes.get(k).length>=2))
  return {kind,width,start,target,limit:routes.get(target).length}
}

export const slots=(state,width)=>range(width).map(i=>state&(1<<i)?1:0).join('')

function transition(at,{pick,shuffle}){
  const width=5,balls=3
  const starts=[...paths(7,width).keys()]
  const options=starts.flatMap(start=>{
    const routes=[...paths(start,width,3)]
    return [2,3].map(n=>({start,ends:routes.filter(([,a])=>a.length===n)}))
  }).filter(x=>x.ends.length>=3)
  const {start,ends}=pick(options)
  const choices=shuffle(ends).slice(0,3)
  const words=choices.map(([,a])=>a.join(''))
  const [target,path]=pick(choices),word=path.join('')
  const loop=word+paths(target,width).get(start).join('')
  return {at,balls,start,target,word,words,loop,width}
}

export function phaseLocks(gates,catalog,{pick,shuffle},mode){
  if(mode==='transition')return gates.map(g=>transition(g.at,{pick,shuffle}))
  const options=[]
  for(const [balls,w] of shuffle(catalog)){
    const rotations=range(w.length).map(i=>w.slice(i)+w.slice(0,i))
    const viable=rotations.filter(word=>rotations.filter(r=>!trace(booking(word),r)).length===1)
    if(viable.length<3)continue
    const words=shuffle(viable).slice(0,3)
    const word=pick(words)
    options.push({balls,word,words,state:booking(word),width:Math.max(...w)})
    if(options.length===4)break
  }
  return gates.map((g,i)=>{
    if(mode==='mixed'&&i===0)return g
    if(mode==='mixed'&&i===2)return transition(g.at,{pick,shuffle})
    return {...options[i],at:g.at}
  })
}
