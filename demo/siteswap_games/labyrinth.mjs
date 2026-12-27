import {siteswapIsValid} from '../../pages/20260819100800_grip_algebra/siteswap.js'

export function route(cells,start,exit){
  const queue=[start],parent=new Map([[start,null]])
  for(const i of queue){
    if(i===exit)break
    for(const j of cells[i])if(!parent.has(j)){
      queue.push(j)
      parent.set(j,i)
    }
  }
  // With no destination, the last discovery is a farthest cell.
  const path=[]
  for(let i=exit??queue.at(-1);i!=null;i=parent.get(i))path.push(i)
  return path.reverse()
}

function gate([balls,word,title],at,{shuffle}){
  // Conserve the sum so the ball count alone cannot open a gate.
  for(const i of shuffle([...Array.from(word).keys()])){
    for(let j=i+1;j<word.length;j++){
      const sum=Number(word[i])+Number(word[j]),wrong=[]
      for(let v=Math.max(0,sum-9);v<=Math.min(9,sum);v++){
        const a=[...word]
        a[i]=v
        a[j]=sum-v
        if(!siteswapIsValid(a.join('')))wrong.push(a.join(''))
      }
      if(wrong.length>=2){
        const mask=[...word]
        mask[i]=mask[j]='_'
        const words=shuffle([word,...shuffle(wrong).slice(0,2)])
        return {at,word,title,mask:mask.join(''),words,balls}
      }
    }
  }
}

export function carveLabyrinth(pick,size){
  const cells=Array.from({length:size*size},()=>[])
  const stack=[pick([...cells.keys()])]
  while(stack.length){
    const i=stack.at(-1)
    const free=[i-size,i+size,i-1,i+1].filter(j=>
      cells[j]?.length===0&&(Math.abs(i-j)===size||Math.floor(i/size)===Math.floor(j/size)))
    if(!free.length){stack.pop();continue}
    const j=pick(free)
    cells[i].push(j)
    cells[j].push(i)
    stack.push(j)
  }
  const start=route(cells,0).at(-1)
  const path=route(cells,start)
  return {size,cells,start,exit:path.at(-1),path}
}

export function labyrinth(random,catalog){
  const {size,cells,start,exit,path}=carveLabyrinth(random.pick,8)
  const {shuffle}=random
  const gates=[]
  for(const entry of shuffle(catalog)){
    const puzzle=gate(entry,path[Math.floor((gates.length+1)*path.length/5)],random)
    if(puzzle)gates.push(puzzle)
    if(gates.length===4)break
  }
  return {size,cells,start,exit,gates}
}
