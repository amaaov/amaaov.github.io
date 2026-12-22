// Modal instruments. No external sound files. Voices share a small PCM bank
// between the Web Audio sampler and the deterministic offline renderer.
export const rate=32000
const tau=2*Math.PI
const frequency=midi=>440*2**((midi-69)/12)
export function sourceFor(voice,note){
  const key=voice===2?note:Math.round(note/4)*4
  return {id:voice+':'+key,key,speed:voice===2?1:2**((note-key)/12)}
}
export function generate(voice,key){
  const len=voice===0?2.36:voice===1?3.5:[.62,.45,.32,.16][key]
  const x=new Float32Array(Math.ceil(rate*len)),f=frequency(key)
  let seed=298337+key*31+voice*59
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648}
  // A damped resonator with an independent soft attack for each mode.
  function mode(hz,amp,decay,rise=.001,phase=0){
    if(hz>rate*.45||Math.abs(amp)<.001)return
    const a=2*Math.cos(tau*hz/rate),decr=Math.exp(-1/(rate*decay)),atk=Math.exp(-1/(rate*rise))
    let prev=Math.sin(phase-tau*hz/rate),y=Math.sin(phase),g=amp,h=amp
    const n=Math.min(x.length,Math.floor(rate*decay*8))
    for(let i=0;i<n;++i){
      x[i]+=y*(g-h)
      const next=a*y-prev
      prev=y;y=next;g*=decr;h*=decr*atk
    }
  }
  function skin(hz,fall,amp,decay){
    let p=0
    for(let i=0;i<x.length;i++){
      const t=i/rate
      p+=(hz+fall*Math.exp(-t*48))*tau/rate
      x[i]+=amp*Math.sin(p)*Math.exp(-t/decay)*(1-Math.exp(-t*1400))
    }
  }
  function brush(amp,d,lp,hp){
    let l=0,h=0
    for(let i=0;i<Math.min(x.length,d*rate*9);i++){
      const t=i/rate
      l+=lp*(noise()-l);h+=hp*(l-h)
      x[i]+=amp*(l-h)*Math.exp(-t/d)*Math.min(t*2200,1)
    }
  }
  if(voice===0){
    // Steel wire, two polarizations and a small pitch stretch. Varying
    // pluck position produces real holes in the upper partial series.
    const pos=.18+.035*noise()
    for(let j=1;j<=16;j++){
      const hz=f*j*Math.sqrt(1+.000064*j*j)
      const amp=.72*Math.sin(Math.PI*j*pos)/(j**1.32)
      const decay=(.72/(1+.24*j))*(1-.18*(key-60)/36)
      mode(hz,amp,decay,.00053,.11*j)
      mode(hz*1.0014,amp*.31,decay*.75,.003,.48*j)
    }
    mode(179,.078,.036,.001)
    mode(342,.064,.029,.001,.57)
    mode(f/2,.031,.19,.012)
    brush(.28,.008,.65,.15)
    brush(.084,.03,.29,.12)
  }else if(voice===1){
    // A pitched steel field. Octave, twelfth, detuned shoulder and a
    // faster shell transient. The attack settles into a long beating tail.
    mode(f,.57,.72,.006)
    mode(f*1.0032,.21,.56,.035,1.1)
    mode(f*2.002,.225,.48,.002,.31)
    mode(f*2.994,.158,.4,.003,.65)
    mode(f*3.018,.052,.32,.008)
    mode(f*4.21,.059,.084,.002)
    mode(f*5.45,.042,.034)
    mode(118,.101,.063,.003)
    mode(727,.046,.023)
    skin(f,15,.20,.047)
    brush(.31,.01,.32,.09)
  }else if(key===0){
    skin(78,57,.8,.104)
    mode(152,.27,.078,.002)
    mode(247,.16,.048)
    mode(365,.13,.021)
    brush(.46,.018,.22,.036)
  }else if(key===1){
    skin(196,33,.52,.064)
    mode(296,.35,.069)
    mode(411,.21,.052)
    mode(548,.090,.025)
    mode(82,.19,.04)
    brush(.56,.02,.4,.095)
  }else{
    const open=key===2
    skin(open?302:181,61,.19,open?.029:.019)
    for(const hz of [471,657,928,1258,1531,2082,2641]){
      mode(hz*(open?1:.76),.13+noise()*.054,open?.019:.009,.0004,noise())
    }
    brush(1.05,open?.019:.012,open?.83:.44,.20)
    brush(.54,.007,.95,.27)
  }
  let peak=0
  for(let i=0;i<x.length;i++)peak=Math.max(peak,Math.abs(x[i]))
  const level=(voice===2?[.89,.63,.53,.42][key]:voice===1?.60:.64)/peak
  for(let i=0;i<x.length;i++)x[i]*=level*Math.min(1,(x.length-i)/800)
  return x
}
export function echoTap(bpm){return Math.min(.49,45/bpm)}
export const send=[.24,.17,.054]
export const defaultMix=[.82,.8,.76]
