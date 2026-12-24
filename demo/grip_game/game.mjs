import {siteswaps} from '../siteswaps.mjs'
import {source,schedules,dwellSweep} from './data.mjs'
import {Round,compile,clamp,mod,macro} from './engine.mjs'
import {ballCounts,generatePattern,holdPattern,isPatternText,timings,switches} from './generator.mjs'
import {icon,logo,heart} from './icons.mjs'
import {nextSeed,tunings} from './variation.mjs'
import {Scene} from './scene.mjs'
import {Sounds} from './audio.mjs'
import {Puzzle} from './puzzle.mjs'
import {Session} from './session.mjs'

const $=id=>document.getElementById(id)
const root=$('game'),modal=$('modal'),panel=$('panel')
const storageKey='pyun27.grip-algebra.v1'
let saved={}
try { saved=JSON.parse(localStorage.getItem(storageKey)) || {} } catch {}
const allowedBpm=[50,75,100,125,150]
const opts={
  lang: saved.lang==='fi'||(!saved.lang && navigator.language.startsWith('fi'))?'fi':'en',
  bpm: allowedBpm.includes(saved.bpm)?saved.bpm:75,
  sound:saved.sound!==false, practice:!!saved.practice, paths:saved.paths!==false,
  timing:timings.includes(saved.timing)?saved.timing:'any',
  holds:switches.includes(saved.holds)?saved.holds:'any',
  multiplex:switches.includes(saved.multiplex)?saved.multiplex:'any',
  scores:{}, tours:[0,1,2].map(i=>!!saved.tours?.[i]), pattern:Number.isInteger(saved.pattern)&&schedules[saved.pattern]?saved.pattern:0
}
for(const [key,value] of Object.entries(saved.scores||{})){
  const [word,bpm,...extra]=key.split('_')
  if(!extra.length&&isPatternText(word)&&allowedBpm.includes(Number(bpm))&&Number.isSafeInteger(value?.best)&&value.best>=0){
    opts.scores[key]={best:value.best,clear:!!value.clear}
  }
}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(opts))}catch{}}
const snd=new Sounds(opts.sound,saved)
Object.assign(opts,{edo:snd.edo,mix:snd.mix,style:snd.style,backing:snd.backing,offset:snd.offset,
  jamBpm:Number.isInteger(saved.jamBpm)&&saved.jamBpm>=45&&saved.jamBpm<=180?saved.jamBpm:96})
