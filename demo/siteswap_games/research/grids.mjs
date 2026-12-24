import {generate} from '../levels.mjs'
import {choices} from '../sudoku.mjs'
import {siteswaps} from '../../siteswaps.mjs'
import {route} from '../labyrinth.mjs'
import assert from 'node:assert/strict'
const bank=siteswaps.map(a=>a[1]).filter(w=>/^\d{3,5}$/.test(w))
const integers=n=>Array.from({length:n},(_,i)=>i)
const rotations=w=>integers(w.length).map(i=>w.slice(i)+w.slice(0,i))
const catalogue=[...new Set(bank.flatMap(rotations))]
const sum=w=>[...w].reduce((a,c)=>a+Number(c),0)
function tag(w){
  return [w.length,sum(w),w.includes('0'),[...w].filter(v=>v%2).length,new Set(w).size].join('/')
}
const uniqueTags=bank.filter(w=>bank.filter(v=>tag(w)===tag(v)).length===1).length
const landing=w=>new Set([...w].map((c,i)=>(Number(c)+i)%w.length)).size===w.length
const decimal=integers(3).flatMap(i=>integers(10**(3+i)).map(j=>String(j).padStart(3+i,'0')).filter(landing))
const words=new Map()
for(const w of decimal){
 const key=w.length+'-'+sum(w)
 if(!words.has(key))words.set(key,[])
 words.get(key).push(w)
}
// Ignore clue names except in phase mode. Stop at a second solution.
// A rhythm may be reused at another clue.
function count(board,mode){
 const a=board.cells.map((c,i)=>board.givens.includes(i)?c:null)
 const options=board.clues.map(({ids,word,balls})=>{
  const pool=mode==='decimal'?words.get(ids.length+'-'+balls*ids.length):
    mode==='phase'?[...new Set(rotations(word))]:catalogue
  return {ids,list:pool.filter(w=>w.length===ids.length&&sum(w)===ids.length*balls&&
    (!mode.includes('rest')||w.includes('0')===word.includes('0'))&&
    (!mode.includes('parity')||[...w].filter(v=>v%2).length===[...word].filter(v=>v%2).length)&&
    (!mode.includes('repeat')||new Set(w).size===new Set(word).size))}
 })
 let total=0
 function visit(grid,options){
  if(!options.length){total++;return}
  let choice,small
  for(const opt of options){
   const fit=opt.list.filter(w=>opt.ids.every((i,j)=>grid[i]==null||Number(w[j])===grid[i]))
   if(!fit.length)return
   if(!small||fit.length<small.length){choice=opt;small=fit}
  }
  for(const w of small){
   const b=grid.slice()
   choice.ids.forEach((i,j)=>b[i]=Number(w[j]))
   visit(b,options.filter(o=>o!==choice))
   if(total>=2)break
  }
 }
 visit(a,options)
 assert(total>=1)
 return total
}
const peers=integers(81).map(i=>integers(81).filter(j=>i!==j&&(i%9===j%9||~~(i/9)===~~(j/9)||~~(i/27)===~~(j/27)&&~~(i%9/3)===~~(j%9/3))))
const all=1022
function mask(a,i){let ret=all;for(const j of peers[i])ret&=~(1<<a[j]);return ret}
function alternative(a,answer){
 let best=10,id,allowed
 for(let i=0;i<81;i++)if(!a[i]){
  let m=mask(a,i),n=0
  for(let b=m;b;b&=b-1)n++
  if(!n)return false
  if(n<best){best=n;id=i;allowed=m}
 }
 if(id==null)return a.some((v,i)=>v!==answer[i])
 const truth=1<<answer[id]
 // Explore a different value before the already known completion.
 for(const group of [allowed&~truth,allowed&truth])for(let b=group;b;b&=b-1){
  a[id]=Math.log2(b&-b)
  const found=alternative(a,answer)
  a[id]=null
  if(found)return true
 }
 return false
}
function sudoku(board,classic){
 const {cells,givens}=board
 const a=cells.map((d,i)=>givens.includes(i)?d:null)
 const alt=classic&&alternative(a.slice(),cells)
 let waves=0,start,landingOnly=0,steps=0
 while(a.includes(null)){
  const batch=[]
  for(let i=0;i<81;i++)if(a[i]===null){
   const opts=choices(a,i)
   if(opts.length!==1)continue
   assert.equal(opts[0],cells[i])
   if(mask(a,i)!==(1<<opts[0]))landingOnly++
   batch.push(i)
  }
  assert(batch.length)
  start??=batch.length
  steps+=batch.length
  waves++
  for(const i of batch)a[i]=cells[i]
 }
 return {givens:givens.length,alt,waves,start,landingOnly,steps}
}
function summary(rows){
  const spread=k=>{
    const a=rows.map(r=>r[k]).sort((a,b)=>a-b)
    return [a[0],(a[a.length/2-1]+a[a.length/2])/2,a.at(-1)]
  }
  return {givens:spread('givens'),rounds:spread('waves'),initialSingles:spread('start'),
    landingDependent:rows.reduce((n,r)=>n+r.landingOnly,0),blanks:rows.reduce((n,r)=>n+r.steps,0)}
}

export function grids(seeds){
  const modes=['decimal','dict','rest','parity','rest-parity','rest-parity-repeat','phase']
  const unique=Object.fromEntries(modes.map(m=>[m,0]))
  const easy=[],classic=[],expert=[]
  const maze={gates:0,middle:0,first:0,spreadSixths:0,phaseFirst:0,bridgeFirst:0,moves:0,forks:0}
  for(const seed of seeds){
    const board=generate('crossword',seed)
    for(const mode of modes)if(count(board,mode)===1)unique[mode]++
    for(const [mode,rows] of Object.entries({easy,classic,expert}))
      rows.push(sudoku(generate('sudoku',seed,mode),mode==='classic'))
    const l=generate('labyrinth',seed)
    const path=route(l.cells,l.start,l.exit)
    maze.moves+=path.length-1
    maze.forks+=path.filter(i=>l.cells[i].length>2).length
    for(const g of l.gates){
      const i=g.mask.indexOf('_')
      const digits=g.words.map(w=>w[i]).sort()
      assert.equal(new Set(digits).size,3)
      // Score a uniform tie in sixths to avoid cumulative rounding.
      const spreads=g.words.map(w=>Math.max(...w)-Math.min(...w))
      const best=Math.min(...spreads)
      if(spreads[g.words.indexOf(g.word)]===best)maze.spreadSixths+=6/spreads.filter(d=>d===best).length
      maze.gates++
      maze.first+=Number(g.words[0]===g.word)
      maze.middle+=Number(digits[1]===g.word[i])
    }
    for(const g of generate('labyrinth',seed,'phase').gates){
      assert.ok(g.words.every(w=>w.length===g.word.length&&(g.word+g.word).includes(w)))
      maze.phaseFirst+=Number(g.words[0]===g.word)
    }
    for(const g of generate('labyrinth',seed,'transition').gates)
      maze.bridgeFirst+=Number(g.words[0]===g.word)
  }
  return {seeds:[seeds[0],seeds.at(-1)],rhythms:bank.length,phases:catalogue.length,uniqueTags,unique,maze,
    easy:summary(easy),classic:summary(classic),expert:summary(expert),
    ordinaryAlternative:classic.filter(r=>r.alt).length,
    expertSameDepth:expert.filter((r,i)=>r.waves===classic[i].waves).length}
}
