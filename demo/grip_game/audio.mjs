import {variation,tunings} from './variation.mjs'
import {scoreBar,harmony} from './composition.mjs'
import {generate,rate,sourceFor,send,defaultMix,echoTap} from './timbre.mjs'

const samples=new Map()
function pcm(voice,key){
  const id=voice+':'+key
  if(!samples.has(id))samples.set(id,generate(voice,key))
  return samples.get(id)
}
// Populate incrementally in idle time. No audio context before a gesture.
if(typeof window!=='undefined'){
  const queue=[[2,0],[1,64],[0,64],[1,52],[0,68],[2,1],[2,2],[2,3],
    ...[56,60,72,76,80,84,88,92].map(x=>[0,x]),
    ...[44,48,56,60,68,32,36,40].map(x=>[1,x])]
  function warm(){
    if(!queue.length)return
    pcm(...queue.shift())
    setTimeout(warm,65)
  }
  setTimeout(warm,250)
}
const inRange=(x,a,b)=>Math.max(a,Math.min(x,b))
export class Sounds{
  constructor(enabled,prefs={}){
    this._enabled=enabled
    this.ctx=null
    this.buffers=new Map()
    this.mix=Array.from(defaultMix,(v,i)=>Number.isFinite(prefs.mix?.[i])?inRange(prefs.mix[i],0,1):v)
    this.style=['flow','H','O'].includes(prefs.style)?prefs.style:'flow'
    this.edo=tunings.includes(prefs.edo)?prefs.edo:12
    this.backing=prefs.backing!==false
    this.offset=[-2,-1,0,1,2,7].includes(prefs.offset)?prefs.offset:0
    this.heat=0
    this.clock=null
    this.vary=0
    this.seed=27
  }
  get enabled(){return this._enabled}
  set enabled(v){
    this._enabled=v
    if(this.ctx)this.master.gain.setTargetAtTime(v?.77:0,this.ctx.currentTime,.008)
  }
  gain(v,dest){
    const node=this.ctx.createGain()
    node.gain.value=v
    node.connect(dest)
    return node
  }
  unlock(){
    try{
      if(!this.ctx){
        const AC=window.AudioContext||window.webkitAudioContext
        if(!AC)return
        const c=this.ctx=new AC({latencyHint:'interactive'})
        const limiter=c.createDynamicsCompressor()
        limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=5
        limiter.attack.value=.003;limiter.release.value=.24
        limiter.connect(c.destination)
        this.master=this.gain(this.enabled?.77:0,limiter)
        this.fx=this.gain(.72,this.master)
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    }catch{this.ctx=null}
  }
  time(){return this.ctx?this.ctx.currentTime:performance.now()/1000}
  acoustics(bpm,seed=this.seed){
    const land=variation(seed).land
    return {delay:echoTap(bpm)*[.5,1.5,1,.75][land],
      cutoff:[4100,1700,3200,2400][land],feedback:[.18,.27,.34,.22][land]}
  }
  bus(bpm,seed=this.seed){
    const room=this.acoustics(bpm,seed)
    const c=this.ctx
    const out=this.gain(1,this.master)
    const delay=c.createDelay(.8),low=c.createBiquadFilter()
    const sendCut=c.createBiquadFilter()
    sendCut.type='highpass';sendCut.frequency.value=145;sendCut.Q.value=-3
    sendCut.connect(delay)
    low.type='lowpass';low.frequency.value=room.cutoff
    delay.delayTime.value=room.delay
    delay.connect(low);low.connect(out)
    const feedback=this.gain(room.feedback,delay)
    low.connect(feedback)
    const parts=this.mix.map((v,i)=>{
      const part=this.gain(v,out)
      part.connect(this.gain(send[i],sendCut))
      return part
    })
    // The score and catches share the player's faders, but only the score ducks.
    const backing={parts:parts.map(part=>this.gain(1,part))}
    return {out,parts,backing,feedback,delay}
  }
  volume(i,v){
    this.mix[i]=v
    this.clock?.bus?.parts[i].gain.setTargetAtTime(v,this.time(),.012)
  }
  voice(note,at=this.time(),bus=null,level=1){
    const c=this.ctx
    if(!c||!this.enabled)return
    const {voice,key,vel,pan=0}=note
    const src=sourceFor(voice,key)
    let buffer=this.buffers.get(src.id)
    if(!buffer){
      const samples=pcm(voice,src.key)
      buffer=c.createBuffer(1,samples.length,rate)
      buffer.getChannelData(0).set(samples)
      this.buffers.set(src.id,buffer)
    }
    const play=c.createBufferSource()
    play.buffer=buffer
    play.playbackRate.value=voice===2?1+Math.sin(++this.vary*17)*.016:src.speed
    let out=bus?bus.parts[voice]:this.fx
    if(c.createStereoPanner){
      const stereo=c.createStereoPanner()
      stereo.pan.value=pan;stereo.connect(out);out=stereo
    }
    play.connect(this.gain(vel*level,out))
    play.start(Math.max(0,at))
  }
  // One clock and one removable bus per transport. Cues can use this clock
  // even when sound is muted. The UI never queues sound from a draw loop.
  start(bpm,{beat=0,scene='game',seed=this.seed,extra,quiet=false,style=scene==='jam'?this.style:'flow'}={}){
    this.stop()
    const c=this.ctx
    const bus=c?this.bus(bpm,seed):null
    const origin=this.time()+(scene==='jam'?.095:.012)-beat*60/bpm
    this.clock={bpm,scene,seed,style,quiet,origin,bus,extra,scheduled:beat,current:-1,bank:null}
    this.schedule()
    this.timer=setInterval(()=>this.schedule(),24)
  }
  beat(){return this.clock?(this.time()-this.clock.origin)*this.clock.bpm/60:0}
  schedule(){
    const t=this.clock
    if(!t)return
    const now=this.beat(),from=Math.max(t.scheduled,now-.03),to=now+Math.min(.32,.145*t.bpm/60)
    if(to<=from)return
    const jam=t.scene==='jam'
    for(let b=Math.max(0,Math.floor(from/4));b<=Math.floor(to/4);b++){
      if(t.current!==b){
        t.current=b
        t.bank=scoreBar(b,t.style,t.seed,this.heat,t.bpm,this.offset,this.edo)
      }
      const when=event=>t.origin+(b*4+event.at)*60/t.bpm
      const inside=e=>b*4+e.at>=from&&b*4+e.at<to
      if(jam||this.backing){
        for(const e of t.bank.events)if(inside(e))this.voice(e,when(e),t.bus?.backing,jam?(t.quiet?.19:.54):.31)
      }
      if(t.extra)for(const e of t.extra(b))if(inside(e))this.voice(e,when(e),t.bus,.94)
    }
    t.scheduled=to
  }
  stop(){
    clearInterval(this.timer)
    clearTimeout(this.previewEnd)
    const bus=this.clock?.bus??this.previewBus
    this.previewBus=null
    this.clock=null
    if(!bus)return
    bus.out.gain.setTargetAtTime(0,this.time(),.008)
    setTimeout(()=>{
      bus.out.disconnect();bus.feedback.disconnect();bus.delay.disconnect()
    },110)
  }
  setStyle(style){
    this.style=style
    if(this.clock){this.clock.style=style;this.clock.current=-1}
  }
  setOffset(offset){
    this.offset=offset
    if(this.clock)this.clock.current=-1
  }
  audition(){
    this.stop()
    if(!this.enabled)return
    const {scale}=harmony(0,this.seed,this.edo)
    const bus=this.previewBus=this.ctx?this.bus(120):null
    const start=this.time()
    for(let i=0;i<5;i++){
      const key=60+scale[0]+(scale[i]-scale[0]+12)%12
      this.voice({voice:0,key,vel:.59},start+i*.15,bus)
    }
    if(bus)this.previewEnd=setTimeout(()=>this.stop(),1500)
  }
  preview(bpm){
    this.stop()
    if(!this.ctx||!this.enabled||!this.backing)return
    this.start(bpm)
    this.previewEnd=setTimeout(()=>this.stop(),120000/bpm)
  }
  play(ids,combo,perfect,mask=0){
    const beat=Math.max(0,this.beat()*(1+Number.EPSILON))
    const {seed=this.seed,bpm=0}=this.clock??{}
    const {notes}=harmony(beat,seed,this.edo)
    const answer=perfect?harmony(beat+.047*bpm/60,seed,this.edo).notes:null
    this.heat=Math.min(1,combo/8)
    const bus=this.clock?.bus,now=this.time()
    const hand=id=>mask===2?1:mask===1?0:id%2
    if(bus&&this.enabled&&this.backing&&ids.some(id=>this.mix[hand(id)]||(perfect&&this.mix[0]))){
      for(const {gain} of bus.backing.parts){
        gain.cancelScheduledValues(now)
        gain.setTargetAtTime(.71,now,.005)
        gain.setTargetAtTime(1,now+.055,.065)
      }
    }
    for(const id of ids){
      const voice=hand(id)
      const pitch=notes[id%notes.length]+12*Math.floor(id/notes.length)
      this.voice({voice,key:pitch+(voice?0:12),vel:.91,pan:voice?.25:-.25},now,bus)
      if(perfect)this.voice({voice:0,key:answer[3+id%2],vel:.41,pan:.18},now+.047,bus)
    }
  }
  menu(){this.voice({voice:0,key:harmony(0,this.seed,this.edo).notes[2]+12,vel:.37})}
  miss(){this.heat=0;this.voice({voice:2,key:3,vel:.97})}
  click(n){if(!this.backing)this.voice({voice:2,key:3,vel:.47})}
  ping(freq,len,volume){
    const key=inRange(Math.round(69+12*Math.log2(freq/440)),44,87)
    this.voice({voice:0,key,vel:inRange(volume*6,.25,.7)})
  }
  finish(won){
    const {notes}=harmony(0,this.seed,this.edo)
    const phrase=(won?[0,1,2,4,5,6]:[4,2,1,0]).map(i=>notes[i])
    phrase.forEach((key,i)=>this.voice({voice:i%2?0:1,key,vel:.62,pan:(i-2)*.12},this.time()+i*.134))
  }
}
