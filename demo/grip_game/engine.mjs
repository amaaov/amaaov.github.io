import {schedules} from './data.mjs'
import {generatedSchedule} from './generator.mjs'

export const mod = (x, n) => {const r=x%n;return r<0?r+n:r||0}
export const clamp = (x, min=0, max=1) => Math.min(max, Math.max(min, x))
// Only player-input windows have tolerance. Distinct cuts in a model
// cannot be merged merely because a frame cannot resolve the difference.
const inputEps = 1e-8
const times = n => Array.from({length:n}, (_,i)=>i)

function catchPacket(due,t,arrivals){
  const lanes=[[],[]]
  let mask=0
  for(const a of arrivals){
    mask|=1<<a.hand
    lanes[a.hand].push(a.id)
  }
  return {due,t,mask,lanes,ids:arrivals.map(a=>a.id),arrivals}
}

// Times are in beats. Absolute route periods are longer than written words.
// Captures at the same instant are judged as one packet, with a mask of lanes.
export function compile(index, ratio = 0.25) {
  if(!Number.isFinite(ratio)||ratio<0||ratio>1)throw new RangeError('Dwell ratio outside [0,1]')
  const generated=typeof index==='string'
  const {word,period,cycle,rows} = generated?generatedSchedule(index):schedules[index]
  const dwell = 2*ratio
  const actions = rows.map(([beat,from,slot,kind,id,h,to]) => ({
    beat,from,slot,kind,id,h,to,flight:kind==='throw' ? h-dwell : 0
  }))
  const count = new Set(actions.filter(a=>a.id!==null).map(a=>a.id)).size
  const routes = times(count).map(id => actions.filter(a=>a.id===id))
  const launches = actions.filter(a=>a.kind==='throw')
  const hold = !launches.length
  for(const path of routes) path.forEach((a,i) => {
    const next = path[(i+1)%path.length]
    if(next.from!==a.to || (mod(next.beat-a.beat,cycle)||cycle)!==a.h) throw Error('Broken route')
    if(a.kind==='throw' && a.flight<=0) throw Error('Dwell is too long')
    a.toSlot = next.slot
    a.multi = actions.filter(b=>b.beat===a.beat && b.from===a.from).length
    a.targetMulti = actions.filter(b=>b.beat===next.beat && b.from===next.from).length
  })
  const packets = new Map()
  for (const a of launches) {
    // Compare the integer destination slots before subtracting the shared
    // dwell. This also keeps packets together across the periodic seam.
    const due=mod(a.beat+a.h,cycle)
    const slot=due<dwell?due+cycle:due
    if(!packets.has(slot))packets.set(slot,[])
    packets.get(slot).push({id:a.id,hand:a.to,firstLoop:(a.beat+a.h-slot)/cycle})
  }
  const events=Array.from(packets,([slot,arrivals])=>catchPacket(slot%cycle,slot-dwell,arrivals))
  events.sort((a,b)=>a.t-b.t)
  const highest=Math.max(1,...launches.map(a=>a.flight))
  const p={index,generated,count,highest,word,period,cycle,actions,routes,events,launches,ratio,dwell,hold}
  p.stats = analyse(p)
  return p
}

// A cut through the periodic path. In a scored run, props begin docked
// until their first scheduled action, then follow the full periodic route.
export function sample(p, t, warm=false) {
  return p.routes.map(path=>{
    if (warm && t<path[0].beat) {
      const a=path[0]
      return {id:a.id,a,held:true,side:a.from,atStart:true,age:0,u:0}
    }
    const phase=mod(t,p.cycle)
    const a=path.findLast(x=>x.beat<=phase) || path[path.length-1]
    const age=mod(phase-a.beat,p.cycle)
    const release=(Math.floor(t/p.cycle)-Number(phase<a.beat))*p.cycle+a.beat
    const held=a.kind==='hold'||(p.dwell>0&&t>=release+a.h-p.dwell)
    const u=held?clamp((age-a.flight)/(a.h-a.flight)):clamp(age/a.flight)
    return {id:a.id,a,held,side:a.to,atStart:false,age,u}
  })
}

export const bitsAt = (p,t) => sample(p,t).map(b=>+b.held).join('')
export const macro = (q,count) => q===0?0:q===count?2:1