const puzzle=new Puzzle(opts,snd,save)
const stage=new Scene($('scene'),root)
snd.seed=Number.isInteger(saved.seed)&&saved.seed>=0&&saved.seed<=0xffffffff?saved.seed:nextSeed(27)
if(saved.seed===snd.seed||typeof saved.pattern==='string'){
  opts.seed=snd.seed
  stage.remix(opts.seed)
}
const media=matchMedia('(prefers-reduced-motion: reduce)')
const coarse=matchMedia('(pointer: coarse)')
const isSmall=()=>coarse.matches||stage.tall
const tr=(a,b)=>opts.lang==='fi'?b:a
const jam=new Session(snd,opts,tr,save)
const scoreString=n=>String(n).padStart(6,'0')
const names=()=>tr(['Cascade','Flash','Four four one','Five three one','Full hold','Triple sync','Hybrid'],['Kaskadi','Välähdys','Neljä neljä yksi','Viisi kolme yksi','Täysi ote','Kolmoisheitto','Hybridi'])
const stateNames=()=>tr(['All free','Mixed','All held'],['Kaikki irti','Sekaote','Kaikki otteessa'])
const macroColors=['#57c6ff','#ffbf56','#52e5bc']
const scoreKey=()=>p.index+'_'+opts.bpm
const pct=n=>Number((n*100).toFixed(1)).toLocaleString(opts.lang)+' %'
const timeString=n=>n.toFixed(2).replace('.',tr('.',','))
let p=compile(opts.pattern)
if(typeof saved.pattern==='string'){
  try {
    p=compile(saved.pattern)
    opts.pattern=p.word
  } catch {
    // Invalid saved words fall back to the cascade.
  }
}
let selectedCount=p.generated?p.count:4
const patternName=()=>p.generated?p.count+tr(' balls',' palloa'):names()[p.index]
const patternTitle=()=>p.generated?patternName()+' · '+p.word:patternName()
let mode='home',round=null,screen='',returnTo=''
let last=performance.now(),time=0,clock=0,locked=0,finishIn=0,seen=0,beat=-1
let studyPlay=false,slot=0,delayNum=0,labValue='',cueKey='',previousGrip=''
const down=new Map()
const downMask=()=>[...down.values()].reduce((a,b)=>a|b,0)
const attr=(id,text)=>{const a=$(id);a.setAttribute('aria-label',text);a.title=text}
const setText=(id,text)=>{if($(id).textContent!==String(text)) $(id).textContent=text}
$('brand').innerHTML=logo()
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const hasFull=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
$('full').hidden=!hasFull
function syncControls(){
  if(mode==='jam')jam.sync()
  $('sound').innerHTML=icon(opts.sound?'sound':'mute')
  $('sound').setAttribute('aria-pressed',String(opts.sound))
  attr('sound',opts.sound?tr('Mute (M)','Mykistä (M)'):tr('Enable sound (M)','Äänet päälle (M)'))
  const expanded=document.fullscreenElement||document.webkitFullscreenElement
  $('full').innerHTML=icon(expanded?'shrink':'expand')
  attr('full',expanded?tr('Exit fullscreen','Poistu koko näytöstä'):tr('Fullscreen (F)','Koko näyttö (F)'))
}
function ui(){
  document.documentElement.lang=opts.lang
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[opts.lang])
  attr('settings',tr('Game settings','Peliasetukset'))
  attr('pause',tr('Pause (P)','Tauko (P)'))
  attr('prev',tr('Previous pattern','Edellinen kuvio'))
  attr('next',tr('Next pattern','Seuraava kuvio'))
  attr('pattern',tr('Choose a pattern','Valitse kuvio'))
  attr('start',tr('Start game (Space)','Aloita peli (välilyönti)'))
  attr('tempo',tr('Set tempo and practice mode','Valitse tempo ja harjoittelu'))
  attr('help',tr('How to play','Peliohjeet'))
  attr('leaveLab',tr('Close pattern lab','Sulje kuviolabra'))
  attr('labBack',tr('Previous event','Edellinen tapahtuma'))
  attr('labNext',tr('Next event','Seuraava tapahtuma'))
  attr('seek',tr('Beat in the labelled cycle','Isku nimetyssä jaksossa'))
  attr('pad0',tr('Left pad (A)','Vasen alusta (A)'))
  attr('pad1',tr('Right pad (L)','Oikea alusta (L)'))
  syncControls()
  present()
}
function present(){
  if(mode==='jam')return
  const name=patternName()
  setText('name',name)
  setText('notation',p.word)
  $('notation').classList.toggle('long',p.word.length>7)
  root.classList.toggle('packetWord',p.word.length>10)
  setText('bpm',opts.bpm+' BPM')
  $('tempo').disabled=mode!=='home'
  setText('current',patternTitle())
  $('hint').innerHTML=p.hold?(isSmall()?tr('Hold both pads for eight beats','Pidä molemmat pohjassa 8 iskua'):tr('Hold <strong>A</strong> and <strong>L</strong> for eight beats','Pidä <strong>A</strong> ja <strong>L</strong> pohjassa 8 iskua')):
    p.index===5?tr('Catch all three balls together','Ota kaikki kolme kiinni yhtä aikaa'):
    p.events.some(e=>e.mask===3)?(isSmall()?tr('Tap the center for both sides','Saat molemmat kiinni keskeltä'):tr('Press Space to catch both sides','Ota molemmat kiinni välilyönnillä')):
    isSmall()?tr('Tap each side as the ball lands','Napauta puolta, jolle pallo laskeutuu'):
    tr('Press <strong>A</strong> or <strong>L</strong> as each ball lands','Paina <strong>A</strong> tai <strong>L</strong>, kun pallo laskeutuu')
  $('pad0').tabIndex=$('pad1').tabIndex=mode==='play'?0:-1
  $('pad0').disabled=$('pad1').disabled=mode==='lab'
  if(mode==='lab') labUI()
  else if(mode==='play') inGameUI()
  else hud()
}
function hud(){
  const r=mode==='play'?round:null
  setText('score',scoreString(r?.score||0))
  const lives=r?.lives??3
  $('hearts').innerHTML=opts.practice?`<span class="infinite">${tr('Practice','Harjoittelu')} ∞</span>`:[0,1,2].map(n=>heart(n<lives)).join('')
  $('hearts').setAttribute('aria-label',opts.practice?tr('Practice mode','Harjoittelutila'):lives===1?tr('1 life','1 elämä'):lives+' '+tr('lives','elämää'))
}
function inGameUI(){
  hud()
  setText('progress',round.index+' / '+round.notes.length)
  setText('combo',round.combo>=2?round.combo+' × '+tr('combo','sarja'):'')
  if($('meter').childElementCount!==round.notes.length) $('meter').innerHTML='<span></span>'.repeat(round.notes.length)
  let i=0
  for(const a of round.history) if(a.type!=='early') $('meter').children[i++].className=a.hit?'hit':'lost'
  while(i<round.notes.length) $('meter').children[i++].className=''
  cueKey=''
}
function grip(props){
  const bits=props.map(b=>+b.held)
  const key=mode+opts.lang+bits.join('')
  if(key===previousGrip) return
  previousGrip=key
  const lab=mode==='lab'
  $(lab?'labBits':'bits').innerHTML=bits.map((b,i)=>'<span style="--ink:'+stage.inks[i]+'" class="'+(b?'lit':'')+'">'+b+'</span>').join('')
  setText(lab?'labGrip':'grip',stateNames()[macro(bits.reduce((a,b)=>a+b,0),p.count)])
}
function setMode(m){
  if(mode==='jam')jam.pause()
  snd.stop()
  snd.heat=0
  mode=m;root.dataset.mode=m;time=locked=finishIn=seen=delayNum=0;beat=-1
  last=performance.now()
  previousGrip=labValue=cueKey=''
  down.clear();stage.clearFX()
  $('judge').className='';$('judge').textContent=''
  for(let i=0;i<2;i++) $('key'+i).className='key '+(i?'right':'left')
}
function choose(index){
  opts.pattern=typeof index==='string'?index:mod(index,schedules.length)
  p=compile(opts.pattern);slot=0;time=0
  previousGrip=''
  stage.clearFX()
  opts.seed=snd.seed=nextSeed(snd.seed)
  stage.remix(opts.seed)
  if(mode==='home')snd.preview(opts.bpm)
  save()
  present()
}
function nextPattern(){
  return p.generated?generatePattern(p.count,p.word,Math.random,opts):p.index+1
}
function home(){
  hide()
  setMode('home')
  round=null;studyPlay=false;slot=0;p=compile(opts.pattern)
  present()
}
function start(){
  hide()
  setMode('play')
  p=compile(opts.pattern)
  round=new Round(p,opts.bpm,opts.practice)
  present()
  snd.unlock()
  if(p.hold){
    locked=1600
  }else{
    announce(tr('Ready','Valmiina'),'count')
    snd.start(opts.bpm)
    snd.ping(587,.21,.076,'triangle')
  }
}
function announce(s,css='pop'){
  const a=$('judge')
  a.className=''
  a.innerHTML=s
  void a.offsetWidth
  a.className=css
}
function feedback(now){
  if(seen===round.history.length) return
  while(seen<round.history.length){
    const event=round.history[seen++]
    const {type,hit,note,points}=event
    if(hit) {
      stage.flash(note.mask,true,now,stage.inks[note.ids[0]])
      snd.play(note.ids,event.combo,type==='perfect',note.mask)
      announce((type==='perfect'?tr('Perfect!','Täydellinen!'):tr('Good!','Hyvä!'))+'<small>+'+points+'</small>',type==='perfect'?'pop':'pop good')
    }else{
      stage.flash(note.mask,false,now)
      snd.miss()
      const why=type==='early'?tr('Too early','Liian aikaisin'):type==='wrong'?tr('Wrong side','Väärä puoli'):p.hold?tr('Hold both','Pidä molemmat'):tr('Miss','Ohi')
      announce(why,'pop bad')
    }
  }
  inGameUI()
  if(round.ended) finishIn=670
}
function cue(){
  const n=round.ended?null:round.next
  const both=n?.mask===3
  const pending=n?.mask&~round.pressed
  const dt=n?n.t-time:0
  const ready=n && (p.hold||dt<=round.tolerance)
  const state=p.hold? (downMask()===3?'hold':'down') : !n?'done':ready?'now':dt>1.45?'wait':'next'
  const key=state+pending+isSmall()+round.index
  if(cueKey!==key){
    cueKey=key
    $('both').hidden=!both
    $('cue').hidden=!!both
    setText('nextCaption',!n?'':p.hold?tr('Hold','Pidä'):ready?tr('Catch!','Nyt!'):state==='wait'?tr('Wait','Odota'):tr('Next','Seuraava'))
    setText('cue',!n?'':pending===1?tr('Left','Vasen'):tr('Right','Oikea'))
    setText('both',p.hold?tr('Hold both','Pidä pohjassa'):pending===3?tr('Both','Molemmat'):pending===1?tr('Left','Vasen'):tr('Right','Oikea'))
    setText('cueGuide',!n?'':!ready?tr('Wait for gold','Odota kultaista valoa'):both?(isSmall()?tr('Two pads or the center button','Molemmat alustat tai keskipainike'):
      tr('A + L or Space','A + L tai välilyönti')):isSmall()?tr('Tap the lit pad','Napauta hohtavaa alustaa'):pending===1?tr('Press A','Paina A'):tr('Press L','Paina L'))
  }
}
function advance(dt,now){
  if(round.ended) {
    if(finishIn>0 && (finishIn-=dt)<=0) finish()
    return
  }
  if(locked>0){
    locked-=dt
    const n=Math.ceil(locked/800)
    if(n>0 && delayNum!==n){delayNum=n;announce(String(n),'count');snd.ping(440,.15,.06)}
    if(locked<=0) {
      delayNum=0;snd.ping(880,.12,.08);round.tick(time,downMask())
      snd.start(opts.bpm,{beat:time})
    }
    return
  }
  time+=dt/round.step
  round.tick(time,downMask())
  if(beat!==Math.floor(time+(p.hold?0:.5))){
    beat=Math.floor(time+(p.hold?0:.5))
    snd.click(beat)
  }
  feedback(now)
}
function frame(now) {
  const dt=Math.max(0,now-last)
  last=now
  if(mode==='jam'){
    if(!document.hidden)jam.frame(now)
    requestAnimationFrame(frame)
    return
  }
  if(!modal.open && !document.hidden){
    clock+=Math.min(dt,100)*.001
    if(mode==='play'){
      if(dt>800 && !round.ended) pause()
      else advance(dt,now)
      cue()
    }
    if(mode==='lab' && studyPlay) time=mod(time+dt*opts.bpm/60000,p.cycle)
    const due=[0,0], mask=downMask()
    if(mode==='play' && !round.ended && round.next){
      const diff=round.next.t-time
      for(let i=0;i<2;i++) if(round.next.mask&(1<<i)){
        due[i]=p.hold?1:diff<=round.tolerance?1:0
      }
    }
    for (let i=0;i<2;i++) {
      $('key'+i).classList.toggle('ready',due[i]>.01)
      $('key'+i).classList.toggle('on',!!(mask&(1<<i)))
    }
    const props=stage.draw({p,mode,t:time,clock,now,due,down:mask,reduced:media.matches,paths:opts.paths})
    if(mode!=='home') grip(props)
    if(mode==='lab') refreshTime()
  }
  requestAnimationFrame(frame)
}
function hit(key,mask){
  if(down.has(key)||modal.open||mode==='lab'||mode==='jam')return
  const now=performance.now()
  down.set(key,mask)
  if(mode==='home'){
    stage.flash(mask,true,now)
    snd.play([mask-1],1,false)
    return
  }
  if(round.ended || locked>0) return
  const current=time+clamp(now-last,0,70)/round.step
  if(p.hold) round.tick(current,downMask())
  else round.input(current,mask)
  feedback(now)
}
function release(key){
  if(!down.has(key)) return
  down.delete(key)
  if(mode==='play'&&p.hold&&!modal.open&&!round.ended&&locked<=0){
    const now=performance.now()
    round.tick(time+clamp(now-last,0,70)/round.step,downMask())
    feedback(now)
  }
}
function pause(){
  if(mode==='play'&&!round.ended&&!modal.open)show('pause')
}
function resume(){
  hide()
  if(round && !round.ended){locked=1600;delayNum=0;round.holding=0}
}
function finish(){
  snd.stop()
  const key=scoreKey()
  const old=opts.scores[key]||{best:0,clear:false}
  round.isBest=!opts.practice&&round.score>old.best
  if(!opts.practice){
    opts.scores[key]={best:Math.max(round.score,old.best),clear:round.cleared||old.clear}
    save()
  }
  snd.finish(round.cleared)
  show('result')
}
function enterLab(){
  hide()
  setMode('lab')
  slot=0
  studyPlay=true
  p=compile(opts.pattern)
  present()
  snd.start(opts.bpm,{scene:'lab'})
}
function labUI(){
  $('labTitle').innerHTML=patternTitle()+' '+icon('down')
  attr('labTitle',tr('Choose a pattern','Valitse kuvio'))
  $('seek').max=p.cycle*100
  $('track').innerHTML=p.stats.segments.map(s=>'<span style="width:'+(s.r-s.l)*100/p.cycle+'%;background:'+macroColors[macro(s.q,p.count)]+'"></span>').join('')
  $('metrics').innerHTML=stateNames().map((name,i)=>`<span><i style="background:${macroColors[i]}"></i>${name} ${pct(p.stats.shares[i])}</span>`).join('')
  $('dwell').disabled=p.index!==0
  setText('dwell',tr('Dwell ','Pito ')+pct(p.ratio))
  attr('dwell',p.index===0?tr('Change dwell ratio','Vaihda pitoaikaa'):tr('Fixed in this pattern','Tässä kuviossa kiinteä'))
  refreshToggle()
  labValue=''
  refreshTime()
}
function refreshTime(){
  const key=Math.round(time*100)
  if(labValue===key) return
  labValue=key
  $('seek').value=key
  setText('labTime',timeString(time)+' / '+p.cycle)
}
function refreshToggle(){
  $('labToggle').innerHTML=icon(studyPlay?'pause':'play')
  attr('labToggle',studyPlay?tr('Pause','Pysäytä'):tr('Play','Toista'))
}
function stepLab(dir){
  studyPlay=false
  snd.stop()
  const steps=[...new Set([...p.stats.segments.map(s=>s.l),...p.actions.map(a=>a.beat)])].sort((a,b)=>a-b)
  time=dir===1?steps.find(x=>x>time+.0001)??steps[0]:steps.findLast(x=>x<time-.0001)??steps.at(-1)
  refreshToggle()
}
$('seek').addEventListener('input',()=>{
  studyPlay=false
  snd.stop()
  time=Number($('seek').value)/100
  refreshToggle();refreshTime()
})


