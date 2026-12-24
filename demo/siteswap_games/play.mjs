import {advance,paths,range,swap,trace} from './states.mjs'
import {network,relay} from './passing.mjs'
import {observe} from './observer.mjs'

const balls=w=>[...w].reduce((n,d)=>n+Number(d),0)/w.length
export function cycles(word){
  const seen=new Set(),result=[]
  for(let i=0;i<word.length;i++)if(!seen.has(i)&&word[i]!=='0'){
    const group=[]
    let j=i
    while(!seen.has(j)){
      seen.add(j)
      group.push(j+1)
      j=(j+Number(word[j]))%word.length
    }
    result.push(group)
  }
  return result
}
function remaining(w,cut){
  return [...w].map((d,i)=>cut.includes(i+1)?'0':d).join('')
}
export function orbit({pick},catalog){
  const pool=['561','333','444','552','741',...catalog.map(([,w])=>w)]
  const w=pick(pool.filter(w=>cycles(w).length>1))
  const k=pick(range(w.length)),word=w.slice(k)+w.slice(0,k)
  return {kind:'orbit',word,target:balls(remaining(word,pick(cycles(word))))}
}
function cut({word,target},moves){
  const groups=cycles(word),options=[]
  // Include unions of cycles, so every valid partition is recognised.
  for(let mask=1;mask<1<<groups.length;mask++){
    const set=groups.flatMap((g,i)=>mask&(1<<i)?g:[])
    if(balls(remaining(word,set))===target)options.push(set)
  }
  const actions=groups.flat()
  const distance=options.map(set=>actions.filter(i=>moves.includes(i)!==set.includes(i)))
    .sort((a,b)=>a.length-b.length)[0]
  const won=!distance.length
  const partial=groups.find(g=>g.some(i=>moves.includes(i))&&g.some(i=>!moves.includes(i)))
  const result=remaining(word,moves)
  const removed=groups.filter(g=>g.every(i=>moves.includes(i))).flat()
  const total=balls(word)-target,done=balls(word)-balls(remaining(word,removed))
  const help=partial?'Follow the landing arrows to close this orbit.':done>total?
    'Too many balls removed. Tap a cut throw to restore it.':balls(result)+(balls(result)===1?' ball remains.':' balls remain.')
  return {actions,hint:distance[0],won,result,help,done,total,
    explanation:(moves.includes(distance[0])?'Restore':'Cut')+' beat '+distance[0]+'.',
    score:won?'#siteswap='+result:null}
}

function journey({kind,start,width,target,limit},moves){
  const bridge=kind==='bridge',step=bridge?advance:swap
  const current=moves.reduce(step,start)
  const done=moves.length,won=current===target
  const actions=bridge?range(width+1):range(start.length).slice(1)
  const route=paths(current,width,limit-done).get(target)
  const back=won&&bridge?paths(target,width).get(start):[]
  const loop=bridge?moves.concat(back).join(''):current
  const help=won?(bridge?'Return via '+back.join('')+' to close the loop.':'You reached '+target+' in the fewest swaps.'):
    !route?'The shortest route is now out of reach. Undo one move.':
    bridge?current&1?'A ball is due. Throw to a free future slot.':'No ball is due. Advance with 0.':
    'Swap neighbours. The right throw gains 1, the left loses 1.'
  return {current,won,done,total:limit,help,actions:route&&!won?actions:[],hint:route?.[0],
    score:!bridge||won?'#siteswap='+loop:null,
    error:k=>bridge?k>width?'The maximum throw is '+width+'.':trace(current,String(k)):'This pair would give a height outside 0–9 or leave the pattern unchanged.'}
}

export function position(level,moves){
  return ({orbit:cut,observer:observe,passing:network,relay,bridge:journey,ladder:journey})[level.kind](level,moves)
}
export function move(l,moves,k){
  const p=position(l,moves)
  if(p.won)return 'Already solved.'
  if(!p.actions.includes(k))return !p.actions.length?p.help:p.error?.(k)??'Choose a numbered control.'
  if(l.kind==='bridge'&&advance(p.current,k)===null)return p.error(k)
  if(l.kind==='ladder'&&[null,p.current].includes(swap(p.current,k)))return p.error(k)
  if(l.kind==='orbit'&&moves.includes(k))moves.splice(moves.indexOf(k),1)
  else moves.push(k)
}
export function validMoves(l,moves){
  if(!Array.isArray(moves)||moves.length>16)return false
  if(l.kind==='orbit')return new Set(moves).size===moves.length&&moves.every(i=>cycles(l.word).flat().includes(i))
  const copy=[]
  return moves.every(k=>Number.isInteger(k)&&!move(l,copy,k))
}
