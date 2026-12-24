import {siteswapBallCount,siteswapIsValid} from '../../pages/20260819100800_grip_algebra/siteswap.js'
import {siteswapScore} from './siteswaps.mjs'
import {fromJSON} from './language.mjs'

// A fragment contains only digits and route separators. Compile a fresh
// score locally so a link can never supply editor source.
export function puzzleScore(hash){
  if(!/^#(siteswap|throws|passing)=/.test(hash))return null
  const invalid=()=>{throw Error('Invalid puzzle link. Reopen the pattern from Siteswap puzzles.')}
  if(hash.length>32)invalid()
  const data=hash.slice(hash.indexOf('=')+1)
  if(hash.startsWith('#passing=')){
    const rounds=data.split('.'),n=rounds[0].length
    if(n<2||n>4||rounds.length!==4||rounds.some(r=>[...r].sort().join('')!=='0123'.slice(0,n)))invalid()
    return passingScore(rounds,n)
  }
  if(!/^\d{1,14}$/.test(data)||!siteswapIsValid(data)||!(siteswapBallCount(data)>=1&&siteswapBallCount(data)<=7))invalid()
  return siteswapScore(data,!hash.startsWith('#throws='))
}

function passingScore(rounds,n){
  const rows=[],initial=[],hand=(j,t)=>'ABCD'[j]+(t%2?'R':'L')
  for(let j=0;j<n;j++){
    const x=(2*j-n+1)*54
    for(let i=0;i<2;i++)rows.push(['hand',hand(j,i),{at:[(x+(i?25:-25))/100,1,0]}])
  }
  for(let i=0;i<n*3;i++){
    const id='P'+(i+1)
    initial.push(id)
    rows.push(['ball',id,{hand:hand(i%n,Math.floor(i/n)),radius:0.034,offset:[0,0,(2*i+1-n*3)*24/1000]}])
  }
  // Three beats in flight including dwell. Stop only when hand phase,
  // routing phase and every labelled ball's next release agree.
  const due=initial.slice()
  let t=0
  do{
    const next=[]
    for(let j=0;j<n;j++){
      const receiver=Number(rounds[t%4][j]),id=due.shift()
      next[receiver]=id
      rows.push(['toss',id,{from:hand(j,t),to:hand(receiver,t+3),at:t*36/100,flight:0.9}])
    }
    due.push(...next)
    t++
  }while(t%4||due.some((id,i)=>id!==initial[i]))
  rows.unshift(['scene',null,{duration:t*36/100,yaw:12,pitch:16}])
  return fromJSON(JSON.stringify(rows))
}