// Menu controls are native buttons. The dialog owns focus and freezes time.
const button=(act,txt,cls='blue')=>`<button data-act="${act}" class="${cls}">${txt}</button>`
const toggle=(key,val)=>`<button class="toggle" aria-pressed="${val}" data-act="${key}">${val?tr('On','Päällä'):tr('Off','Pois')}</button>`
const group=(key,values,selected,label,labels)=>'<div class="seg"'+(label?' role="group" aria-label="'+label+'"':'')+'>'+values.map((x,i)=>`<button data-act="${key}-${x}" class="${selected===x?'selected':''}" aria-pressed="${selected===x}">${labels?.[i]??String(x).toUpperCase()}</button>`).join('')+'</div>'
const line=(label,control,help='')=>`<div class="line"><span>${label}${help?'<small>'+help+'</small>':''}</span>${control}</div>`
function tuning(){
  const label=tr('Equal steps per octave','Sävelaskelia oktaavissa')
  return line(tr('Tuning','Viritys'),group('edo',tunings,opts.edo,label),label)
}
const footer=(...items)=>'<footer>'+items.join('')+'</footer>'
function hide(){
  if(modal.open) modal.close()
  screen=returnTo=''
  last=performance.now()
  down.clear()
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
}
function show(next,via=''){
  if(mode==='play'||mode==='lab')snd.stop()
  const pos=screen===next?panel.scrollTop:0
  screen=next
  returnTo=via
  down.clear()
  const back=button('back',tr('Back','Takaisin'),'textBtn')
  const ok=button('back',tr('Done','Valmis'),'gold')
  const retry=button('start',tr('Retry','Uudelleen'),'gold')
  const quit=button('home',tr('Main menu','Päävalikko'),'textBtn')
  let head,body
  if(screen==='options'){
    head=tr('Settings','Asetukset')
    body=line(tr('Tempo · BPM','Tempo · BPM'),group('bpm',allowedBpm,opts.bpm))
      +line(tr('Practice','Harjoittelu'),toggle('practice',opts.practice),tr('Unlimited lives, unranked','Rajattomat elämät, ei ennätystä'))
      +line(tr('Flight paths','Lentoradat'),toggle('paths',opts.paths))
      +line(tr('Sound','Äänet'),toggle('sound',opts.sound))
      +line(tr('Accompaniment','Säestys'),toggle('backing',opts.backing))
      +tuning()
      +line(tr('Instruments','Soittimet'),button('jam-mix',tr('Mix','Miksaus'),'textBtn'))
      +line(tr('Language','Kieli'),group('lang',['en','fi'],opts.lang))
      +footer(ok)
  }else if(screen==='mix'){
    head=tr('Mixer','Mikseri')
    body=(mode==='jam'?line(tr('Tempo','Tempo'),'<div class="mixTempo">'+button('jam-slower','−','tile')+'<output id="mixBpm">'+jam.bpm+' BPM</output>'+button('jam-faster','+','tile')+'</div>'):'')
    if(mode==='jam')body+=`<input id="jamSpeed" type="range" min="45" max="180" value="${jam.bpm}" aria-label="BPM">`
    body+=tuning()
    body+=`<div class="offsetLabel">${tr('Djembe offset in BPM','Djemben tempoero (BPM)')}</div><div class="seg offsets">${[-2,-1,0,1,2,7].map(x=>`<button data-act="offset-${x}" aria-pressed="${x===snd.offset}" class="${x===snd.offset?'selected':''}">${x>0?'+':''}${x}</button>`).join('')}</div>`
    body+=['Kantele','Handpan','Djembe'].map((name,i)=>`<label class="line mixLine">${name}<input type="range" min="0" max="100" step="1" value="${Math.round(100*snd.mix[i])}" data-volume="${i}"></label>`).join('')
    body+=`<p class="tiny">${tr('Hands and Objects use ten releases per bar. Kantele plays the left hand, handpan the right. At 120 BPM the bar lasts two seconds. Chords and scales change independently. Choose 24 steps for quarter tones.','Kädet ja Esineet sisältävät kymmenen irrotusta tahdissa. Kantele soittaa vasenta kättä ja handpan oikeaa. Tempolla 120 BPM tahti kestää kaksi sekuntia. Soinnut ja asteikot vaihtuvat toisistaan riippumatta. Saat neljäsosa-askeleet valitsemalla 24.')}</p>`
    body+=`<p class="tiny">${tr('Echo plays a call, then leaves one bar for your reply. Match all three instruments with no extra taps. A failed phrase repeats.','Kaiku soittaa fraasin ja jättää yhden tahdin vastauksellesi. Toista kuulemasi oikeilla soittimilla ilman ylimääräisiä iskuja. Voit yrittää samaa fraasia uudestaan.')}</p>`+footer(ok)
  }else if(screen==='tour'){
    head=tr('Grip tour','Otekierros')
    body=puzzle.render(tr)
  }else if(screen==='patterns'){
    head=tr('Patterns','Kuviot')
    const filter=(key,label,values,labels)=>line(label,group(key,values,opts[key],label,labels))
    const toggleLabels=tr(['Any','Yes','No'],['Arvo','Kyllä','Ei'])
    const balls=tr('Balls','Palloja')
    body='<div class="generator">'+line(balls,group('balls',ballCounts,selectedCount,balls))
      +filter('timing',tr('Timing','Rytmi'),timings,tr(['Any','Async','Sync','Hybrid'],['Arvo','Vuoroin','Yhdessä','Hybridi']))
      +filter('holds',tr('Holds','Pidot'),switches,toggleLabels)
      +filter('multiplex',tr('Multiplex','Moniheitto'),switches,toggleLabels)
      +'<p class="tiny">'+tr('A 2 stays in hand. A multiplex throws several balls from one hand.','Kakkonen jää käteen. Moniheitossa samasta kädestä lähtee useita palloja.')+'</p>'
      +button('generate',icon('dice')+tr('Generate pattern','Luo kuvio'),'gold')
      +'<div class="drills">'+button('hold-all',tr('Hold all ','Pidä kaikki ')+selectedCount)
      +button('flash-hold',tr('Flash & hold','Heitä ja pidä'))+'</div></div>'
    const basics=siteswaps.filter(([count,word])=>count===selectedCount&&!schedules.some(s=>s.word===word))
    body+='<details class="basics"><summary>'+tr('Basic siteswaps','Peruskuviot')+' · '+selectedCount+tr(' balls',' palloa')+'</summary><div>'+
      basics.map(([,word])=>button('basic-'+word,word,word===p.word?'gold':'blue')).join('')+'</div></details>'
    body+='<div class="choices">'+schedules.map(({word},i)=>{
      const rec=opts.scores[i+'_'+opts.bpm]
      return `<button class="row ${word.length>7?'wideWord':''} ${p.index===i?'active':''}" aria-pressed="${p.index===i}" data-act="pattern-${i}"><span>${names()[i]}${rec?.clear?icon('check'):''}</span><span>${word}</span></button>`
    }).join('')+'</div>'
    const best=opts.scores[scoreKey()]?.best
    body+='<p class="tiny">'+tr('A check marks each pattern you’ve cleared at ','Merkki kertoo läpäisystä tempolla ')+opts.bpm+' BPM.</p>'
    if(best)body+='<p class="tiny">'+patternTitle()+tr(' best ',' ennätys ')+scoreString(best)+'</p>'
    if(mode==='home')body+=footer(button('lab',icon('lab')+tr('Pattern lab','Kuviolabra')),back)
    else body+=footer(ok)
  }else if(screen==='help'){
    head=tr('How to play','Peliohjeet')
    body=tr(`<ol><li>Tap the <strong>left or right half</strong> when a ball lands. On a keyboard use <strong>A</strong> or <strong>L</strong>. The pad turns gold when you can catch.</li>
      <li>The pad throws automatically. Each miss costs a heart. Fill the strip before losing all three.</li>
      <li>One tap catches every ball arriving on that side. For <strong>both sides</strong>, tap both pads, use the center button or press Space.</li></ol>
      <p>Choose 3 to 7 balls. Async alternates hands, Sync pairs them and Hybrid mixes both. Combine holds and multiplex throws with any timing. Press G for another pattern or V to keep the throws and remix the music and scenery. Generated throwing rounds give you 24 chances to catch.</p>
      <p>In <strong>Full hold</strong>, keep both pads down for eight beats. Timing and consecutive catches earn extra points.</p>
      <h3>Grip states</h3><p>Each digit follows one ball by color. <strong>1</strong> means held, <strong>0</strong> means free. The digits show the scheduled pattern, even after a miss.</p>
      <p class="tiny">P or Esc pauses. Press M for sound. Adjust tempo or turn on unlimited lives in Settings.</p>`,
    `<ol><li>Napauta <strong>vasenta tai oikeaa puolta</strong>, kun pallo laskeutuu. Näppäimet ovat <strong>A</strong> ja <strong>L</strong>. Alusta hohtaa kultaisena, kun voit ottaa kopin.</li>
      <li>Alusta heittää automaattisesti. Huti vie sydämen. Täytä palkki ennen kuin menetät kaikki kolme.</li>
      <li>Samalle puolelle tulevat pallot saa kiinni yhdellä painalluksella. Kun palloja tulee <strong>molemmille puolille</strong>, käytä kahta sormea, keskipainiketta tai välilyöntiä.</li></ol>
      <p>Valitse 3–7 palloa. Kädet heittävät vuorotellen, yhtä aikaa tai hybridissä molemmilla tavoilla. Voit yhdistää pitoja ja moniheittoja kaikkiin rytmeihin. G luo uuden kuvion. V vaihtaa musiikin ja maiseman, mutta säilyttää heitot. Generaattorin heittokuvioissa on 24 koppia kierroksella.</p>
      <p>Kuviossa <strong>Täysi ote</strong> pidä molemmat pohjassa kahdeksan iskua. Tarkkuus ja peräkkäiset kopit tuovat lisäpisteitä.</p>
      <h3>Otetilat</h3><p>Jokaisella pallolla on oma värinsä. <strong>1</strong> merkitsee otetta, <strong>0</strong> vapaata palloa. Luvut seuraavat kuviota myös hudin jälkeen.</p>
      <p class="tiny">P tai Esc pysäyttää pelin. M vaihtaa ääniasetusta. Voit valita tempon ja rajattomat elämät asetuksista.</p>`)
    body+=mode==='play'?footer(back):footer(ok,button('options',tr('Settings','Asetukset'),'textBtn'))
    body+=`<p class="credits">пюn27 · <a target="_blank" rel="noopener noreferrer" href="${source}">${tr('Grip Algebra analysis','Otealgebran analyysi')}</a></p>`
  }else if(screen==='pause'){
    head=tr('Paused','Tauko')
    body=`<div class="resumeInfo">${patternTitle()} · ${opts.bpm} BPM<br>${round.index} / ${round.notes.length}</div>`+
      footer(button('resume',tr('Resume','Jatka'),'gold'),button('start',tr('Restart','Alusta')),button('help',tr('How to play','Peliohjeet'),'textBtn'),quit)
  }else if(screen==='result'){
    head=round.cleared?(opts.practice?tr('Practice done','Harjoitus valmis'):tr('Pattern clear!','Kuvio läpi!')):tr('Game over','Peli ohi')
    const mean=round.errors.length?Math.round(round.errors.reduce((a,b)=>a+Math.abs(b),0)/round.errors.length):null
    const best=opts.scores[scoreKey()]?.best||0
    body=`<p class="sub">${patternTitle()} · ${opts.bpm} BPM</p>
      <div class="result">${scoreString(round.score)}</div>
      <div class="best">${opts.practice?tr('Practice','Harjoitus'):round.isBest?tr('New best!','Uusi ennätys!'):tr('Best ','Ennätys ')+scoreString(best)}</div>
      <div class="statGrid"><div><b>${round.perfect}</b>${tr('Perfect','Täydelliset')}</div><div><b>${round.good}</b>${tr('Good','Hyvät')}</div><div><b>${round.missed}</b>${tr('Misses','Hudit')}</div></div>
      <p class="roundDetails">${tr('Best streak','Pisin sarja')} ${round.bestCombo}${mean!==null?' · '+tr('Mean timing error','Keskipoikkeama')+' '+mean+' ms':''}</p>`
    if(!round.cleared) body+='<p class="roundDetails">'+(p.hold?tr('Hold Space or both pads continuously.','Pidä välilyönti tai molemmat alustat pohjassa.'):tr('Try a slower tempo or practice with unlimited lives.','Kokeile hitaampaa tempoa tai rajattomia elämiä.'))+'</p>'
    body+=round.cleared?footer(button('continue',tr('Next pattern','Seuraava'),'gold'),button('start',tr('Replay','Uudestaan')),quit):
      footer(retry,button('easy',tr('Practice','Harjoittele')),quit)
  }else if(screen==='labInfo'){
    head=tr('Pattern lab','Kuviolabra')
    const s=p.stats
    const max=Math.max(0,...s.spans)
    body=tr(`<p>The word <strong>${p.word}</strong> repeats every ${p.period} beat${p.period===1?'':'s'}. Tracking each ball and pad gives a <strong>${p.cycle}-beat cycle</strong>.</p>
      <h3>Read the strip</h3>
      <p>Each colored digit follows a ball. A held ball is <strong>1</strong>. Blue means all free, amber means mixed, and green means all held. Percentages measure time in the cycle.</p>
      <p class="tiny">Step by event or drag the marker. In Cascade, change dwell to adjust how long each ball stays held.</p>
      <h3>All free</h3>
      <p>${s.spans.length===0?'At least one ball stays held throughout the cycle.':'Gaps per cycle · '+s.spans.length+'. The longest lasts '+timeString(max*60/opts.bpm)+' s at '+opts.bpm+' BPM.'}</p>
      <p class="tiny">A 2 stays on its pad. A 2x crosses. Brackets group one hand’s actions, parentheses pair the hands and ! skips the spacer beat. Heights a, b and c mean 10, 11 and 12.</p>
      <p class="tiny">The reference beat is 0.40 s (150 BPM). Flight lasts the throw height minus twice the dwell ratio, in beats. Vertical distances are scaled for play.</p>`,
      `<p>Kuvio <strong>${p.word}</strong> toistuu ${p.period} iskun välein. Kun seuraat jokaista palloa ja alustaa, jakso on <strong>${p.cycle} iskua</strong>.</p>
      <h3>Aikajana</h3>
      <p>Kukin värillinen numero vastaa yhtä palloa. <strong>1</strong> tarkoittaa otetta. Sinisellä kaikki ovat irti, keltaisella osa on otteessa ja vihreällä kaikki ovat otteessa. Prosentit kertovat osuuden jakson kestosta.</p>
      <p class="tiny">Etene tapahtuma kerrallaan tai vedä osoitinta. Kaskadissa voit myös muuttaa pitoaikaa.</p>
      <h3>Kaikki irti</h3>
      <p>${s.spans.length===0?'Ainakin yksi pallo pysyy otteessa koko jakson ajan.':'Jakson aikana kaikki pallot ovat irti '+s.spans.length+' '+(s.spans.length===1?'kerran':'kertaa')+'. Pisin väli on '+timeString(max*60/opts.bpm)+' s tempolla '+opts.bpm+' BPM.'}</p>
      <p class="tiny">2 pysyy otteessa, 2x vaihtaa puolta. Hakasulkeet kokoavat yhden käden toiminnot ja kaarisulkeet molempien käsien toiminnot. Huutomerkki jättää väli-iskun pois. Kirjaimet a, b ja c tarkoittavat korkeuksia 10, 11 ja 12.</p>
      <p class="tiny">Viiteisku on 0,40 s (150 BPM). Lentoaika iskuina on heiton korkeus vähennettynä kaksinkertaisella pitosuhteella. Korkeudet on sovitettu ruudulle.</p>`)
    body+=footer(ok)+`<p class="credits">пюn27 · <a target="_blank" rel="noopener noreferrer" href="${source}">Grip Algebra</a></p>`
  }
  modal.classList.toggle('tourModal',screen==='tour')
  panel.innerHTML=`<h2 id="modalHeading">${head}</h2><button class="tile close" aria-label="${tr('Close','Sulje')}" data-act="back">${icon('close')}</button>`+body
  if(!modal.open)modal.showModal()
  panel.scrollTop=pos
  panel.querySelector('.gold,.active,.close')?.focus({preventScroll:true})
}
function back(){
  if(returnTo){const via=returnTo;show(via,via==='help'&&mode==='play'?'pause':'');return}
  if(screen==='pause')resume()
  else if(screen==='result')home()
  else {
    hide()
    if(mode==='lab'&&studyPlay)snd.start(opts.bpm,{beat:time,scene:'lab'})
  }
}
function toggleSound(){
  opts.sound=!opts.sound;snd.enabled=opts.sound
  if(opts.sound){snd.unlock();snd.menu()}
  save();syncControls()
  if(screen==='options') show(screen,returnTo)
}
async function fullscreen(){
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement){
      if(document.exitFullscreen) await document.exitFullscreen()
      else document.webkitExitFullscreen()
    }else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    else document.documentElement.webkitRequestFullscreen()
  }catch{
    $('full').hidden=true
  }
}
function action(cmd){
  if(!cmd)return
  snd.unlock()
  if(cmd==='jam'){
    setMode('jam')
    getMusicTitle()
    jam.open()
    return
  }
  if(cmd==='jam-mix'){show('mix',screen);return}
  if(cmd.startsWith('edo-')){
    const edo=Number(cmd.slice(4))
    if(!tunings.includes(edo))return
    opts.edo=edo
    if(mode==='jam')jam.tune(edo)
    else {
      snd.edo=edo
      snd.audition()
    }
    save()
    show(screen,returnTo)
    panel.querySelector('[data-act="'+cmd+'"]').focus({preventScroll:true})
    return
  }
  if(cmd.startsWith('offset-')){
    opts.offset=Number(cmd.slice(7))
    snd.setOffset(opts.offset);save()
    panel.querySelectorAll('.offsets button').forEach(el=>{
      el.classList.toggle('selected',el.dataset.act===cmd)
      el.setAttribute('aria-pressed',String(el.dataset.act===cmd))
    })
    if(mode==='jam')jam.sync()
    return
  }
  if(cmd==='jam-faster'||cmd==='jam-slower'){
    changeSpeed(clamp(jam.bpm+(cmd==='jam-faster'?1:-1),45,180))
    return
  }
  if(cmd.startsWith('jam-')){jam.handle(cmd);return}
  if(cmd==='tour'){show('tour');return}
  if(cmd.startsWith('tour-')){
    puzzle.act(cmd)
    show('tour')
    const btn=panel.querySelector('[data-act="'+cmd+'"]')
    if(btn && !btn.disabled)btn.focus({preventScroll:true})
    return
  }
  if(mode!=='jam'&&!['sound','start','resume','continue','remix','generate','next','prev'].includes(cmd)) snd.menu()
  if(cmd==='sound')toggleSound()
  else if(cmd==='options'){
    show('options',screen)
  }
  else if(cmd==='fullscreen')fullscreen()
  else if(cmd==='remix')choose(p.index)
  else if(cmd==='prev')choose(p.generated?schedules.length-1:p.index-1)
  else if(cmd==='next')choose(nextPattern())
  else if(cmd==='patterns')show('patterns')
  else if(/^(balls|timing|holds|multiplex)-/.test(cmd)){
    const [key,value]=cmd.split('-')
    if(key==='balls')selectedCount=Number(value)
    else {opts[key]=value;save()}
    show('patterns')
    panel.querySelector('[data-act="'+cmd+'"]').focus({preventScroll:true})
  }
  else if(['generate','hold-all','flash-hold'].includes(cmd)||cmd.startsWith('pattern-')||cmd.startsWith('basic-')){
    const selection=cmd.startsWith('basic-')?cmd.slice(6):
      cmd==='generate'?generatePattern(selectedCount,p.word,Math.random,opts):
      cmd.startsWith('pattern-')?Number(cmd.split('-')[1]):holdPattern(selectedCount,cmd==='flash-hold')
    hide();choose(selection)
    if(studyPlay&&mode==='lab')snd.start(opts.bpm,{scene:'lab'})
  }
  else if(cmd==='lab')enterLab()
  else if(cmd==='labInfo')show('labInfo')
  else if(cmd==='labBack'||cmd==='labNext')stepLab(cmd==='labNext'?1:-1)
  else if(cmd==='labToggle'){
    studyPlay=!studyPlay;refreshToggle()
    if(studyPlay)snd.start(opts.bpm,{beat:time,scene:'lab'})
    else snd.stop()
  }
  else if(cmd==='dwell'){slot=(slot+1)%dwellSweep.length;p=compile(0,dwellSweep[slot]);labUI()}
  else if(cmd==='help')show('help',screen)
  else if(cmd==='home') home()
  else if(cmd==='start') start()
  else if(cmd==='pause') pause()
  else if(cmd==='resume')resume()
  else if(cmd==='continue'){choose(nextPattern());start()}
  else if(cmd==='easy'){opts.practice=true;save();start()}
  else if(cmd==='back')back()
  else if(screen==='options'){
    if(cmd.startsWith('bpm-'))opts.bpm=Number(cmd.split('-')[1])
    else if(cmd.startsWith('lang-'))opts.lang=cmd.split('-')[1]
    else if(cmd==='paths'||cmd==='practice')opts[cmd]=!opts[cmd]
    else if(cmd==='backing')snd.backing=opts.backing=!opts.backing
    save();ui();show('options',returnTo)
    panel.querySelector('[data-act="'+cmd+'"]')?.focus({preventScroll:true})
  }
}
function changeSpeed(value){
  if(value===jam.bpm)return
  const playing=!jam.paused
  jam.pause()
  opts.jamBpm=jam.bpm=value
  setText('mixBpm',jam.bpm+' BPM')
  $('jamSpeed').value=value
  save()
  if(playing)jam.transport()
  else jam.sync()
}
function getMusicTitle(){
  $('session').setAttribute('aria-label',tr('Sound play','Soittopeli'))
}
panel.addEventListener('change',e=>{
  if(e.target.id==='jamSpeed')changeSpeed(+e.target.value)
})
panel.addEventListener('input',e=>{
  if(e.target.id==='jamSpeed')setText('mixBpm',e.target.value+' BPM')
  if(e.target.matches('[data-volume]')){
    snd.volume(+e.target.dataset.volume,+e.target.value/100)
    save()
  }
})
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]')
  if(btn&&!btn.disabled) {action(btn.dataset.act);if(e.detail)btn.blur()}
  if(e.target===modal)back()
})
modal.addEventListener('cancel',e=>{e.preventDefault();back()})
document.addEventListener('pointerdown',e=>{
  if(e.button!==0||modal.open)return
  const pad=e.target.closest('[data-lane]')
  if(!pad||pad.disabled)return
  e.preventDefault()
  pad.setPointerCapture?.(e.pointerId)
  snd.unlock()
  hit(e.pointerId,Number(pad.dataset.lane))
})
for(const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,e=>release(e.pointerId))
root.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  const code=e.code
  if(modal.open) {
    if(screen==='tour'){
      if(/^Digit[1-5]$/.test(code)){e.preventDefault();action('tour-flip-'+(Number(code.at(-1))-1))}
      if(['Backspace','KeyZ'].includes(code)){e.preventDefault();action('tour-undo')}
    }
    if(code==='KeyP'&&screen==='pause'){e.preventDefault();resume()}
    if(code==='Space' && ['pause','result'].includes(screen)&&document.activeElement?.classList.contains('close')){
      e.preventDefault()
      if(screen==='pause')resume()
      else start()
    }
    return
  }
  const keyAction=document.activeElement?.dataset?.act
  if((code==='Enter'||code==='Space')&&keyAction)return
  if(e.target===$('seek')&&['ArrowLeft','ArrowRight'].includes(code))return
  const take=act=>{e.preventDefault();action(act)}
  if(code==='KeyM')return take('sound')
  if(code==='KeyF'&&hasFull)return take('fullscreen')
  if(mode==='jam'){
    if(code==='Escape')return take('home')
    if(code==='KeyP')return take('jam-pause')
    if(code==='KeyR'&&jam.type==='jam')return take('jam-rec')
    const voice=['KeyA','KeyL','Space'].indexOf(code)
    if(voice>=0){e.preventDefault();jam.tap(voice)}
    return
  }
  if(code==='Escape'||code==='KeyP'){
    if(mode==='play')take('pause')
    if(mode==='lab')take('home')
    return
  }
  if(mode==='lab'){
    if(code==='Space')take('labToggle')
    else if(code==='ArrowLeft')take('labBack')
    else if(code==='ArrowRight')take('labNext')
    return
  }
  if(mode==='home'){
    if(code==='KeyV')return take('remix')
    if(code==='KeyG')return take('generate')
    if(code==='KeyJ')return take('jam')
    if(['Space','Enter'].includes(code))return take('start')
    if(code==='ArrowLeft'||code==='ArrowRight')return take(code==='ArrowLeft'?'prev':'next')
  }
  const mask=code==='KeyA'||code==='ArrowLeft'?1:code==='KeyL'||code==='ArrowRight'?2:
    code==='Space'&&mode==='play'&&round.next?.mask===3?3:
    code==='Enter'&&document.activeElement?.dataset.lane?Number(document.activeElement.dataset.lane):0
  if(!mask)return
  e.preventDefault()
  snd.unlock()
  hit(code,mask)
})
document.addEventListener('keyup',e=>release(e.code))
function onInactive(){
  down.clear();pause()
  if(mode==='jam')jam.pause()
  if(mode==='lab'&&studyPlay){studyPlay=false;refreshToggle();snd.stop()}
  if(mode==='play'&&round?.ended)snd.stop()
}
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)onInactive()})
window.addEventListener('blur',onInactive)
window.addEventListener('resize',()=>{stage.resize();present()})
document.addEventListener('fullscreenchange',syncControls)
document.addEventListener('webkitfullscreenchange',syncControls)
coarse.addEventListener?.('change',present)
ui()
requestAnimationFrame(frame)
