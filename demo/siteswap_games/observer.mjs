import {occupancyProfile} from '../holding_calculator/occupancy.mjs'
import {booking,range,slots,trace} from './states.mjs'

function sample(word,hold=true){
  const {objects,segments}=occupancyProfile(word,hold).measure(0.25)
  const counts=range(word.length*2).map(i=>segments.find(s=>s.end>i/2).unheld)
  return {word,hold,counts,objects}
}
const rotate=(w,i)=>w.slice(i)+w.slice(0,i)
export function observer({pick,shuffle},mode){
  const topic=mode==='mix'?pick(['count','grip','queue']):mode
  let pair,probe
  if(topic==='grip'){
    const w=pick(['42','24','423','234','342'])
    pair=[sample(w),sample(w,false)]
  }else if(topic==='queue'){
    const w=pick(['3377','7337','3773','7733'])
    const other=pick(['3737','7373'].filter(o=>booking(o)!==booking(w)))
    pair=[sample(w),sample(other)]
    // Find a shortest test under Q43's height restriction, including
    // both legal and illegal answers. These pairs separate by depth two.
    const probes=['3','4','5','6','7']
    probe=[...probes,...probes.flatMap(a=>probes.map(b=>a+b))].find(p=>
      !!trace(booking(w),p,3)!==!!trace(booking(other),p,3))
  }else{
    const offset=pick(range(3))
    pair=['441','531'].map(w=>sample(rotate(w,offset)))
    probe=1+[...pair[0].word].findIndex((d,i)=>d%2!==pair[1].word[i]%2)
  }
  return {kind:'observer',topic,pair:shuffle(pair),answer:pick([1,2]),probe}
}

export function observe({topic,pair,answer,probe},moves){
  const actual=pair[answer-1]
  const same=pair[0].counts.join()===pair[1].counts.join()
  const done=moves.length,total=same?2:1,won=done===total
  const hint=same&&!done?3:answer
  const cue=topic==='queue'?'Can '+[...probe].join(' → ')+' start here with heights 3–7? '+(trace(booking(actual.word),probe,3)?'No.':'Yes.'):
    topic==='count'?'Throw '+probe+(actual.word[probe-1]%2?' crosses hands.':' returns to the same hand.'):
    'A held 2 keeps one ball in hand through that turn.'
  const comparison=pair.map(({word,counts,hold})=>topic==='queue'?
    word+' · Booked '+slots(booking(word),7)+' · '+(trace(booking(word),probe,3)??probe+' is possible.'):
    topic==='count'?word+' · Throw '+probe+(word[probe-1]%2?' crosses.':' stays on the same side.'):
    (hold?'Held 2':'Thrown 2')+' · '+counts.join(' '))
  const convention=topic==='grip'?(actual.hold?' with a held 2':' with a thrown 2'):''
  const help=won?'The observed loop is '+actual.word+convention+'.':
    done?'Compare the extra evidence with both loops.':
    'Count balls outside hands in each half beat. A catch precedes the next release by half a beat.'
  return {actual,done,total,won,hint,actions:won?[]:[hint],cue,comparison,help,
    score:won?(actual.hold?'#siteswap=':'#throws=')+actual.word:null,
    explanation:!done&&same?'Both schedules have identical counts.':topic==='queue'?
      pair.map(({word})=>word+' — '+(trace(booking(word),probe,3)??'possible')).join(' · '):cue,
    error:()=>done?'Test each candidate against the extra observation.':same?
      'One match is not enough. Compare both schedules.':'A held two changes the number outside the hands.'}
}
