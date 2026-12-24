const $=id=>document.getElementById(id)
const ids=['length','props','beauty','primality','rule','root','high','regime','mask','permute','scope','order','from','to','day']
let kind='numbers', current=null, timeline=null, hits=[], total=0, page=0, active=-1, worker, workerURL
let family=null
let previous='', running=0, sound=false, audio, sounds=[], selectedBeat=-1, toastTimer, saveList=[], temporary=false
const fmt=x=>x.toLocaleString('en-US')
const text=(id,content)=>$(id).textContent=content
const pct=x=>`${+(x*100).toFixed(2)}%`
const digits=s=>s.replace(/[\s.:/\-]/g,'')
const colors=['var(--coral)','var(--lilac)','var(--mint)']
const names=['Airborne','Mixed','Held']
const show=(id,flag)=>$(id).hidden=!flag
const dwell=()=>Number($('dwell').value)
const holds=()=>$('hold').checked
const countText=(x,word)=>`${x} ${word}${x===1?'':'s'}`
const stored='grip-number-studies-v1'
const pageSize=4
function toast(str) {
  text('toast',str); show('toast',true)
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>show('toast',false),2300)
}
function warn(str) {
  text('formError',str)
  show('formError',!!str)
  if(str) mobileForm(true)
}
function mobileForm(flag) {
  $('generator').classList.toggle('show',flag)
  $('openFilters').setAttribute('aria-expanded',String(flag))
  if(flag && matchMedia('(max-width:880px)').matches) $('generator').scrollIntoView({block:'start'})
}
function setMode(mode,reset=true){
  kind=mode
  document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===mode)))
  show('common',mode!=='inspect')
  show('calendar',mode==='calendar')
  show('inspectPane',mode==='inspect')
  show('lengthField',mode==='numbers')
  show('maskFields',mode==='numbers')
  $('sizeFields').className=mode==='numbers'?'two':''
  $('generate').innerHTML=mode==='inspect'?icon('search')+'Inspect':icon('shuffle')+'Generate'
  $('quick').innerHTML=mode==='inspect'?icon('shuffle')+'Numbers':icon('shuffle')+'Generate'
  text('mobileMode',mode==='numbers'?'Filters':mode==='calendar'?'Calendar':'Edit digits')
  if(reset){
    for(const id of ids) {
      const field=$(id)
      if(field.tagName==='SELECT') field.selectedIndex=0
      else if(field.type==='checkbox') field.checked=false
      else field.value=field.defaultValue
    }
    $('length').value='5'; $('high').value='9'
    $('more').open=false
    if(mode==='inspect') $('raw').value=current?.s || '72227'
  }
  warn('')
  updateFields()
}
function longSearch(){
  return $('beauty').value==='palindrome' || $('rule').value==='binary'
}
function updateFields(){
  show('yearRange',$('scope').value!=='clock')
  show('format',$('scope').value!=='year')
  show('timeNote',$('scope').value==='clock')
  show('singleDay',$('scope').value==='clock')
  $('length').disabled=!!$('mask').value.trim()
  for(const opt of $('length').options) opt.disabled=+opt.value>8 && !longSearch()
  const extra=Number(!!$('mask').value)+Number($('high').value!=='9')+Number(!!$('regime').value)
  text('extraCount',extra?`(${extra})`:'')
  text('maskHint',$('permute').checked?'Use each supplied digit exactly once. Up to 9 digits, or 14 with only two distinct digits.':'Overrides length. Use ? for a free beat. Up to 8 free beats in 14 digits, or 14 for palindromes and two-digit alphabets.')
  text('ratio',(dwell()/100).toFixed(2))
  $('dwell').style.setProperty('--pct',`${dwell()}%`)
  $('dwell').setAttribute('aria-valuetext',(dwell()/100).toFixed(2))
}
function options(){
  const o={kind,n:+$('length').value,b:+$('props').value,root:+$('root').value,beauty:$('beauty').value,
    rule:$('rule').value,primality:$('primality').value,high:+$('high').value,regime:$('regime').value,
    mask:$('mask').value.trim(),permute:$('permute').checked,
    scope:$('scope').value,order:$('order').value,day:$('day').value,
    from:+$('from').value,to:+$('to').value,dwell:dwell(),hold:holds()}
  if(kind==='numbers') {
    if(o.permute && !canRearrange(o.mask)) throw Error('Enter digits without question marks. Use up to 9, or 14 with only two distinct digits.')
    if(o.mask && !/^[\d?]{1,14}$/.test(o.mask)) throw Error('Use up to 14 digits or question marks.')
    const free=o.mask?(o.mask.match(/\?/g)||[]).length:o.n
    if(free>8 && !longSearch()) throw Error('For more than 8 free beats choose Palindrome, use exactly two digits or fix some digits with a mask.')
  } else if(kind==='calendar') {
    if(o.scope==='clock') {
      if(!dateParts(o.day)) throw Error('Choose a valid calendar date.')
    } else if(!Number.isInteger(o.from)||!Number.isInteger(o.to)||o.from<1||o.to>9999||o.from>o.to) throw Error('Use years from 1 to 9999, earliest first.')
  }
  return o
}
function halt() {
  if(worker) worker.terminate()
  worker=null
  $('output').removeAttribute('aria-busy')
  $('quick').disabled=false
  $('generate').disabled=false
}
function run({prefer='',random=false,close=false,keep=false}={}) {
  halt()
  pause()
  warn('')
  if(kind==='inspect') {
    const s=digits($('raw').value)
    if(!/^\d{1,14}$/.test(s)){
      warn('Enter 1 to 14 digits. You can include spaces, dashes, colons, slashes or dots.');return
    }
    if(close) mobileForm(false)
    previous=''
    active=-1
    show('results',false)
    select({s},keep)
    return
  }
  let o
  try {o=options()} catch(e){warn(e.message);return}
  if(close) mobileForm(false)
  const key=JSON.stringify(o.regime || o.beauty==='grip'?o:{...o,dwell:null,hold:null})
  if(random && previous===key && total) {
    pickNext();return
  }
  $('output').setAttribute('aria-busy','true')
  $('quick').disabled=$('generate').disabled=true
  text('announce','Searching for patterns.')
  const done=({hits:rows,count,why})=>{
    halt();previous=key;hits=rows;total=count
    show('results',!!count)
    text('count',fmt(total))
    if(!count) {
      current=timeline=null
      show('multipliers',false);show('hero',false);show('grip',false);show('analysis',false);show('noMatches',true)
      const calendar=o.kind==='calendar'
      const span=o.scope==='clock'?o.day:o.from===o.to?o.from:`${o.from}–${o.to}`
      const clash=calendar && o.scope==='date' && o.from===2026 && o.to===2026
      text('emptyTitle',calendar?`No matches for ${span}`:'No matching patterns')
      const detail=clash?'The second and fourth digits of 2026 both reserve the same slot modulo 8. Every date with that four-digit block has the conflict. Try a broader range.':
        calendar?'No valid siteswap meets all the filters for this calendar range. Try different years, a different field order or fewer filters.':
        o.mask?'No arrangement fits the mask and filters. Check the sum and whether two digits reserve the same slot.':
        'These conditions have no common result. Try another digit count, remove a filter or allow higher throws.'
      const primeLength=o.kind==='numbers' && o.rule==='binary' && [11,13].includes(o.mask?.length||o.n)
      const reason=primeLength?'At prime length 11 or 13 a nonconstant word with two different digits needs a height difference divisible by that length. Decimal digits differ by at most 9. Try 12 or 14 beats.':why||detail
      text('emptyReason',reason)
      $('fix').innerHTML=(o.root>=11?'<button class="btn" data-action="master">Try 11 beats</button>':'')+'<button class="btn" data-action="clear">Clear filters</button><button class="btn" data-action="edit">Edit search</button>'
      if(o.regime || o.beauty==='grip') $('fix').innerHTML+='<button class="btn" data-action="timeReset">Use dwell 0.40 and hold 2s</button>'
      text('announce','No matches. '+reason)
      return
    }
    show('cap',count>hits.length)
    text('cap',`Showing and exporting the first ${fmt(hits.length)} of ${fmt(count)} in search order.`)
    let ix=hits.findIndex(h=>h.s===prefer)
    if(ix<0 && o.root && !o.n && !o.mask) ix=hits.findIndex(({s})=>s.length>=2 && s[0]!=='0' && new Set(s).size>1 && [...s].every(x=>+x<=7))
    if(ix<0) ix=0
    choose(ix,keep)
  }
  // An inline worker keeps the downloadable HTML self-contained.
  const fallback=()=>{
    try {done(search(o))} catch(e) {halt();warn(e.message)}
  }
  try{
    if(!workerURL) workerURL=URL.createObjectURL(new Blob([$('mathEngine').textContent,'\nonmessage=e=>postMessage(search(e.data));'],{type:'text/javascript'}))
    worker=new Worker(workerURL)
    worker.onmessage=e=>done(e.data)
    worker.onerror=e=>{e.preventDefault();fallback()}
    worker.postMessage(o)
  } catch {fallback()}
}
function pickNext(){
  if(hits.length===1){choose(0);toast('One match. Change a filter for more.');return}
  const index=Math.floor(Math.random()*(hits.length-1))
  choose(index>=active?index+1:index)
}
function choose(index,keep=false) {
  active=index;page=Math.floor(active/pageSize)
  renderList()
  select(hits[index],keep)
}
function renderList(){
  const end=Math.ceil(hits.length/pageSize)
  show('pager',end>1)
  text('page',`${fmt(page+1)} / ${fmt(end)}`)
  $('prev').disabled=page===0
  $('next').disabled=page===end-1
  const i0=page*pageSize
  $('list').innerHTML=hits.slice(i0,i0+pageSize).map(({s,label},i)=>{
    const red=reduction(s)
    const b=red.sum/s.length
    const caption=label && label!==s?label:`${countText(b,'prop')} · Root ${red.root}`
    return `<button class="result ${s.length>7?'long':''}" aria-pressed="${active===i+i0}" data-result="${i+i0}">${rose(s,true)}<span><strong>${s}</strong><small>${caption}</small></span></button>`
  }).join('')
}
function select(item,keep=false) {
  pause()
  current={...inspect(item.s),label:item.label||''}
  const m=current
  family=m.valid && canRearrange(m.s) && m.period>1?anagrams(m.s):null
  show('noMatches',false);show('hero',true);show('grip',true);show('analysis',true)
  text('overline',m.label?m.label===m.s?'Year · siteswap':m.label:m.valid?'Siteswap':m.empty?'Empty domain':'Digit check')
  text('word',m.s)
  $('word').style.setProperty('--chars',Math.max(4,m.n))
  const tags=[]
  if(!m.valid) tags.push(m.empty?'No active props':'Landing conflict')
  if(m.palindrome && m.n>1) tags.push('Palindrome')
  if(kind!=='inspect') {
    const picked={dihedral:'Cyclic mirror',reverse:'Reversible',distinct:'Distinct digits',grip:'Mirror grip'}[$('beauty').value]
    if(picked)tags.push(picked)
    if($('primality').value==='length')tags.push('Prime length')
    if($('primality').value==='props')tags.push('Prime prop count')
    if(+$('root').value>9)tags.push('Master '+m.master)
  }
  if(m.integerPrime) tags.push('Prime number')
  if(m.cyclePrime) tags.push('Prime cycle')
  if(!tags.length) tags.push('Valid siteswap')
  $('traits').innerHTML=tags.map(t=>`<span class="tag">${t}</span>`).join('')
  $('metrics').innerHTML=[[m.valid?m.b:m.sum,m.valid?(m.b===1?'Prop':'Props'):'Digit sum'],[m.n,m.n===1?'Beat':'Beats'],[m.root,'Digital root']].map(([v,k])=>`<div><b>${v}</b><span>${k}</span></div>`).join('')
  $('drawing').innerHTML=rose(m.s)
  $('save').disabled=!m.valid
  if(!keep) $('reasoning').open=!m.valid
  refreshTiming()
  text('announce',`${kind==='inspect'?'':fmt(total)+' matches. '} ${m.s}. ${m.valid?countText(m.b,'prop')+'.':'No active pattern.'}`)
}
function conflict(m){
  if(m.empty) return '00 · No active props. A zero is an empty beat.'
  const j=m.collisions[0],arr=m.incoming[j]
  return `Beats ${new Intl.ListFormat('en').format(arr.map(String))} reserve slot ${j} modulo ${m.n}. `+(Number.isInteger(m.b)?'The mean is integral, but the landing test fails.':`The mean ${m.sum} / ${m.n} is also fractional.`)
}
function refreshTiming(){
  updateFields()
  if(!current)return
  const m=current
  timeline=m.valid?grip(m.s,dwell(),holds()):null
  const g=timeline
  show('timeScore',!!g);show('timingNote',!g)
  $('play').disabled=$('sound').disabled=!g
  setSaved()
  if(g){
    $('lanes').innerHTML=g.segments.map(seg=>`<span style="left:${seg.from/m.n}%;width:${(seg.to-seg.from)/m.n}%;--c:${colors[seg.sign]}" title="${seg.from/100}–${seg.to/100} beats · ${seg.held} held"></span>`).join('')+
      m.a.slice(1).map((_,i)=>`<b style="left:${100*(i+1)/m.n}%"></b>`).join('')
    $('keys').innerHTML=m.a.map((h,i)=>`<button data-index="${i}" aria-label="Beat ${i}, ${eventName(h)}" title="Beat ${i} · ${eventName(h)}">${h}</button>`).join('')
    show('cursor',false)
    legend()
  } else if(m.valid){
    $('timingNote').innerHTML='A 1 would need negative flight time at this dwell. Set dwell to 0.50 or less. <button data-action="slow">Use 0.40</button>'
  } else text('timingNote',conflict(m))
  show('multipliers',!m.empty)
  const base='arithmetic.html#s='+m.s+'&k='
  const cells=m.a.map((_,i)=>{
    const k=i+1, ok=m.scales.includes(k%m.n)
    return `<a class="${ok?'pass':'fail'}" href="${base+k}" aria-label="Multiply by ${k}, ${ok?'closes':'conflict'}">×${k} ${ok?'✓':'×'}</a>`
  })
  $('multipliers').innerHTML=`<div class="heading"><h2>Height multipliers</h2><a href="${base}1">Arithmetic lab ↗</a></div>
    <div class="choices">${cells.join('')}</div>
    <p>${m.scales.length===m.n?'Every positive integer works.':m.scales.length+' of '+m.n+' work. The sequence repeats every '+m.n+' steps.'} Choose a multiplier to trace the returns.</p>`
  readings(m)
  proof()
  comparisons()
}
function eventName(h){
  return !h?'Empty':h===2 && holds()?'Hold':`Throw ${h}`
}
function legend(){
  if(!timeline)return
  $('legend').innerHTML=timeline.shares.map((share,i)=>`<span title="${SIGN[i]} · ${['10','11','01'][i]}"><i style="--c:${colors[i]}"></i>${SIGN[i]} ${names[i]} <b>${pct(share)}</b></span>`).join('')
}
function proof(){
  const m=current,g=timeline
  const lines=[]
  function part(title,body){lines.push(`<div><h3>${title}</h3><p>${body}</p></div>`)}
  text('shortProof',m.valid?`${m.n} beats × ${m.b} props = ${m.sum} digit sum`:'Check the landing slots')
  const nn=m.a.join(' + ')
  const chain=m.chain.join(' → ')
  part('Digit sum and root',`${nn} = ${m.sum}. ${m.valid?`Every ${m.n}-digit siteswap with ${countText(m.b,'prop')} has this sum. `:''}Reduction gives ${chain}.${m.master?` The master-number rule stops at ${m.master}.`:''}`)
  const number=Number(m.s)
  part('Number and cycle',`${number} ${m.integerPrime?'is prime':number<2?'is neither prime nor composite':'is composite'}. ${m.valid?`There are ${new Set(m.queue).size} distinct landing states in ${countText(m.n,'written beat')}. ${m.cyclePrime?'No state repeats before closure, so this is a prime cycle.':'A state repeats early, so the written cycle is composite.'}`:conflict(m)}`)
  if(m.valid) {
    if(new Set(m.a).size>1 && new Set(m.a.map(h=>h%m.n)).size===1) {
      const values=Array.from(new Set(m.a)).sort((a,b)=>a-b)
      part('Why every order works',`Each digit (${values.join(', ')}) has remainder ${m.a[0]%m.n} modulo ${m.n}. All beats shift by the same number of slots. Reordering the digits preserves the landing map.`)
    }
    if(new Set(m.s).size===2){
      const gap=Math.max(...m.a)-Math.min(...m.a)
      part('Two heights',`Mark the larger digit on the circle. Shifting the marks by the height difference (${gap}) preserves them. The shortest word has length ${m.period}, which divides ${gap}. Any multiple of that shift preserves them too.`)
    }
    if(g && !m.s.includes('0') && holds() && m.s.includes('2')){
      const pairs=m.a.filter((h,i)=>h!==2 && m.a.at(i-1)!==2).length
      part('Count neighbouring throws',`Read across the seam too. There are ${pairs} adjacent pairs of throws. Each contributes max(0, 1 − 2r) beats with empty hands. At this dwell the total is ${g.durations[0]/100} beats out of ${m.n}.`)
    }
    if(m.s.length===5 && [...m.s].sort().join('')==='22277' && holds()){
      part('The four-prop flash', 'Each 7 flies for 7 − 2r beats. Every five beats it overlaps its previous flight for 2 − 2r beats. Adjacent sevens on the loop put all four props in flight for max(0, 1 − 2r) beats. Separated sevens never have that overlap. Both arrangements have the same mean held count.')
    }
    part('Returns',`The shortest repeating word takes ${countText(m.period,'beat')}. The labelled props and alternating hands return together after ${countText(m.route,'beat')}. The return orbits carry ${m.loads.join(' + ')} ${m.b===1?'prop':'props'}.`)
    if(g) {
      const occupancy=g.byCount.map((t,i)=>t?`${i} held for ${pct(t/g.ticks)}`:'').filter(Boolean).join(', ')
      part('Grip intervals',`${occupancy}. Mean held ${+g.mean.toFixed(3)}. The timed held counts ${g.mirror?'have':'lack'} a reflection axis. ${g.entries[0]===0 && g.shares[0]===1?'All airborne throughout.':`${g.entries[0]===1?'1 entry':g.entries[0]+' entries'} into α per written cycle.`}`)
    }
  }
  lines.push(`<div class="table"><h3>Landing slots</h3><p>Slot = (beat + digit) mod ${m.n}. A zero reserves an empty slot. The bits mark scheduled returns from the current beat onwards.</p>
    <table><thead><tr><th>Beat</th><th>Digit</th><th>Action</th><th>Slot</th>${m.valid?`${g?'<th>Flight, beats</th>':''}<th>Landing state</th>`:''}</tr></thead><tbody>${m.a.map((h,i)=>`<tr class="${m.collisions.includes(m.slots[i])?'bad':''}"><td>${i}</td><td>${h}</td><td>${eventName(h)}</td><td>${m.slots[i]}</td>${m.valid?`${g?`<td>${h?g.flight[i]/100:'–'}</td>`:''}<td>${m.queue[i]}</td>`:''}</tr>`).join('')}</tbody></table></div>`)
  $('proof').innerHTML=lines.join('')
}
function anagrams(s) {
  const keys=new Map()
  const arrangements=search({mask:s,permute:true},Infinity).hits
  for(const item of arrangements) {
    const v=item.s
    const key=Array.from(v,(_,i)=>v.slice(i)+v.slice(0,i)).sort()[0]
    const score=Number(!v.startsWith('0'))+2*Number(v===Array.from(v).reverse().join(''))
    if(!keys.has(key) || keys.get(key).score<score || v===s) {
      keys.set(key,{s:v,score:v===s?10:score})
    }
  }
  return {count:arrangements.length,classes:Array.from(keys.values(),x=>x.s)}
}
function contrast(m,g) {
  if(!family || !g || family.classes.length<2)return null
  let best=null, dist=-1
  for(const s of family.classes) {
    if(s===m.s)continue
    const other=grip(s,dwell(),holds())
    const delta=other.byCount.reduce((sum,t,i)=>sum+Math.abs(g.byCount[i]-t),0)
    if(delta>dist){best={s,other};dist=delta}
  }
  return best
}
function comparisons(){
  const m=current
  let title='Keep the root',msg='Find other siteswaps with the same digital root.',actions=''
  const pair=contrast(m,timeline)
  if(pair) {
    const {s,other}=pair
    title='Same digits, different rhythm'
    const a=timeline.shares[0], b=other.shares[0]
    const diff=timeline.byCount.findIndex((t,k)=>t!==other.byCount[k])
    const detail=a!==b?`<b>${m.s}</b> spends ${pct(a)} fully airborne and <b>${s}</b> spends ${pct(b)}.`:
      diff>=0?`Time with ${diff} held changes from ${pct(timeline.byCount[diff]/timeline.ticks)} to ${pct(other.byCount[diff]/other.ticks)}.`:
      'All arrangements have the same time shares by held count at this dwell.'
    msg=`${family.count} legal arrangements form ${family.classes.length} cycles up to rotation. ${detail}`
    actions+=`<button class="btn" data-example="${s}">Try ${s}</button>`
  } else if(m.valid && m.period>1) {
    const other=m.s.slice(1)+m.s[0]
    title='Change the starting beat'
    msg=`Rotating to <b>${other}</b> keeps the grip fractions and the cycle test. The decimal value ${Number(other)} ${prime(Number(other))?'is prime.':'is not prime.'}`
    actions+=`<button class="btn" data-example="${other}">Rotate</button>`
  } else if(!m.valid && !m.empty && canRearrange(m.s) && Number.isInteger(m.b)) {
    title='Keep the digits or the root'
    msg=`Try reordering the digits or look for legal patterns with root ${m.root}.`
  }
  if(canRearrange(m.s) && m.n>1 && !m.empty && Number.isInteger(m.b) && new Set(m.s).size>1) actions+='<button class="btn" data-action="shuffle">Rearrange</button>'
  if(m.root)actions+='<button class="btn" data-action="match">Match root</button>'
  if(!m.valid && !m.empty && m.n<=8) {
    const tail=shortestExtension(m.s)
    if(tail) {
      title='Keep the prefix'
      msg=`Adding ${countText(tail,'digit')} is enough to complete <b>${m.s}</b>. This changes the cycle length and may change the digital root.`
      actions+='<button class="btn" data-action="extend">Complete prefix</button>'
    }
  }
  show('compare',!!actions)
  $('compare').innerHTML=`<div><h3>${title}</h3><p>${msg}</p></div><div class="actions">${actions}</div>`
}


