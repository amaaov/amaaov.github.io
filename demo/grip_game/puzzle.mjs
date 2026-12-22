import {Tour} from './tour.mjs'
import {orb} from './scene.mjs'
import {icon} from './icons.mjs'
const orbs=Array.from({length:5},(_,i)=>orb(i))

export function tourPanel(t,tr,reason,hint,solved){
  const sections=tr(['Trio','Quintet','Reprise'],['Trio','Kvintetti','Paluu'])
  const held=t.label(t.current)
  const seen=t.seen, first=t.label(t.first)
  const free=t.ids.filter(i=>held[i]==='0')
  const limit=t.deadline
  const must=free.filter(i=>t.age(i)===limit)
  const captions={
    low:tr('Catch a ball first.','Ota ensin yksi pallo kiinni.'),
    high:tr('Release a ball first.','Irrota ensin yksi pallo.'),
    late:tr('A ball would stay free too long.','Jokin pallo jäisi liian pitkäksi aikaa irti.'),
    stuck:tr('No solution from here. Undo a move.','Tästä ei pääse maaliin. Peru siirto.'),
    end:tr('Out of moves. Try undo.','Siirrot loppuivat. Peru siirto.')
  }
  let note
  if(t.solved)note=tr('Loop complete! All returns on time.','Kierros valmis! Kaikki pallot palasivat ajoissa.')
  else if(reason) note=captions[reason]
  else if(t.finished && seen.size===t.masks.length && t.current===t.first) note=tr('A wait runs too long across the loop. Undo a move.','Odotus venyy kierroksen rajalla. Peru siirto.')
  else if(t.finished)note=captions.end
  else if(hint!==null)note=held[hint]==='1'?tr('Release ball ','Irrota pallo ')+(hint+1):tr('Catch ball ','Ota kiinni pallo ')+(hint+1)
  else if(must.length)note=tr('Catch now or undo','Ota kiinni nyt tai peru')+' · '+must.map(i=>i+1).join(', ')
  else if(seen.size===t.masks.length) note=tr('Return to ','Palaa alkuun ')+first
  else note=tr('1 = held · 0 = free. Choose one ball.','1 = otteessa · 0 = irti. Valitse pallo.')
  const action=(act,text,disabled=false)=>'<button data-act="'+act+'" class="blue" '+(disabled?'disabled':'')+'>'+text+'</button>'
  const rule=tr(
    `Visit every grip, then return to <strong>${first}</strong>. Keep ${t.min} or ${t.min+1} balls held. Catch each free ball within <strong>${limit} moves</strong>, even across the loop.`,
    `Käy kaikissa otteissa ja palaa alkuun <strong>${first}</strong>. Pidä kiinni ${t.min===1?'yhdestä tai kahdesta':'kahdesta tai kolmesta'} pallosta. Ota pallo kiinni <strong>${limit} siirron</strong> kuluessa myös kierroksen vaihtuessa.`)
  return `<div class="puzzle" style="--n:${t.n}">
    <div class="seg levels">${sections.map((s,i)=>`<button class="${i===t.level?'selected':''}" aria-pressed="${i===t.level}" data-act="tour-level-${i}">${s}${solved[i]?icon('check'):''}</button>`).join('')}</div>
    <p class="rules">${rule}</p>
    <div class="counters"><span>${tr('Grips','Otteet')} <b>${seen.size}/${t.masks.length}</b></span><span>${tr('Moves','Siirrot')} <b>${t.steps}/${t.budget}</b></span></div>
    <div class="states">${t.masks.map(m=>`<span class="${t.current===m?'current':seen.has(m)?'seen':''}">${t.label(m)}</span>`).join('')}</div>
    <div class="toggles">${t.ids.map(i=>`<button type="button" class="ballBtn ${held[i]==='1'?'retained':''} ${i===hint?'suggest':''} ${must.includes(i)?'urgent':''}" data-act="tour-flip-${i}" aria-label="${(held[i]==='1'?tr('Release','Irrota'):tr('Catch','Ota kiinni'))+' '+(i+1)}" ${t.finished?'disabled':''}>
      <small>${i+1}</small>${orbs[i]}<strong>${held[i]}</strong>
    </button>`).join('')}</div>
    <div class="tip ${t.solved?'win':reason||t.finished?'oops':''}" aria-live="polite">${note}</div>
    <footer>${t.solved?'<button class="gold" data-act="tour-level-'+((t.level+1)%3)+'">'+tr('Next','Seuraava')+'</button>':
      action('tour-undo',tr('Undo','Peru'),!t.steps)+action('tour-hint',tr('Hint','Vihje'),t.finished)}
      ${action('tour-reset',tr('Reset','Alusta'))}</footer>
  </div>`
}
export class Puzzle {
  constructor(opts,snd,save){
    this.snd=snd
    this.save=save
    this.solved=opts.tours??={}
    this.setLevel(0)
  }
  setLevel(i){this.game=new Tour(i);this.message='';this.hint=null}
  act(cmd){
    const t=this.game
    this.message='';this.hint=null
    const [prefix,action,value]=cmd.split('-')
    if(action==='level')this.setLevel(Number(value))
    if(action==='reset')this.setLevel(t.level)
    if(action==='undo') t.undo()
    if(action==='hint') {
      const sol=t.solution()
      if(!sol)this.message='stuck'
      else this.hint=Math.log2(t.current^sol[t.history.length])
    }
    if(action==='flip'){
      const id=Number(value)
      if(!t.ids.includes(id)||t.finished)return
      this.message=t.move(id)
      if(t.solved){
        this.snd.finish(true)
        this.solved[t.level]=true
        this.save()
      }else if(this.message)this.snd.miss()
      else this.snd.ping(260*2**(id/5),.31,.09,'triangle')
    }
  }
  render(tr){return tourPanel(this.game,tr,this.message,this.hint,this.solved)}
}
