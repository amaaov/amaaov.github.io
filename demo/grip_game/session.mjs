import {scoreBar, Echo, harmony,totalCalls,callFor} from './composition.mjs'
import {nextSeed} from './variation.mjs'
import {art} from './instruments.mjs'
import {icon} from './icons.mjs'
const colors=['#ffda57','#5cf0d9','#ff887d']
const get=id=>document.getElementById(id)
const btn=(id,act,symbol,label)=>`<button class="tile" id="${id}" data-act="${act}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`
const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const press=(el,on)=>{if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on))}
export class Session{
  constructor(snd,opts,tr,save){
    Object.assign(this,{snd,opts,tr,save})
    this.seed=snd.seed
    this.loop=[]
    this.echo=new Echo()
    this.type='jam'
    this.record=false
    this.beat=0
    this.paused=true
    this.bpm=opts.jamBpm
    this.flash=[-1e4,-1e4,-1e4]
    this.count=[0,0,0]
    this.user=[]
    this.groove=''
    this.stage=get('session')
    this.stage.addEventListener('pointerdown',e=>{
      const pad=e.target.closest('[data-voice]')
      if(!pad||e.button!==0)return
      e.preventDefault()
      this.tap(+pad.dataset.voice)
    })
    this.stage.addEventListener('click',e=>{
      const pad=e.target.closest('[data-voice]')
      if(pad&&e.detail===0)this.tap(+pad.dataset.voice)
    })
  }
  open(type='jam'){
    const {tr,snd}=this
    this.seed=nextSeed(this.seed)
    this.type=type
    this.stage.innerHTML=`<header class="jamHead">
      <div class="jamLogo">${icon('music')}${tr('Sound play','Soittopeli')}</div>
      <div class="jamTabs">
        <button data-act="jam-free" id="jamFree">${tr('Free play','Vapaa soitto')}</button>
        <button data-act="jam-echo" id="jamEcho">${tr('Echo','Kaiku')}</button>
      </div>
      <div class="jamTools">
        ${btn('jamSound','sound','sound',tr('Mute','Mykistä'))}
        ${btn('jamPlay','jam-pause','pause',tr('Pause','Tauko'))}
        ${btn('jamExit','home','close',tr('Exit','Poistu'))}
      </div></header>
      <div class="jamBody">
        <div class="jamStatus">
          <div class="jamRead"><span id="jamStatus"></span><span id="jamInfo"></span></div>
          <div class="jamHarmony"><span id="jamChord"></span><button data-act="jam-mix" id="jamMix">${icon('mix')}<span id="jamRate"></span></button></div>
        </div>
        <div class="sheet"><canvas id="sheet" aria-hidden="true"></canvas></div>
        <div class="jamActions">
          <div class="jamSwitch">${[['flow',tr('Drift','Virta')],['H',tr('Hands','Kädet')],['O',tr('Objects','Esineet')]].map(([k,v])=>`<button id="arr${k}" data-act="jam-style-${k}">${v}</button>`).join('')}</div>
          <div id="jamLoop">
            <button data-act="jam-rec" id="jamRec"><i></i>${tr('Loop','Luuppi')}</button>
            <button data-act="jam-clear" id="jamClear">${tr('Clear','Tyhjennä')}</button>
          </div>
          <div id="jamWins"></div>
        </div>
        <div class="jamPads">${['Kantele','Handpan','Djembe'].map((name,v)=>`<button data-voice="${v}" class="playPad" style="--v:${colors[v]}" aria-keyshortcuts="${['A','L','Space'][v]}">${art[v]}<span>${name}</span><kbd>${['A','L',tr('Space','Väli')][v]}</kbd></button>`).join('')}</div>
        <div class="jamHint" id="jamHint"></div>
      </div>`
    this.pads=Array.from(this.stage.querySelectorAll('.playPad'))
    this.canvas=get('sheet')
    this.ctx=this.canvas.getContext('2d')
    this.beat=0;this.record=false;this.user=[];this.groove=''
    this.echo=new Echo(this.seed,this.snd.edo)
    this.sync()
    this.transport()
  }
  sync(){
    if(!get('jamPlay'))return
    const {tr,snd}=this, challenge=this.type==='echo'
    press(get('jamEcho'),challenge);press(get('jamFree'),!challenge)
    for(const k of ['flow','H','O'])press(get('arr'+k),k===snd.style)
    get('jamLoop').hidden=challenge;get('jamWins').hidden=!challenge
    get('jamSound').innerHTML=icon(snd.enabled?'sound':'mute')
    get('jamPlay').innerHTML=icon(this.paused?'play':'pause')
    for(const [id,title] of [['jamPlay',this.paused?tr('Play','Soita'):tr('Pause','Tauko')],['jamSound',snd.enabled?tr('Mute','Mykistä'):tr('Enable sound','Äänet päälle')],['jamMix',tr('Mix and tempo','Miksaus ja tempo')]]){
      get(id).title=title;get(id).setAttribute('aria-label',title)
    }
    press(get('jamRec'),this.record)
    get('jamClear').disabled=!this.loop.length
    text(get('jamRate'),this.bpm+(snd.offset?' / '+(this.bpm+snd.offset):'')+' BPM')
  }
  tune(edo){
    const playing=!this.paused
    this.pause()
    this.snd.edo=this.echo.edo=edo
    this.echo.targets=callFor(this.echo.level,this.seed,edo)
    if(playing)this.transport()
  }
  transport(){
    this.snd.unlock()
    this.paused=false
    this.snd.start(this.bpm,{scene:'jam',beat:this.beat,seed:this.seed,quiet:this.type==='echo',extra:bar=>{
      if(this.type==='jam')return this.loop.map(note=>{
        if(note.voice===2)return note
        const {notes}=harmony(bar*4+note.at,this.seed,this.snd.edo)
        return {...note,key:notes[note.degree]+(note.voice===0?12:0)}
      })
      // The reply is silent except for the backing. The player supplies it.
      return bar%2?[]:this.echo.targets
    }})
    this.sync()
  }
  pause(){
    if(this.paused)return
    this.beat=Math.max(0,this.snd.beat())
    this.snd.stop();this.paused=true
    this.sync()
  }
  switch(type){
    if(type===this.type)return
    this.pause();this.type=type;this.user=[];this.beat=0
    this.record=false;this.echo=new Echo(this.seed,this.snd.edo)
    this.groove='';this.transport()
  }
  handle(cmd){
    if(cmd==='jam-free')this.switch('jam')
    if(cmd==='jam-echo')this.switch('echo')
    if(cmd==='jam-rec'&&this.type==='jam'){
      if(this.paused)this.transport()
      this.record=!this.record
    }
    if(cmd==='jam-clear')this.loop=[]
    if(cmd==='jam-pause')this.paused?this.transport():this.pause()
    if(cmd.startsWith('jam-style-')){
      this.opts.style=cmd.slice(10)
      this.snd.setStyle(this.opts.style)
      this.groove='';this.save()
    }
    this.sync()
  }
  tap(voice){
    const s=this.snd
    s.unlock()
    if(this.paused)this.transport()
    const beat=Math.max(0,s.beat()),bar=Math.floor(beat/4),at=beat%4
    const chord=harmony(beat,this.seed,s.edo)
    const degree=[0,2,1,3,2,4,1][this.count[voice]%7]
    let key=voice===2?[0,1,2,1][this.count[2]%4]:
      chord.notes[degree]+(voice===0?12:0)
    let ok=null
    if(this.type==='echo'){
      this.echo.advance(bar)
      const target=this.echo.targets.find(t=>t.voice===voice&&Math.abs(t.at-at)<.25)
      if(target)key=target.key
      if(bar%2===1)ok=this.echo.strike(at,voice,this.bpm)
    }
    const note={at,voice,degree,key,vel:.95,pan:[-.22,.22,0][voice]}
    s.voice(note,s.time(),s.clock?.bus,1)
    this.count[voice]++
    if(this.record&&this.type==='jam'){
      // Preserve the actual phase, including anticipations and flams.
      if(this.loop.length>=64)this.loop.shift()
      this.loop.push(note)
      get('jamClear').disabled=false
    }
    this.user.push({...note,bar,ok})
    if(this.user.length>120)this.user.shift()
    this.flash[voice]=performance.now()
  }
  frame(now){
    const {snd,tr,echo}=this
    if(!this.paused)this.beat=Math.max(0,snd.beat())
    const b=Math.floor(this.beat/4),pos=this.beat%4,challenge=this.type==='echo',reply=b%2===1
    const key=b+'/'+snd.style+'/'+this.seed+'/'+this.bpm+'/'+snd.offset+'/'+snd.edo
    if(this.groove!==key){
      this.groove=key
      this.arr=scoreBar(b,snd.style,this.seed,0,this.bpm,snd.offset,snd.edo)
      this.user=this.user.filter(x=>x.bar===b)
    }
    if(challenge)echo.advance(b)
    const {score}=this.arr
    const {chord}=harmony(this.beat,this.seed,snd.edo)
    const stage=echo.level%totalCalls+1
    let title=score==='H'?tr('Steady hands','Tasaiset kädet'):tr('Steady objects','Tasaiset esineet')
    if(snd.style==='flow')title=tr('Improvisation','Improvisaatio')
    let hint=this.record?tr('Overdubbing one bar. Tap Loop again to end recording.','Äänitys kiertää tahdin verran. Lopeta painamalla Luuppi uudelleen.'):
      tr('Play the three pads. Loop keeps your timing, even between beats.','Soita kolmella alustalla. Luuppi säilyttää myös iskun väliin osuvat äänet.')
    let sub=snd.style==='flow'?tr('Drifting pulse','Vaeltava pulssi'):tr('60 ticks','60 osaa')
    if(snd.edo!==12)sub=snd.edo+' EDO'
    if(this.loop.length)sub=tr('Loop · ','Luuppi · ')+this.loop.length
    if(challenge){
      title=reply?tr('Your turn','Sinun vuorosi'):tr('Listen','Kuuntele')
      sub=echo.level<totalCalls?tr('Phrase ','Fraasi ')+stage+' / '+totalCalls:tr('Variation ','Muunnelma ')+(echo.level-totalCalls+1)
      const result=echo.last
      hint=reply?tr('Repeat the notes as the line crosses them.','Toista sävelet viivan kohdalla.'):tr('Listen now. Repeat the same pattern in the next bar.','Kuuntele nyt. Toista sama kuvio seuraavassa tahdissa.')
      if(!reply&&result)hint=result.clear?(result.recovered?tr('Back in time! Listen to the next phrase.','Takaisin tahdissa! Kuuntele seuraava fraasi.'):tr('In time! Listen to the next phrase.','Tahdissa! Kuuntele seuraava fraasi.')):
        result.count+'/'+result.total+(result.extra?tr(' · extra ',' · ylimääräisiä ')+result.extra:'')+tr(' · Listen again and try the same phrase.',' · Kuuntele ja kokeile samaa fraasia uudestaan.')
      text(get('jamWins'),reply?echo.matched.size+' / '+echo.targets.length+(echo.extra?'  +'+echo.extra:''):tr('Solved ','Ratkaistu ')+echo.level)
    }
    if(this.paused){title=tr('Paused','Tauko');hint=tr('Press play to continue.','Paina toistoa jatkaaksesi.')}
    if(!snd.enabled)hint=tr('Muted. Tap the speaker to hear the music.','Ääni on pois. Napauta kaiutinta kuullaksesi musiikin.')
    if(!snd.ctx)hint=tr('Audio is unavailable in this browser.','Ääni ei ole käytettävissä tässä selaimessa.')
    text(get('jamStatus'),title);text(get('jamInfo'),sub)
    text(get('jamHint'),hint);text(get('jamChord'),chord)
    this.pads.forEach((pad,i)=>pad.classList.toggle('lit',now-this.flash[i]<138))
    this.draw(pos,challenge,reply,b)
  }
  draw(pos,challenge,reply,b){
    const c=this.canvas,g=this.ctx,w=c.clientWidth,h=c.clientHeight
    const ratio=Math.min(2,window.devicePixelRatio||1)
    if(!w||!h)return
    if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
    }
    g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h)
    const left=34,right=w-15,top=20,d=(h-24)/3
    const x=t=>left+(right-left)*t/4
    const y=v=>top+d*(v+.5)
    g.font='18px Jersey,monospace';g.textAlign='center';g.textBaseline='middle'
    for(let i=0;i<17;i++){
      const X=Math.round(x(i/4))
      g.fillStyle=i%4===0?'#99cdf35c':'#71bfeb24'
      g.fillRect(X,top,i%4===0?2:1,h-top-4)
      if(i%4===0&&i!==16){g.fillStyle='#badff7';g.fillText(''+(1+i/4),X,11)}
    }
    colors.forEach((color,v)=>{
      const Y=Math.round(y(v))
      g.fillStyle=color+'66';g.fillRect(left,Y,right-left,1)
      g.fillStyle=color;g.fillText(['K','H','D'][v],15,Y+1)
    })
    const note=(e,r,style,hit=null)=>{
      const X=Math.round(x(e.at)),Y=Math.round(y(e.voice))
      const trail=pos-e.at
      const lit=!this.paused&&trail>=0&&trail<.22
      const fill=hit===false?'#ff5362':hit===true?'#ddfff9':colors[e.voice]
      if(lit){
        g.fillStyle=fill+'26'
        g.fillRect(X-r*1.65,Y-r*1.65,r*3.3,r*3.3)
      }
      g.fillStyle=fill
      g.globalAlpha=lit||style==='solid'?1:style==='band'?.7:.84
      if(style==='target'&&hit===null){
        g.fillStyle='#09152d';g.fillRect(X-r,Y-r,2*r,2*r)
        g.lineWidth=2;g.strokeStyle=fill;g.strokeRect(X-r,Y-r,2*r,2*r)
      }else{
        g.fillRect(X-r+1,Y-r,2*r-2,2*r);g.fillRect(X-r,Y-r+1,2*r,2*r-2)
        if(r>5){g.fillStyle='#fff9ce';g.fillRect(X-r+2,Y-r+2,2*r-5,2)}
      }
      g.globalAlpha=1
    }
    const size=Math.max(5,Math.min(10,d*.23,w/47))
    if(challenge){
      this.echo.targets.forEach((e,i)=>note(e,size,reply?'target':'solid',this.echo.matched.has(i)?true:null))
    }else{
      for(const e of this.arr.events)note(e,Math.max(2,Math.round(size*e.vel)),'band')
      for(const e of this.loop)note(e,size*.92,'solid')
    }
    for(const e of this.user)if(e.bar===b)note(e,size*.74,'solid',e.ok)
    const X=Math.round(x(pos))
    g.fillStyle='#ffcd4c33';g.fillRect(X-5,top-5,11,h-top+5)
    g.fillStyle='#fff2af';g.fillRect(X-1,top-5,3,h-top+5)
    g.fillStyle='#ffd755';g.fillRect(X-5,top-6,11,5)
  }
}
