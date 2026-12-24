import {meter} from './boards.mjs'
import {name} from './passing.mjs'
import {range} from './states.mjs'
import {occupancyState} from '../../pages/20260819100800_grip_algebra/holding.js'

const $=id=>document.getElementById(id)
export const games={
  bridge:['State Bridge','Read slots from the left. A filled slot is booked. When a ball is due, choose a free offset, then shift left. With no ball due, use 0. Match the target in the stated number of beats. Gravilator adds a shortest return path.'],
  ladder:['Swap Ladder','Choose the position of the left throw. For example, swapping 3 and 3 gives 4 and 2. Every swap preserves both landing slots and ball count. Match the exact order within the move limit.'],
  orbit:['Orbit Cut','Each tile shows a beat, its height and the next beat it lands on. Tap to replace a throw with zero. Tap again to restore it. Cut whole cycles of landings to leave the requested number of balls.'],
  observer:['Observer','Compare both candidates with the sensor. Each pair of samples covers one beat at dwell ratio 0.25. Choose Both fit when the counts cannot decide. Then use one extra observation. Test continuations from the beginning of each loop. In Booked, 1 means occupied, starting now. After each throw the next three slots must stay booked because later throws cannot fill them.'],
  passing:['Passing Net','Play together on one screen. Work down each beat in sender order. Choose a receiver using the counts left for that pair. Each juggler receives once per beat. A throw to yourself counts too. All flights return to play three beats later.'],
  relay:['Pass Relay','Share the screen. Each column gives receivers for a beat, each row a sender. Follow the same ball through the requested number of flights. Hand the next turn to the last receiver. Every flight takes three beats including dwell.']
}
const label=text=>'<div class="caption">'+text+'</div>'
const tiles=items=>'<div class="tiles">'+items.join('')+'</div>'
const key=(i,text=i,attrs='')=>'<button data-move="'+i+'" '+attrs+'>'+text+'</button>'
const digitRow=word=>tiles([...word].map(d=>'<b>'+d+'</b>'))

function journey(l,p,moves){
  const bridge=l.kind==='bridge'
  const row=state=>bridge?tiles(range(l.width).map(i=>{
    const booked=state&(1<<i)
    return '<span class="'+(booked?'booked':'vacant')+'" aria-label="'+(i?'Plus '+i:'Now')+(booked?' booked':' free')+'"><small>'+(i?'+'+i:'Now')+'</small>'+(booked?'●':'○')+'</span>'
  })):digitRow(state)
  const controls=bridge?range(l.width+1).map(i=>key(i)):range(l.start.length).slice(1).map(i=>
    key(i,'<small>'+i+'–'+(i+1)+'</small>'+p.current[i-1]+'↔'+p.current[i],'aria-label="Swap positions '+i+' and '+(i+1)+'"'))
  return {
    board:label(bridge?'Landing queue':'Current pattern')+row(p.current)+label('Target')+row(l.target)+
      label(bridge?'Throws':'Pairs by first position')+tiles(range(l.limit).map(i=>'<b class="step">'+(moves[i]??'·')+'</b>')),
    title:p.won?'Target reached':bridge?'Choose a throw':'Exchange a pair',
    sub:(l.limit-p.done)+(l.limit-p.done===1?' move left':' moves left'),keys:controls,unit:'moves'}
}

function orbit(l,p,moves){
  const tileset=[...l.word].map((d,i)=>key(i+1,'<small>'+(i+1)+'</small>'+d+'<small>→ '+((i+Number(d))%l.word.length+1)+'</small>',
    'aria-pressed="'+moves.includes(i+1)+'" aria-label="Beat '+(i+1)+', height '+d+', lands on '+((i+Number(d))%l.word.length+1)+'"'+(d==='0'?' disabled':'')))
  return {board:label('Beat · height · landing')+tiles(tileset)+label('After the cut')+digitRow(p.result),
    title:'Leave '+l.target+(l.target===1?' ball':' balls'),sub:'Cut complete orbits',unit:'balls removed',keys:[]}
}

function observer(l,p){
  const {objects,counts}=p.actual
  const samples=counts.map((n,i)=>{
    const sign=occupancyState(range(objects).map(i=>i>=n))
    return '<div><small>'+(i/2)+'</small><strong>'+n+'</strong><span>'+sign+'</span></div>'
  }).join('')
  const keys=l.pair.map(({word,hold},i)=>key(i+1,word+(l.topic==='grip'?hold?' · hold 2':' · throw 2':'')))
  if(!p.done)keys.push(key(3,'Both fit'))
  const extra=(p.done?'<p>'+p.cue+'</p>':'')+(p.won?p.comparison.map(text=>'<p class="reading">'+text+'</p>').join(''):'')
  return {board:label('Beat · balls outside hands · grip')+'<div class="samples">'+samples+'</div>'+
    '<p>α none held · ακ mixed · κ all held</p>'+extra,
    title:p.won?'Pattern identified':p.done?'Which one remains?':'Which patterns fit?',
    sub:objects+' balls · '+(p.done?'Evidence':'Half-beat samples'),keys,unit:'observations'}
}

function table(title,rows,labels,p,counts=false){
  const head=labels.map(v=>'<th scope="col">'+v+'</th>').join('')
  return label(title)+'<table aria-label="'+title+'"><thead><tr><th>From</th>'+head+'</tr></thead><tbody>'+rows.map((row,i)=>
    '<tr><th scope="row">'+name(i)+'</th>'+row.map((v,j)=>'<td class="'+(!p.won&&i===p.at&&(counts||p.turn===j)?'lit':'')+'">'+
      (counts?v:name(v)??'·')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function passing(l,p,moves){
  const relay=l.kind==='relay',players=range(l.n)
  const grid=players.map(j=>p.rounds.map(r=>r[j]))
  const legs=l.legs?.[p.done]
  return {board:table('Receivers by beat',grid,[1,2,3,4],p)+(relay?
    label('Ball path')+'<p>'+[l.start,...moves.map(k=>k-1)].map(name).join(' → ')+'</p>':
    table('Throws left to each receiver',p.left,players.map(name),p,true)),
    title:p.won?'Round complete':relay?'Who catches after '+legs+(legs===1?' flight?':' flights?'):'Who receives from '+name(p.at)+'?',
    sub:p.won?'Team result':'Beat '+(p.turn+1)+' · '+name(p.at)+' throws',keys:players.map(i=>key(i+1,name(i))),unit:relay?'turns':'throws'}
}

export function paintPlay(l,s,p){
  const view=({bridge:journey,ladder:journey,orbit,observer,passing,relay:passing})[l.kind](l,p,s.moves)
  $('playfield').innerHTML=view.board
  $('task').innerHTML='<div class="label">'+view.sub+'</div><h2>'+view.title+'</h2>'
  $('keys').innerHTML=p.won?'':view.keys.join('')
  $('list').replaceChildren()
  $('check').hidden=true
  if(p.won)for(const b of $('playfield').querySelectorAll('button'))b.disabled=true
  if(l.kind==='observer'&&!p.done){
    meter(0,1,'')
    $('progress').textContent='First observation'
  }else meter(p.done,p.total,view.unit)
  return p.help
}
