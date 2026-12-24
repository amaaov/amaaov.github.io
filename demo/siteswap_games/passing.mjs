import {range} from './states.mjs'

export const name=i=>'ABCD'[i]
export function passing(kind,{shuffle,pick},mode){
  const n=Number(mode),players=range(n)
  // Include one connected cycle so no player is left out of the exchange.
  const order=shuffle(players)
  const cycle=players.map(j=>order[(order.indexOf(j)+1)%n])
  const rounds=shuffle([cycle,shuffle(players),shuffle(players),players])
  const totals=players.map(j=>players.map(k=>rounds.filter(r=>r[j]===k).length))
  if(kind==='passing')return {kind,n,totals}
  return {kind,n,rounds,start:pick(players),beat:pick(range(4)),legs:range(6).map(()=>pick([1,2,3]))}
}
const score=rounds=>'#passing='+rounds.map(r=>r.join('')).join('.')

export function network({n,totals},moves){
  const left=totals.map(row=>row.slice())
  const rounds=range(4).map(()=>[])
  for(const [i,k] of moves.entries()){
    left[i%n][k-1]--
    rounds[Math.floor(i/n)].push(k-1)
  }
  const done=moves.length,at=done%n,turn=Math.floor(done/n),won=turn===4
  // A full matching leaves a regular bipartite multigraph. Every remaining
  // beat therefore has a matching, so only this beat needs lookahead.
  function complete(used){
    return used.length===n||left[used.length].some((v,j)=>v>0&&!used.includes(j)&&complete([...used,j]))
  }
  const actions=won?[]:range(n).filter(j=>left[at][j]>0&&!rounds[turn].includes(j)&&
    complete([...rounds[turn],j])).map(j=>j+1)
  return {done,total:n*4,won,left,rounds,turn,at,actions,hint:actions[0],score:won?score(rounds):null,
    help:won?'All passes accounted for.':'Use the remaining counts. Reserve one receiver for each sender this beat.',
    error:k=>rounds[turn].includes(k-1)?'That receiver is already booked this beat.':
      !left[at][k-1]?'No throws remain for this pair.':'That would leave another sender without a receiver.'}
}

export function relay({rounds,beat,start,legs},moves){
  const done=moves.length,total=legs.length,won=done===total
  const at=done?moves.at(-1)-1:start
  const tick=beat+3*legs.slice(0,done).reduce((a,b)=>a+b,0)
  const trail=[at]
  for(let i=0;i<legs[done];i++)trail.push(rounds[(tick+3*i)%4][trail.at(-1)])
  const actions=won?[]:[trail.at(-1)+1]
  return {rounds,done,total,at,won,tick,turn:tick%4,actions,hint:actions[0],score:won?score(rounds):null,
    help:won?'The team finished the relay.':'Move three beats per flight. Wrap from beat 4 to beat 1.',
    explanation:trail.map(name).join(' → '),error:()=> 'Follow the highlighted sender, then advance three beats for each flight.'}
}
