// Row-major landing permutations. Use 0 for the hole and A–F for destinations 10–15.
export function heights(board){
  const n=board.length
  return [...board].map((tile,i)=>((parseInt(tile,16)-i+n)%n).toString(16)).join('')
}

// The unwrapped differences sum to zero. Each negative one adds a full period.
export const inventory=board=>[...board].filter((tile,i)=>parseInt(tile,16)<i).length

// Half a beat of dwell. A held two spans its own beat and the next release.
export function heldCounts(word){
  return [...word].flatMap((d,i)=>[
    Number(d==='2')+Number(word.at(i-1)==='2'),
    Number(d==='2')+Number(word[(i+1)%word.length]!=='0')
  ])
}

export function slides(board){
  const width=Math.sqrt(board.length),hole=board.indexOf('0')
  const moves=new Map()
  for(const j of [hole-width,hole-1,hole+1,hole+width]){
    if(!board[j]||Math.abs(j%width-hole%width)>1)continue
    const next=[...board]
    next[hole]=board[j]
    next[j]='0'
    if(inventory(next)===inventory(board))moves.set(board[j],next.join(''))
  }
  return moves
}

// Only the short study challenges are searched on the 4 × 4 board.
export function solve(board,balls){
  const paths=new Map([[board,'']])
  for(const [s,path] of paths){
    if(heights(s)===String(balls).repeat(s.length))return path
    for(const [tile,next] of slides(s))if(!paths.has(next))paths.set(next,path+tile)
  }
  return null
}

export function census(){
  const unseen=new Set()
  function visit(prefix,rest){
    if(!rest){
      if(inventory(prefix)===4)unseen.add(prefix)
      return
    }
    for(const tile of rest)visit(prefix+tile,rest.replace(tile,''))
  }
  visit('','012345678')
  const boards=unseen.size
  let components=0,isolated=0,largest=0,goalComponent=0
  for(const start of unseen){
    const group=new Set([start])
    unseen.delete(start)
    for(const board of group)for(const next of slides(board).values()){
      if(unseen.delete(next))group.add(next)
    }
    components++
    if(group.size===1)isolated++
    largest=Math.max(largest,group.size)
    if(group.has('456780123'))goalComponent=group.size
  }
  const rounds=['485176203','56B79A8CDEF01234'].map(start=>{
    const balls=inventory(start)
    return {start,balls,word:heights(start),solution:solve(start,balls)}
  })
  return {boards,components,isolated,largest,goalComponent,rounds}
}
