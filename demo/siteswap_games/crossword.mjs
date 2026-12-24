const size=7
function place(cells,word,start,step){
  const ids=[...word].map((_,i)=>start+i*step)
  const end=ids.at(-1)
  if(start<0||end>=cells.length||step===1&&start%size+word.length>size)return
  const next=(i,d)=>Math.abs(d)===1&&(i+d<0||Math.floor((i+d)/size)!==Math.floor(i/size))?null:cells[i+d]
  if(next(start,-step)!=null||next(end,step)!=null)return
  const side=step===1?size:1
  let crosses=0
  for(const [k,i] of ids.entries()){
    if(cells[i]!==null){
      if(cells[i]!==Number(word[k])||next(i,step)!=null||next(i,-step)!=null)return
      crosses++
    }else if(next(i,side)!=null||next(i,-side)!=null)return
  }
  if(crosses<ids.length)return {ids,crosses}
}

function grid({pick,shuffle},catalog){
  const cells=Array(size*size).fill(null),clues=[]
  function write([balls,word,title],ids,step){
    ids.forEach((i,k)=>cells[i]=Number(word[k]))
    clues.push({ids,word,title,balls,step})
  }
  const first=pick(catalog.filter(([,w])=>w.length>=4))
  const step=pick([1,size])
  write(first,place(cells,first[1],24-Math.floor(first[1].length/2)*step,step).ids,step)
  for(let n=0;n<9;n++){
    const options=[]
    for(const entry of shuffle(catalog)){
      const word=entry[1]
      if(clues.some(c=>c.word===word))continue
      for(const [i,v] of cells.entries()){
        if(v===null)continue
        for(let j=0;j<word.length;j++)if(v===Number(word[j])){
          for(const d of [1,size]){
            const match=place(cells,word,i-j*d,d)
            if(match)options.push({entry,d,...match})
          }
        }
      }
      if(options.length>=6)break
    }
    if(!options.length)break
    const best=Math.max(...options.map(o=>o.crosses))
    const {entry,ids,d}=pick(options.filter(o=>o.crosses===best))
    write(entry,ids,d)
  }
  clues.sort((a,b)=>a.ids[0]-b.ids[0]||a.step-b.step)
  const starts=[...new Set(clues.map(c=>c.ids[0]))]
  for(const c of clues)c.number=starts.indexOf(c.ids[0])+1
  return {size,cells,clues}
}

export function crossword(random,catalog){
  let best
  for(let n=0;n<12;n++){
    const board=grid(random,catalog)
    if(!best||board.clues.length>best.clues.length)best=board
    if(best.clues.length>=8)break
  }
  return {...best,givens:anchors(best)}
}

const bank=new Map()
function orders(word){
  if(bank.has(word))return bank.get(word)
  const result=[]
  function append(values,remaining,landings){
    if(!remaining.length)result.push(values)
    for(const n of new Set(remaining)){
      const beat=(values.length+n)%word.length
      if(landings.includes(beat))continue
      const unused=remaining.slice()
      unused.splice(unused.indexOf(n),1)
      append([...values,n],unused,[...landings,beat])
    }
  }
  append([],[...word].map(Number),[])
  bank.set(word,result)
  return result
}

// Deduce common digits, including those shared with other clues.
// When deduction stalls, reveal one digit that rules out the most orders.
function anchors({cells,clues}){
  const known=new Map(),fixed=[]
  while(true){
    const score=new Map()
    const before=known.size
    for(const {word,ids} of clues){
      const possible=orders(word).filter(a=>ids.every((i,k)=>!known.has(i)||known.get(i)===a[k]))
      ids.forEach((i,k)=>{
        if(known.has(i))return
        const removed=possible.filter(a=>a[k]!==cells[i]).length
        if(removed)score.set(i,(score.get(i)??0)+removed)
        else known.set(i,cells[i])
      })
    }
    if(!score.size)return fixed
    if(known.size!==before)continue
    const [i]=[...score].sort((a,b)=>b[1]-a[1])[0]
    known.set(i,cells[i])
    fixed.push(i)
  }
}