function showBeat(index,at) {
  const ticks=at*100
  const seg=timeline.segments.find(seg=>ticks>=seg.from && ticks<seg.to) || timeline.segments[0]
  const h=current.a[index]
  const readout=`Beat ${index} · ${eventName(h)} · ${seg.held} held, ${current.b-seg.held} airborne · ${SIGN[seg.sign]} (${['10','11','01'][seg.sign]})`
  if($('legend').textContent!==readout) $('legend').innerHTML=`<div id="beatRead">${readout}</div>`
  show('cursor',true)
  $('cursor').style.left=100*at/current.n+'%'
  if(index===selectedBeat) return
  selectedBeat=index
  $('keys').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('now',index===i))
  $('drawing').querySelectorAll('[data-tick]').forEach((tick,i)=>tick.classList.toggle('on',i===index))
  $('drawing').querySelectorAll('[data-beat]').forEach(path=>path.style.opacity=+path.dataset.beat===index?1:.36)
}
function enableAudio(){
  if(!sound)return
  try {
    audio ||= new (window.AudioContext||window.webkitAudioContext)()
    if(audio.state==='suspended')audio.resume().catch(()=>mute(true))
  } catch {mute(true)}
}
function silence(){
  for(const node of sounds) {try{node.stop()}catch{}}
  sounds=[]
}
function mute(unavailable=false){
  silence();sound=false
  $('sound').setAttribute('aria-pressed','false')
  $('sound').innerHTML=icon('muted')
  if(unavailable)toast('Audio unavailable in this browser.')
}
function note(h,hand) {
  if(!h || !sound || !audio)return
  const tap=holds() && h===2
  const freq=146.83*2**([0,0,3,5,7,10,12,15,17,19][h]/12)
  const t=audio.currentTime+.006
  const panner=audio.createStereoPanner?.()
  if(panner){panner.pan.value=hand%2?-.3:.3;panner.connect(audio.destination)}
  for(const [partial,vol] of [[1,.115],[2,.035],[3.008,.021],[5.01,.01]]) {
    const tone=audio.createOscillator(), gain=audio.createGain()
    const dur=(tap?.12:1.04)/Math.sqrt(partial)
    tone.frequency.value=freq*partial
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(tap?vol*.5:vol,t+.006)
    gain.gain.exponentialRampToValueAtTime(.0001,t+dur)
    tone.connect(gain);gain.connect(panner||audio.destination)
    tone.start(t);tone.stop(t+dur+.02)
    sounds.push(tone)
    tone.onended=()=>{sounds=sounds.filter(x=>x!==tone);tone.disconnect();gain.disconnect()}
  }
}
function pause() {
  cancelAnimationFrame(running); running=0;selectedBeat=-1
  silence()
  $('play').innerHTML=icon('play')+'Play'
  show('cursor',false)
  $('drawing').querySelectorAll('.ribbon').forEach(p=>p.style.removeProperty('opacity'))
  document.querySelectorAll('.on,.now').forEach(e=>e.classList.remove('on','now'))
  legend()
}
function play(){
  if(!timeline)return
  if(running) {pause();return}
  enableAudio()
  const origin=performance.now()-(selectedBeat<0?0:selectedBeat*500)
  let last=-1
  $('play').innerHTML=icon('pause')+'Pause'
  function frame(t){
    const tick=Math.max(0,(t-origin)/500)
    const whole=Math.floor(tick),index=whole%current.n
    if(whole!==last)note(current.a[index],whole)
    showBeat(index,tick%current.n)
    last=whole;running=requestAnimationFrame(frame)
  }
  frame(performance.now())
}
function step(t) {
  if(!timeline)return
  const was=!running && selectedBeat===Math.floor(t)
  pause()
  if(was && Number.isInteger(t))return
  enableAudio();showBeat(Math.floor(t),t);note(current.a[Math.floor(t)],Math.floor(t))
}
function timeChange(){
  pause();refreshTiming()
  if(kind!=='inspect' && ($('regime').value || $('beauty').value==='grip')) run({prefer:current?.s,keep:true})
}
function fetchSaved() {
  try {
    const items=JSON.parse(localStorage.getItem(stored)||'[]')
    saveList=items.filter(x=>x && typeof x.s==='string' && /^\d{1,14}$/.test(x.s) && Number.isInteger(x.d) && x.d>=0 && x.d<=100 && typeof x.h==='boolean')
  }catch{temporary=true}
  setSaved()
}
function isHere(item){return current && item.s===current.s && item.d===dwell() && item.h===holds()}
function setSaved(){
  text('numSaved',saveList.length)
  const has=saveList.some(isHere)
  $('save').setAttribute('aria-pressed',String(has))
  $('save').title=has?'Remove saved pattern':'Save pattern'
  $('save').setAttribute('aria-label',$('save').title)
}
function persist() {
  try{localStorage.setItem(stored,JSON.stringify(saveList))}catch{temporary=true}
  setSaved()
}
function drawer(saved){
  pause()
  text('drawerTitle',saved?'Saved patterns':'Guide')
  $('drawerBody').innerHTML=saved?(temporary?'<p class="hint">Storage is limited to this session.</p>':'')+(saveList.length?
    saveList.map((item,k)=>`<div class="saved-row"><button data-load="${k}">${rose(item.s,true)}<span>${item.s}<small>Dwell ${(item.d/100).toFixed(2)} · ${item.h?'Held':'Thrown'} 2s</small></span></button><button class="btn icon-btn" data-remove="${k}" aria-label="Remove ${item.s}">${icon('x')}</button></div>`).join(''):
    '<p>Use the bookmark beside Play to keep a pattern with its dwell and hold settings.</p>'):$('manual').innerHTML
  if(!$('drawer').open) $('drawer').showModal()
  $('drawer').scrollTop=0
}
function download(name,data,type){
  const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a')
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(u),30000)
}
function exportCSV() {
  const rows=[['digits','calendar_iso','props','written_beats','least_period','hand_prop_period','sum','root','master','palindrome','prime_number','prime_cycle','dwell','hold_twos','timing_feasible','all_air_fraction','mixed_fraction','all_held_fraction']]
  for(const {s,label} of hits) {
    const m=inspect(s),g=grip(s,dwell(),holds())
    rows.push([s,label,m.b,m.n,m.period,m.route,m.sum,m.root,m.master||'',m.palindrome,m.integerPrime,m.cyclePrime,dwell()/100,holds(),!!g,...(g?g.shares:['','',''])])
  }
  download('grip-patterns.csv',rows.map(row=>row.map(field=>`"${field}"`).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8')
}
function inspectValue(raw) {
  setMode('inspect')
  $('raw').value=raw;run({close:true})
  $('output').scrollIntoView({block:'nearest'})
}
function shortestExtension(s) {
  for(let n=1;n<=Math.min(4,14-s.length);n++) {
    if(search({mask:s+'?'.repeat(n)},1).count)return n
  }
  return 0
}
function action(name){
  if(name==='edit'){
    mobileForm(true);$('generator').scrollIntoView({block:'start'});return
  }
  if(name==='slow'){$('dwell').value=40;timeChange();return}
  if(name==='timeReset'){$('dwell').value=40;$('hold').checked=true;updateFields()}
  if(name==='master'){
    const root=$('root').value
    setMode('numbers');$('root').value=root;$('beauty').value='palindrome'
    updateFields();$('length').value='11';$('props').value=+root/11
  }
  if(name==='clear')setMode(kind)
  if(name==='extend'){
    const mask=current.s+'?'.repeat(shortestExtension(current.s))
    setMode('numbers');$('mask').value=mask;$('more').open=true;updateFields()
  }
  if(name==='match'||name==='shuffle'){
    setMode('numbers')
    if(name==='shuffle') {
      $('mask').value=current.s;$('permute').checked=true;$('more').open=true
    } else {
      $('root').value=current.root;$('length').value='0'
      toast(`Matching digital root ${current.root} across 1–7 digits`)
    }
    updateFields()
  }
  run({close:true})
  $('output').scrollIntoView({block:'nearest'})
}
function setup(){
  drawIcons()
  function fill(id,n,format=String){
    for(let i=1;i<=n;i++) $(id).add(new Option(format(i),String(i)))
  }
  fill('length',14);fill('high',9);fill('props',9);fill('root',9,i=>`Digital root ${i}`)
  for(const k of [11,22,33]) $('root').add(new Option(`Master number ${k}`,String(k)))
  setMode('numbers')
  $('beauty').value='palindrome';$('primality').value='both'
  fetchSaved()
  document.querySelectorAll('[data-kind]').forEach(btn=>btn.onclick=()=>{
    if(kind===btn.dataset.kind)return
    setMode(btn.dataset.kind)
    if(kind==='inspect'){$('raw').focus();$('raw').select()}
    run()
  })
  $('basic-siteswaps').onchange=({target})=>{
    if(target.value)inspectValue(target.value)
    target.selectedIndex=0
  }
  $('reset').onclick=()=>{setMode(kind);if(kind==='inspect')$('raw').value='72227';run()}
  $('openFilters').onclick=()=>mobileForm(true)
  $('quick').onclick=()=>{
    if(kind==='inspect'){setMode('numbers');mobileForm(true)}
    else run({random:true,close:true})
  }
  $('generator').onsubmit=e=>{e.preventDefault();run({random:true,close:true})}
  $('mask').oninput=updateFields
  for(const id of ids) {
    $(id).onchange=()=>{
      updateFields()
      if((id==='beauty'||id==='rule') && +$('length').value>8 && !longSearch()){
        $('length').value='8';toast('Use up to 8 free digits with these filters')
      }
      if(id==='mask' || id==='permute'||id==='from'||id==='to')return
      run()
    }
  }
  $('prev').onclick=()=>{if(page>0) {page--;renderList()}}
  $('next').onclick=()=>{if((page+1)*pageSize<hits.length) {page++;renderList()}}
  $('list').onclick=e=>{
    const b=e.target.closest('[data-result]')
    if(!b)return
    const ix=+b.dataset.result
    choose(ix)
    $('list').querySelector(`[data-result="${ix}"]`).focus({preventScroll:true})
    if($('output').getBoundingClientRect().top<0) $('output').scrollIntoView({block:'start'})
  }
  $('dwell').oninput=()=>{pause();refreshTiming()}
  $('dwell').onchange=timeChange
  $('hold').onchange=timeChange
  $('play').onclick=play
  $('sound').onclick=()=>{
    if(sound) {mute();return}
    sound=true;$('sound').innerHTML=icon('sound');$('sound').setAttribute('aria-pressed','true')
    enableAudio()
    if(!running)note(current.a.find(h=>h && h!==2)||2,0)
  }
  $('keys').onclick=e=>{if(e.target.dataset.index!=null)step(+e.target.dataset.index)}
  $('track').onclick=e=>{
    const rect=$('track').getBoundingClientRect()
    step(Math.max(0,Math.min(current.n-.0001,current.n*(e.clientX-rect.left)/rect.width)))
  }
  $('drawing').onclick=e=>{
    const elem=e.target.closest('[data-tick],[data-beat]')
    if(elem)step(Number(elem.dataset.tick??elem.dataset.beat))
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  $('save').onclick=()=>{
    const index=saveList.findIndex(isHere)
    if(index>=0)saveList.splice(index,1)
    else saveList.unshift({s:current.s,d:dwell(),h:holds()})
    persist();toast(index>=0?'Removed from saved patterns':temporary?'Saved for this session':'Pattern and timing saved')
  }
  $('copy').onclick=async()=>{
    const s=current.s
    try {await navigator.clipboard.writeText(s);toast(`Copied ${s}`)}
    catch{
      const range=document.createRange()
      range.selectNodeContents($('word'))
      const sel=getSelection()
      sel.removeAllRanges();sel.addRange(range)
      try {if(document.execCommand('copy')){sel.removeAllRanges();toast(`Copied ${s}`);return}} catch{}
      toast('Digits selected. Use Copy in your browser.')
    }
  }
  $('download').onclick=()=>download(`grip-${current.s}.svg`,rose(current.s,false,true),'image/svg+xml;charset=utf-8')
  $('csv').onclick=exportCSV
  $('offline').onclick=()=>download('index.html',sourceHTML,'text/html;charset=utf-8')
  $('guide').onclick=()=>drawer(false)
  $('saves').onclick=()=>drawer(true)
  $('close').onclick=()=>$('drawer').close()
  $('drawer').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.dataset.remove!=null){saveList.splice(+btn.dataset.remove,1);persist();drawer(true)}
    if(btn.dataset.load!=null){
      const item=saveList[+btn.dataset.load]
      $('drawer').close();$('dwell').value=item.d;$('hold').checked=item.h;inspectValue(item.s)
    }
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.dataset.study){
      $('dwell').value=40
      inspectValue(btn.dataset.study)
    }
    if(btn.dataset.example)inspectValue(btn.dataset.example)
    if(btn.dataset.action)action(btn.dataset.action)
  })
  const q=new URLSearchParams(location.hash.slice(1))
  const word=q.get('s')
  if(word && /^\d{1,14}$/.test(word)) {
    if(q.has('d') && /^\d{1,3}$/.test(q.get('d'))) $('dwell').value=Math.min(100,+q.get('d'))
    if(q.get('hold')==='0')$('hold').checked=false
    setMode('inspect');$('raw').value=word
  }
  run({prefer:'72227'})
}
const sourceHTML='<!doctype html>\n'+document.documentElement.outerHTML
setup()
