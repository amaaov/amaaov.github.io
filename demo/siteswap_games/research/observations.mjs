import assert from 'node:assert/strict'
import {booking,slots,trace,range} from '../states.mjs'
import {occupancyProfile} from '../../holding_calculator/occupancy.mjs'

// Independent check in absolute time. Start each intervention anew.
function possible(word,test){
  const due=new Set()
  for(let i=-7;i<0;i++){
    const t=i+Number(word[(i+8)%4])
    if(t>=0)due.add(t)
  }
  for(const [i,d] of [...test].entries()){
    const t=i+Number(d)
    if(!due.delete(i)||due.has(t))return false
    due.add(t)
    if(![1,2,3].every(k=>due.has(i+k)))return false
  }
  return true
}

export function questions(){
  const words=['3377','3737','3773','7337','7373','7733']
  const profile=w=>occupancyProfile(w).measure(.25).segments
  for(const w of words)assert.deepEqual(profile(w),profile(words[0]))
  const queues=words.map(w=>slots(booking(w),7))
  assert.equal(new Set(queues).size,6)
  const digits=[...'34567']
  const tests=[...digits,...digits.flatMap(a=>digits.map(b=>a+b))]
  const answers=Object.fromEntries(tests.map(t=>[t,words.map(w=>{
    const yes=possible(w,t)
    assert.equal(yes,!trace(booking(w),t,3))
    return Number(yes)
  }).join('')]))
  const codes=panel=>words.map((_,i)=>panel.map(t=>answers[t][i]).join(''))
  const fixed=['33','34','4','5']
  assert.equal(new Set(codes(fixed)).size,words.length)
  const menu=['3','33','34','4','5']
  const rows=range(words.length).map(i=>{
    const ask=t=>answers[t][i]==='1'
    const path=ask('3')?['3','33']:['3','4']
    if(ask('3')&&!ask('33'))path.push('34')
    if(!ask('3')&&ask('4'))path.push('5')
    return {word:words[i],queue:queues[i],fixed:codes(fixed)[i],path:path.map(t=>t+(ask(t)?'+':'-'))}
  })
  assert.equal(new Set(rows.map(r=>String(r.path))).size,words.length)
  // Any three fixed tests fail, even allowing repeats.
  for(const a of tests)for(const b of tests)for(const c of tests)
    assert.ok(new Set(codes([a,b,c])).size<words.length)
  return {fixed,queries:Object.fromEntries(menu.map(t=>[t,answers[t]])),rows}
}
