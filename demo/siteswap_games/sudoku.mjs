const indices=Array.from({length:9},(_,i)=>i)
export const digits=indices.map(i=>i+1)
export const row=i=>indices.map(j=>i-i%9+j)
export const column=i=>indices.map(j=>i%9+j*9)
const box=i=>indices.map(j=>Math.floor(i/27)*27+i%9-i%3+Math.floor(j/3)*9+j%3)
export const slot=(i,v)=>(i+v)%9

// A line must permute both heights and landing beats. For boxes, one
// axis keeps a single residue per triple and the other uses all three.
function offsets(same){
  const results=[]
  function visit(a){
    if(a.length===9)return results.push(a)
    for(const n of indices){
      if(a.includes(n)||a.some((v,i)=>slot(i,v)===slot(a.length,n)))continue
      if(a.slice(a.length-a.length%3).some(v=>(v%3===n%3)!==same))continue
      visit([...a,n])
    }
  }
  visit([])
  return results
}
let bands,stacks

export function conflicts(a,i,v=a[i]){
  const issues=new Set()
  if(v==null)return issues
  for(const j of box(i))if(j!==i&&v===a[j])issues.add(j)
  for(const line of [row(i),column(i)]){
    const landing=slot(line.indexOf(i),v)
    line.forEach((j,k)=>{
      if(j!==i&&a[j]!=null&&(v===a[j]||landing===slot(k,a[j])))issues.add(j)
    })
  }
  return issues
}
export const choices=(a,i)=>digits.filter(v=>!conflicts(a,i,v).size)

export function sudoku({pick,shuffle},catalog,mode){
  bands??=offsets(true)
  stacks??=offsets(false)
  const [ys,xs]=shuffle([pick(bands),pick(stacks)])
  const cells=ys.flatMap(y=>xs.map(x=>(y+x)%9+1))
  const puzzle=cells.slice()
  // Reverse the deletion order for a forced solution. Each deleted
  // digit had exactly one legal value given the remaining clues.
  let left=81
  for(const i of shuffle([...cells.keys()])){
    if(left===(mode==="easy"?42:27))break
    if(choices(puzzle,i).length===1){
      puzzle[i]=null
      left--
    }
  }
  if(mode==='expert'){
    for(const i of shuffle([...cells.keys()])){
      if(left===18)break
      if(puzzle[i]===null)continue
      puzzle[i]=null
      if(forced(puzzle.slice()))left--
      else puzzle[i]=cells[i]
    }
  }
  const givens=puzzle.flatMap((v,i)=>v===null?[]:[i])
  return {size:9,cells,givens}
}

function forced(a){
  // A deleted clue is safe only when singles can recover the entire grid.
  while(a.includes(null)){
    let progress=false
    for(let i=0;i<81;i++)if(a[i]===null){
      const options=choices(a,i)
      if(options.length===1){a[i]=options[0];progress=true}
    }
    if(!progress)return false
  }
  return true
}

export function deduction(l,a,at){
  const order=[at,...l.cells.keys()]
  const wrong=order.find(i=>a[i]!=null&&a[i]!==l.cells[i])
  if(wrong!=null)return {i:wrong,mistake:true,reason:'This entry blocks the unique solution. Erase it before using a deduction.'}
  for(const i of order)if(a[i]==null){
    const options=choices(a,i)
    if(options.length!==1)continue
    const [value]=options
    const peers=[...row(i),...column(i),...box(i)]
    const remaining=digits.filter(v=>!peers.some(j=>a[j]===v))
    const why=remaining.filter(v=>v!==value).map(v=>{
      const j=[...conflicts(a,i,v)][0]
      const horizontal=row(i).includes(j),line=horizontal?row(i):column(i)
      return v+' and '+a[j]+' at R'+(Math.floor(j/9)+1)+'C'+(j%9+1)+' share '+(horizontal?'row':'column')+' landing '+(slot(line.indexOf(i),v)+1)+'.'
    })
    return {i,value,reason:'Row, column and box leave '+remaining.join(', ')+'. '+why.join(' ')+' Only '+value+' fits.'}
  }
}
