// UI · self-contained browser bundle. Source inputs shown with textContent or escaped.
const $=id=>document.getElementById(id)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const list=a=>a.length?a.join(', '):'—'
const mono=x=>'<code>'+esc(x)+'</code>'
const fmt=x=>x.toLocaleString('en-US')
function table(head,rows,cls=''){
 const tr=(r,t)=>'<tr>'+r.map(v=>'<'+t+'>'+v+'</'+t+'>').join('')+'</tr>'
 return '<div class="scroll"><table class="'+cls+'"><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(r=>tr(r,'td')).join('')+'</tbody></table></div>'
}
const note=(s,w=false)=>'<p class="note'+(w?' warn':'')+'">'+s+'</p>'
const hint=s=>'<p class="hint">'+s+'</p>'
const examples=[
 ['5340 ×2','5340',2],['×8','5340',8],['531','531'],['513','513'],['55500','55500',1,'','rule'],['34512','34512',1,'','rule'],['53403','53403',1,'','rule'],
 ['(4x,2)','(4x,2)'],['(4x,2x)','(4x,2x)'],['5(2,4)1','5(2,4)1'],['24[54]','24[54]'],['21 + 12','21',1,'12'],['Drop · [33]','[33]',1,'','loss']
]
$('presets').innerHTML=examples.map(([name],i)=>'<button data-ex="'+i+'">'+esc(name)+'</button>').join('')
let current=null, tab='flow', choice=null, keep=true
function showExample([name,a,k=1,b='',focus='flow']){
 $('a').value=a;$('k').value=k;$('b').value=b;$('offset').value=0;$('mirror').checked=false;showLayer(!!b);tab=focus;refresh()
}
function showLayer(on){
 $('brow').hidden=!on;$('toggle').textContent=on?'− Remove B':'+ Stack B'
}
function topLine(r){
 const a=r.score, m=r.measures, S=a.S, ok=a.balanced
 let warn=''
 if(r.layerErrors){
  const [x,y]=r.layerErrors
  warn=note('Unmatched returns in each separate loop &nbsp; A '+x+' · B '+y+'. '+(x&&y&&ok?'Their excesses and shortages cancel in the combined loop. This allows exchange between layers.':'The combined check permits shared hand slots.'))
 }
 const status=(a.status==='empty'?'Empty':ok?'Closed':a.error+' unmatched '+(a.error===1?'return':'returns'))
 let eq=ok?mono(S+' = '+a.T+' × '+a.props)+' · the planned inventory is integral.':mono(S+' / '+a.T+' = '+(Number.isInteger(S/a.T)?S/a.T:(S/gcd(S,a.T))+'/'+(a.T/gcd(S,a.T))))+(S%a.T?' · a fraction rules out closure.':' · an integer average can hide a collision.')
 const title=a.scaled||(a.text+' · ×'+a.k)
 const metrics=[['Base ticks T',a.T],['Sum S',S],['Digital root',a.root],['rad(S)',m.S.rad??'—'],['Props',a.props??'—'],['Slot errors',a.error]]
 $('summary').innerHTML=`<div class="split"><span class="cap">${esc(a.kind)} · k = ${a.k}</span><span class="tag ${ok?'':'bad'}">${status}</span></div>
 <h2 class="mono">${esc(title)}</h2><div class="vals">${metrics.map(([n,v])=>'<div><b>'+v+'</b><small>'+n+'</small></div>').join('')}</div>
 <p>${eq}</p>${warn}${hint('The named-hand check spans '+a.P+' ticks. '+(a.P>a.T?'It includes a second, hand-swapped pass. ':'')+'Peak scheduled actions per hand and tick · '+a.peak+'.')}`
 const c=r.multipliers
 const count=Math.max(8,c.step)
 let pick=range(count).map(i=>i+1)
 if(a.k>count&&!pick.includes(a.k))pick=[a.k,...pick]
 const buttons=pick.map(k=>{
  const z=c.error[(k-1)%c.step]
  return `<button data-k="${k}" class="${z?'bad':''} ${k===a.k?'sel':''}" aria-label="Multiplier ${k}, ${z} slot errors">×${k}<small>${z?z+' off':'closes'}</small></button>`
 })
 $('scales').innerHTML='<h3>Try another height multiplier</h3><div class="rail">'+buttons.join('')+'</div>'+hint(ruleText(c)+' The row can show repeated classes.')
 const el=$('scales').querySelector('.sel')
 if(el)el.parentNode.scrollLeft=Math.max(0,el.offsetLeft-el.parentNode.offsetLeft-el.parentNode.clientWidth/2+30)
}
function ruleText(c){
 if(!c.good.length)return 'No positive integer k closes this score.'
 if(c.period===1)return 'Every positive integer k closes this score.'
 return 'Legal when k mod '+c.period+' belongs to {'+list(c.good)+'}. Residue 0 means positive multiples of the modulus.'
}
function slotGrid(a){
 const header='<tr><th>Tick</th>'+range(a.P).map(t=>'<th>'+t+'</th>').join('')+'</tr>'
 let body=''
 for(const h of [0,1])for(const key of ['out','in']){
  let row='<tr><td>'+lane(h)+(key==='out'?' actions':' returns')+'</td>'
  for(let t=0;t<a.P;t++){
   const v=a.slots[2*t+h], diff=v.diff
   row+='<td class="'+(key==='in'&&diff?(diff>0?'excess':'short'):'')+'">'+(v[key].length||'·')+'</td>'
  }
  body+=row+'</tr>'
 }
 return '<div class="scroll"><table class="score"><thead>'+header+'</thead><tbody>'+body+'</tbody></table></div>'
}
function graphPic(a){
 const vs=a.slots.filter(v=>v.in.length||v.out.length)
 if(!vs.length||vs.length>20||a.graph.length>48)return ''
 const H=Math.max(98,vs.length*29+42),W=542
 const y=new Map(vs.map((v,i)=>[v.at,37+29*i]))
 let nodes='',lines=''
 for(const v of vs){
  const j=y.get(v.at),color=v.diff>0?'#ab4229':v.diff<0?'#364f93':'#126a65'
  nodes+=`<text x="78" y="${j+5}" text-anchor="end">${v.at} · ${v.out.length}</text><circle cx="92" cy="${j}" r="4" fill="#204b50"/>
  <text x="442" y="${j+5}" fill="${color}">${v.at} · ${v.in.length}</text><circle cx="428" cy="${j}" r="4" fill="${color}"/>`
 }
 for(const e of a.graph){
  const s=y.get(e.source),t=y.get(e.target)
  const v=vs.find(v=>v.at===e.target),dup=v.in.filter(id=>a.graph[id].source===e.source)
  const bend=dup.length>1?Math.max(-18,Math.min(18,9*(dup.indexOf(e.id)-(dup.length-1)/2))):0
  lines+=`<path d="M92 ${s} C235 ${s+bend} 285 ${t+bend} 428 ${t}" stroke="${v.diff>0?'#be482a':e.layer==='B'?'#76547a':'#148077'}" fill="none" stroke-width="2.2" stroke-opacity=".8"><title>${e.layer} · #${e.id} · ${e.source} → ${e.target} · h = ${e.h}</title></path>`
 }
 return `<div class="lattice"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Each line runs from a scheduled action on the left to its return slot on the right. Counts appear beside each hand and tick." xmlns="http://www.w3.org/2000/svg"><g font-family="sans-serif" font-size="14" fill="#1e3d3f"><text x="10" y="14" font-size="12">ACTIONS</text><text x="442" y="14" font-size="12">RETURNS</text>${lines}${nodes}</g></svg></div>`
}
function flow(r){
 const a=r.score,off=a.slots.filter(v=>v.diff)
 const parts=a.parts.map((c,i)=>[i+1,c.props,c.unique?'forced':'local choices',list(c.sites)])
 let msg=a.status==='empty'?'All slots are rests. No prop is scheduled.':a.balanced?'Every hand receives exactly as many scheduled returns as it needs at each tick.':a.timeError===0?'All times balance after pooling the hands. The failure is entirely in hand assignment.':a.timeError+' excess returns remain after pooling both hands at each tick. '+a.handError+' more appear when hands are distinguished.'
 const labels=off.map(v=>[v.at,v.out.length,v.in.length,(v.diff>0?'+':'')+v.diff,list(v.in.map(id=>a.graph[id].source))])
 return '<h2>Which slots disagree?</h2>'+note(msg,!a.balanced)+graphPic(a)+slotGrid(a)+hint('R@0 means right hand at tick 0. Dots are zero. Orange marks extra returns and blue marks shortages. Lines show routing, not spatial trajectories.')+
 (off.length?table(['Slot','Actions','Returns','Net','From'],labels):'')+
 shiftOptions(r)+(parts.length?'<h3>Connected groups of routes</h3>'+table(['Group','Props','Pairing','Hand slots'],parts)+hint('Each group carries its own integer inventory. A multiplex can admit several ways to match labelled incoming and outgoing actions.'):'')+
 (a.graph.length?'<details><summary>All '+a.graph.length+' scheduled actions</summary>'+table(['ID','Layer','From','h','To','Due tick'],a.graph.map(e=>[e.id,e.layer,e.source,e.h+(e.x?'x':'')+(e.forced?'T':''),e.target,e.due]))+hint('Due tick is absolute for the first named frame. Targets wrap into the frame.')+'</details>':'')+
 '<h3>One exchange of two heights</h3>'+exchange(r)+rotationStudy(r)
}
function rotationStudy(r){
 if(r.forbidden===null||!r.score.S)return ''
 const digits=r.score.text.replaceAll('0','')
 const stackWord=digits.length===1?digits:'['+digits+']'
 return '<h3>Stack all rotations</h3><p>Align each of the '+r.score.T+' cyclic shifts on the same initial hand. Every beat now has one copy of each original positive action. The combined score closes with <b>'+r.score.S+' props</b> at this k, even if a single layer failed.</p><button data-rotation="'+stackWord+'">Open '+stackWord+' at ×'+r.score.k+'</button>'+hint('The button uses one repeated multiplex, keeping k. The height multiset is identical at every beat. Routing across layers is allowed.')
}
function exchange(r){
 if(r.swaps===null)return hint('Available for a single score with at most 32 written fields.')
 if(!r.swaps.length)return hint('No swap of two different numeric heights closes this score at the selected k.')
 return hint('The sum stays fixed. Each button loads the unscaled word, keeping k. Crossing marks and brackets stay at their slots.')+'<div class="strip">'+r.swaps.slice(0,32).map((w,i)=>'<button data-swap="'+i+'">'+esc(w.word)+'</button>').join('')+'</div>'+hint(r.swaps.length+' valid exchanges. Showing up to 32. JSON includes every result.')
}
function factors(f){
 return f.factors===null?'—':f.factors.map(([p,e])=>p+(e>1?'<sup>'+e+'</sup>':'')).join(' · ')||'1'
}
function radical(f){
 return f.n===0?'0':f.kernel===1?String(f.squarePart):(f.squarePart>1?f.squarePart:'')+'√'+f.kernel
}
function nums(r){
 const a=r.score,m=r.measures
 const rows=[['Sum',m.S],['Base ticks',m.T],['Named ticks',m.P],['Multiplier',numberFacts(a.k)]]
 if(a.props!==null)rows.push(['Props',numberFacts(a.props)])
 if(m.word)rows.push(['Written integer',m.word])
 return '<h2>Factors, radicals and square roots</h2>'+table(['Quantity','Value','Prime powers','rad','√ simplified','Root 10','Divisors'],rows.map(([t,f])=>[t,f.n,factors(f),f.rad??'—',radical(f),f.root,f.divisorCount??'—']))+
 hint('rad multiplies each distinct prime once. The square-free part under √ retains primes with odd exponents. Root 10 is the decimal digital root. At zero prime factors and rad are left unspecified.')+
 '<h3>Which primes belong to only one height?</h3>'+table(['Height','Count','Prime powers','rad','√ simplified','Exclusive primes'],m.heights.map(z=>[z.n,z.count,factors(z),z.rad??'—',radical(z),list(z.exclusive)]))+
 hint('Exclusive means absent from all other distinct positive heights. Repeated copies count together. Zero entries are ignored for divisibility. A stack counts positive actions across the whole common loop.')+
 (m.gcd?note('GCD of positive heights &nbsp; <b>'+m.gcd+'</b>. Divide by it to get the reduced ratios &nbsp; '+mono(m.primitive.join(' · '))+'. A reduction can change the landing slots.'):'')+
 '<h3>Rewrite the same phrase</h3>'+note('Digital roots for 1, 2, … copies &nbsp; <b>'+m.repeatRoots.join(' → ')+'</b> &nbsp; then repeat.')+
 '<p>For a closed score, S = T × b. Summing decimal digits preserves the residue modulo 9. The root is fixed once T and the prop count b are fixed. Repeating the notation changes T even when the performance stays the same.</p>'+
 hint('Written integer is shown for an unscaled decimal word of up to eight digits. For other scores the root uses the expanded height sum. Asterisks, braces and hand symbols carry no numeric value.')
}