// Split the circle at each change. Merge adjacent alpha segments across the seam.
function analyse(p) {
  const cuts=[0,...p.launches.map(a=>a.beat),...p.events.map(e=>e.t),p.cycle]
    .sort((a,b)=>a-b).filter((x,i,arr)=>!i || x!==arr[i-1])
  const occ=Array(p.count+1).fill(0)
  const segments=[]
  let pairs=0
  for (let i=1;i<cuts.length;i++) {
    const l=cuts[i-1],r=cuts[i]
    const bits=bitsAt(p,l)
    const q=bits.split('1').length-1
    occ[q]+=(r-l)/p.cycle
    const free=p.count-q
    pairs+=free*(free-1)/2*(r-l)/p.cycle
    segments.push({l,r,bits,q})
  }
  const spans=[]
  let length=0
  const start=segments.findIndex(s=>s.q!==0)
  for(let i=0;i<segments.length;i++){
    const s=segments[mod(start+i,segments.length)]
    if(!s.q) length+=s.r-s.l
    else if(length) {spans.push(length);length=0}
  }
  if(length) spans.push(length)
  const groups = p.launches.map(a=>p.launches.filter(b=>b.beat===a.beat).length-1)
  const mixed=occ.slice(1,-1).reduce((sum,value)=>sum+value,0)
  return {occ,shares:[occ[0],mixed,occ[p.count]],segments,spans,pairs,
    concentration:groups.reduce((sum,n)=>sum+n,0)/(groups.length||1)}
}

const roundLoops = [4,4,1,4,4,4,3]
export function chart(p) {
  if(p.hold) return times(8).map(i=>({t:i+1, mask:3, ids:times(p.count), sustain:true}))
  if(p.generated){
    const notes=[]
    for(let loop=0;notes.length<24;loop++){
      for(const event of p.events){
        // Different heights can enter the same packet from different loops.
        const active=event.arrivals.filter(a=>loop>=a.firstLoop)
        if(!active.length)continue
        notes.push(catchPacket(event.due,loop*p.cycle+event.t,active))
      }
    }
    return notes.slice(0,24)
  }
  const loops=roundLoops[p.index]
  const first = Math.min(...p.launches.map(a=>a.beat+a.h))
  const seq=[]
  for(let i=0;i<loops;i++) for(const e of p.events) {
    const t=first+i*p.cycle+mod(e.due-first,p.cycle)-p.dwell
    seq.push({...e,t})
  }
  return seq.sort((a,b)=>a.t-b.t)
}

export class Round {
  constructor(pattern,bpm=75,practice=false) {
    this.p=pattern
    this.practice=practice
    this.step=60000/bpm
    this.tolerance=Math.min(.38,245/this.step)
    this.exact=Math.min(.145,93/this.step)
    this.notes=chart(pattern)
    this.lives=3
    this.history=[]
    this.errors=[]
    this.score=this.combo=this.bestCombo=0
    this.index=this.pressed=0
    this.lastHit=-100
    this.lastTime=-10
    this.holding=0
    this.heldFor=0
    this.ended=false
    this.perfect=this.good=this.missed=0
  }
  get next(){return this.notes[this.index]}
  get cleared(){return this.ended && (this.practice || this.lives>0)}
  tick(t,down=0) {
    if(this.ended) return
    const prev=Math.max(0,this.lastTime)
    this.lastTime=t
    if(this.p.hold) {
      // Integrate two-pad contact over each complete beat.
      let cursor=prev
      while(this.next && !this.ended && t+inputEps>=this.next.t) {
        if(this.holding===3) this.heldFor+=this.next.t-cursor
        cursor=this.next.t
        const quality = this.heldFor>=.92?'perfect':this.heldFor>=.6?'good':'miss'
        this.judge(quality,cursor)
        this.heldFor=0
      }
      if(this.holding===3 && t>cursor) this.heldFor+=t-cursor
      this.holding=down
    } else {
      while(!this.ended && this.next && t>this.next.t+this.tolerance+inputEps) this.judge('miss',t)
    }
  }
  input(t,mask) {
    if(this.p.hold || this.ended || !mask) return
    this.tick(t)
    if(!this.next || this.ended || t-this.lastHit<.23) return
    const dt=t-this.next.t
    if(dt < -this.tolerance-inputEps) {
      // Give a free count-in and ignore accidental double presses. Extra hits
      // between scored beats cost a heart, but never consume a future catch.
      if(!this.index && dt<-.68) return
      this.judge('early',t,false)
      return
    }
    if(mask & ~this.next.mask) {this.judge('wrong',t);return}
    if((mask | this.pressed)===this.pressed) return
    if(!this.pressed) this.offset=dt
    else if(Math.abs(dt)>Math.abs(this.offset)) this.offset=dt
    this.pressed|=mask
    if(this.pressed===this.next.mask){
      this.errors.push(this.offset*this.step)
      this.judge(Math.abs(this.offset)<=this.exact?'perfect':'good',t)
    }
  }
  judge(type,t,advance=true) {
    const note=this.next
    const hit=type==='good'||type==='perfect'
    let points=0
    this.lastHit=t
    if(hit){
      this[type]++
      this.combo++
      this.bestCombo=Math.max(this.combo,this.bestCombo)
      points=((type==='perfect'?100:60)+10*Math.min(10,this.combo-1))*(note.sustain?1:note.ids.length)
      this.score+=points
    }else{
      this.combo=0
      this.missed++
      if(!this.practice) this.lives--
    }
    this.history.push({type,note,t,hit,points,combo:this.combo})
    if(advance) this.index++
    this.pressed=0
    this.ended=this.index===this.notes.length || this.lives<=0
  }
}