function proof(r){
 const a=r.score,c=r.multipliers,d=r.directions, f=r.forbidden
 let p='<h2>All positive multipliers</h2>'+note(ruleText(c))+
 '<p>Every labelled destination repeats after '+c.step+' steps of k. The open or closed result repeats every '+c.period+'. The second period can be shorter because several routings can be legal.</p>'+
 '<div class="formula">Route period = P / gcd(P, h₁, …, hₘ) = '+c.step+'</div>'+
 hint('P is the full named-hand period. An extra full period changes neither the target tick nor the hand. These tests use all positive integer k, even when the input box displays only 1–999.')
 if(d){
  p+='<h3>Prime-length test on the original word</h3>'+note('Modulo '+d.p+' the graph is <b>'+d.type+'</b>. Slopes &nbsp; '+list(d.slopes)+'. Legal multiplier residues &nbsp; '+list(d.good)+'.')+
  '<p>Plot i against hᵢ in the field modulo '+d.p+'. Each nonzero slope m forbids exactly one k satisfying k·m = −1. Horizontal pairs never collide.</p>'+
  (d.bound?hint('The Rédei–Megyesi theorem bounds this nonlinear graph by '+d.bound+' legal residues. See the five-beat study below.'):hint('All heights lie on one line modulo the prime. A horizontal line allows all residues. Another line excludes one residue.'))
 }
 if(f){
  p+='<h3>Pairwise collision test</h3><div class="formula">k(hᵢ − hⱼ) ≡ j − i &nbsp; (mod '+a.T+')</div><p>For i &lt; j, a collision can occur exactly when gcd(hᵢ − hⱼ, '+a.T+') divides j − i. These conditions include virtual zero slots in the vanilla permutation test.</p>'
  p+=f.length?table(['Forbidden k','First pair i, j','Pairs in class'],f.map(q=>[q.r+' mod '+q.m,list(q.witness),q.pairs])):note('No pair can collide under any positive height multiplier.')
 }
 const z=a.S*(a.P/a.T)
 p+='<h3>Where did the average go?</h3><div class="formula">'+z+' = '+a.P+' × '+a.wraps+' + ('+a.moment+')</div>'+
 '<p>The left side is the height sum over the full named loop. Count every wrap around that loop, then add each tick times its net excess of returns. A zero correction is necessary for closure. Opposite errors can cancel.</p>'+
 '<h3>Exact periodic errors</h3>'+table(['Order d','Pooled hands','R − L'],a.energy.map(z=>[z.d,z.time,z.hand]))+
 hint('Squared Fourier energy grouped by exact order d, computed with integer sums. Pooled hands measures timing. R − L compares the two hands. All entries vanish exactly for a balanced score. Order 1 measures a constant bias.')
 return p
}
function lossPanel(r){
 const a=r.score, label='<label class="check"><input type="checkbox" id="keep" '+(keep?'checked':'')+'> Read plain noncrossing 2 as a hold</label>'
 let s='<h2>One scheduled return fails</h2>'+label+
 '<p>A drop is an observed loss of a viable capture. Here you declare one missing return and follow the planned actions that depended on it. A rest or an arithmetic collision alone supplies no evidence of a drop.</p>'
 if(!a.balanced)return s+note('Start with a closed score to isolate one loss. This score already has unmatched slots.',true)+'<h3>Possible repairs</h3>'+exchange(r)
 if(!r.releases.length)return s+note('No scheduled release is available under this hold convention.')
 const l=r.loss, g=a.graph[l.id]
 s+='<label for="which">Remove one return after this action</label><select id="which">'+r.releases.map(id=>{
  const e=a.graph[id]
  return '<option value="'+id+'" '+(id===l.id?'selected':'')+'>#'+e.id+' · '+e.layer+' · '+e.source+' → '+e.target+' · h '+e.h+'</option>'
 }).join('')+'</select>'
 s+=note('Active inventory &nbsp; <b>'+l.before+' → '+l.after+'</b>. The first missing action is due at <b>'+l.lane+' on absolute tick '+l.replaceAt+'</b>. An external replacement there would restore the scheduled count.',true)
 s+='<h3>If nobody replaces it</h3>'+table(['Tick','Slot','Missing action ID','Possible IDs'],l.rows.map(v=>[v.absoluteTick,v.missingAt,'#'+v.selected,list(v.candidates)]))+
 '<p>This dependency path repeats after '+l.cycleTicks+' ticks. It tracks one absent prop, even when several later actions go missing. You can also change the score and continue with fewer props.</p>'+
 hint('The first missed return is a deadline. The actual loss of control may happen earlier. At a multiplex the longest incoming duration is paired first, then action ID breaks ties. Outgoing actions use ID order. Other pairings can lead elsewhere. The model assumes no spare stock or retiming.')
 return s
}
function displayTab(){
 if(!current)return
 document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab===tab)))
 $('view').innerHTML=({flow,rule:proof,factors:nums,loss:lossPanel})[tab](current)
}
function refresh(preserve=false){
 if(!preserve)choice=null
 try{
  const args={a:$('a').value,b:$('brow').hidden?'':$('b').value,offset:Number($('offset').value),mirror:$('mirror').checked,k:Number($('k').value),hold:keep}
  const record=report(args)
  if(record.releases.length){
   if(!record.releases.includes(choice))choice=record.releases[0]
   const x=parse(args.a),s=args.b.trim()?stack(x,parse(args.b),args.offset,args.mirror):x
   record.loss=traceLoss(s,choice,args.k,keep)
   record.input.loss=choice
   record.loss.interpretation='Hypothetical removal of one return. No observation is inferred.'
  }
  current=record
  $('result').hidden=false;$('buttons').hidden=false;$('error').hidden=true
  topLine(record);displayTab()
 }catch(err){
  current=null;$('result').hidden=true;$('buttons').hidden=true;$('error').hidden=false;$('error').textContent=err.message
 }
}
$('inputs').addEventListener('submit',e=>{e.preventDefault();refresh()})
$('inputs').addEventListener('input',()=>refresh())
$('toggle').addEventListener('click',()=>{showLayer($('brow').hidden);refresh();if(!$('brow').hidden)$('b').focus()})
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button)return
 const d=button.dataset
 if(d.ex!==undefined)showExample(examples[Number(d.ex)])
 if(d.demo){showExample(['',d.demo,1,'','rule']);$('summary').scrollIntoView()}
 if(d.shift!==undefined){$('offset').value=d.shift;$('mirror').checked=d.flip==='1';refresh();$('summary').scrollIntoView()}
 if(d.rotation){$('a').value=d.rotation;tab='flow';refresh();$('summary').scrollIntoView()}
 if(d.k){$('k').value=d.k;refresh()}
 if(d.tab){tab=d.tab;displayTab()}
 if(d.swap!==undefined&&current){$('a').value=current.swaps[Number(d.swap)].word;tab='flow';refresh();$('summary').scrollIntoView()}
})
document.addEventListener('change',e=>{
 if(e.target.id==='keep'){keep=e.target.checked;refresh(true)}
 if(e.target.id==='which'){choice=Number(e.target.value);refresh(true)}
})
function saveFile(filename,type,body){
 const obj=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a')
 a.href=obj;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(obj),15000)
}
$('json').addEventListener('click',()=>{if(current)saveFile('grip-report.json','application/json',JSON.stringify(current,null,2))})
$('csv').addEventListener('click',()=>{
 if(!current)return
 const lines=['tick,hand,planned_actions,scheduled_returns,net,action_ids,return_ids',...current.score.slots.map(v=>[v.t,v.hand,v.out.length,v.in.length,v.diff,v.out.join('|'),v.in.join('|')].join(','))]
 saveFile('grip-slots.csv','text/csv;charset=utf-8',lines.join('\r\n')+'\r\n')
})
const params=new URLSearchParams(globalThis.location?.hash.slice(1))
if(/^\d{1,14}$/.test(params.get('s'))){
 $('a').value=params.get('s')
 $('k').value=/^[1-9]\d{0,2}$/.test(params.get('k'))?params.get('k'):1
}
refresh()

// Interactive phase comparisons. Lowest mismatch comes first, then lowest peak.
function shiftOptions(r){
 if(!r.phaseSearch)return ''
 const ps=r.phaseSearch,records=ps.points.slice().sort((a,b)=>a.error-b.error||a.peak-b.peak||a.offset-b.offset)
 const fine=records.filter(z=>!z.error)
 return '<h3>Which offsets can the layers share?</h3>'+
 note((fine.length?fine.length+' of '+records.length+' offset and hand choices close.':'No offset and hand choice closes this pair.')+' Candidates with fewer mismatches and lower peak hand demand come first.')+
 hint('Choose a row to apply the offset. Distinct settings can describe the same score. Export JSON for the complete scan.')+
 table(['B offset','B hands','Slot errors','Peak per hand'],records.slice(0,24).map(v=>[
  '<button class="tablebtn" data-shift="'+v.offset+'" data-flip="'+Number(v.mirror)+'">+'+v.offset+' ticks</button>',v.mirror?'swapped':'as written',v.error,v.peak]))
}
