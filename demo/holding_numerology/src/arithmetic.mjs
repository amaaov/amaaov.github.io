// Grip arithmetic · пюn27. Integer schedules, without flight or contact modelling.
// Indices start at 0. Lane 0 = R, 1 = L. All internal periods are named-hand periods.
export const limits = Object.freeze({period:240, edges:512, height:9999, scale:999, swapFields:32})
const assert = (ok,why)=>{ if(!ok) throw new Error(why) }
const range = n=>Array.from({length:n},(_,i)=>i)
const sum = a=>a.reduce((s,x)=>s+x,0)
const unique = a=>[...new Set(a)]
const mod = (a,m)=>((a%m)+m)%m
export const gcd = (a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a}
const lcm = (a,b)=>a/gcd(a,b)*b
const divisors = n=>range(n).map(i=>i+1).filter(d=>n%d===0)
const lane = h=>h?'L':'R'
const slot = (t,h)=>2*t+h
const slotName = v=>lane(v%2)+'@'+Math.floor(v/2)
const strHeight = n=>n<10?String(n):'{'+n+'}'
const dim = n=>n===0?'empty':'closed'
const periodOf = xs=>divisors(xs.length).find(d=>xs.every((v,i)=>v===xs[i%d]))
const validateScale = k=>assert(Number.isInteger(k)&&k>=1&&k<=limits.scale,'Choose an integer multiplier from 1 to 999.')
export const digitRoot = s=>s===0?0:1+mod(s-1,9)
export function numberFacts(n){
 assert(Number.isSafeInteger(n)&&n>=0&&n<=5200000000,'Number outside this small score domain.')
 const root=digitRoot(n)
 if(n===0)return {n,root,factors:null,rad:null,squarePart:null,kernel:null,divisorCount:null,prime:false}
 let r=n,rad=1,squarePart=1,kernel=1,divisorCount=1
 const factors=[]
 for(let p=2;p<=r/p;p+=(p===2?1:2)){
  if(r%p)continue
  let e=0
  while(r%p===0){r/=p;e++}
  factors.push([p,e]);rad*=p;squarePart*=p**Math.floor(e/2);if(e%2)kernel*=p;divisorCount*=e+1
 }
 if(r>1){factors.push([r,1]);rad*=r;kernel*=r;divisorCount*=2}
 return {n,root,factors,rad,squarePart,kernel,divisorCount,prime:factors.length===1&&factors[0][1]===1}
}
export function parse(input){
 assert(typeof input==='string','Enter a score as text.')
 const text=input.replace(/\s+/g,'')
 assert(text.length>0&&text.length<=6000,'Use a nonempty score up to 6000 characters.')
 let i=0,t=0,pairs=0,singles=0,multiplex=false,star=false
 const fields=[],base=[],packets=[]
 const at=()=>text[i]||''
 const need=(c)=>{assert(at()===c,'Expected '+c+' at position '+(i+1)+'.');i++}
 function field(hand,bracket){
  const pos=i
  let h
  if(at()==='{'){
    i++;let a=i
    while(/\d/.test(at()))i++
    assert(i>a&&i-a<=4,'Use {0} through {9999}.'); h=Number(text.slice(a,i));need('}')
  }else if(/[0-9a-wyz]/.test(at())) h=parseInt(text[i++],36)
  else throw Error('Expected a height at position '+(i+1)+'. Use {33} for height 33.')
  const end=i, x=at()==='x'
  if(x)i++
  const forced=at()==='T'
  if(forced)i++
  assert(h>0||(!x&&!forced&&!bracket),'Use 0 alone, without a suffix or brackets.')
  const f={pos,end,h,x,forced,t,hand,index:fields.length}
  fields.push(f); if(h)base.push(f)
  return f
 }
 function cell(hand){
  if(at()!=='[')return [field(hand,false)]
  multiplex=true;i++;let list=[]
  while(at()!==']'&&at()!=='')list.push(field(hand,true))
  need(']');assert(list.length>=2,'A bracket needs at least two positive entries.');return list
 }
 while(i<text.length&&at()!=='*'){
  if(at()==='('){
   i++;const left=cell(1);need(',');const right=cell(0);need(')')
   const bang=at()==='!'; if(bang)i++
   packets.push({t,left,right,bang});t+=bang?1:2;pairs++
  }else{
   const single=cell(t%2);packets.push({t,single}); t++;singles++
  }
  assert(t<=limits.period&&base.length<=limits.edges,'Score exceeds the period or action limit.')
 }
 if(at()==='*'){i++;star=true}
 assert(i===text.length&&t>0,'A single optional * can follow a complete score.')
 const repeat=star||t%2?2:1, P=t*repeat, T=star?P:t
 assert(P<=limits.period&&base.length*repeat<=limits.edges,'Use at most 240 named ticks and 512 positive actions.')
 const edges=[]
 for(let j=0;j<repeat;j++)for(const f of base)edges.push({id:edges.length,t:f.t+t*j,hand:f.hand^j,h:f.h,x:f.x,forced:f.forced,field:f.index,layer:'A'})
 const kind=(pairs&&singles?'hybrid':pairs?'sync':'async')+(multiplex?' · multiplex':'')
 return {text,T,P,packetCount:packets.length*(star?2:1),kind,edges,fields,star,vanilla:/^[0-9]+$/.test(text),
  writtenHeights:fields.map(f=>f.h),sum:sum(base.map(e=>e.h))*(star?2:1)}
}
export function stack(A,B,offset=0,mirror=false){
 assert(Number.isSafeInteger(offset)&&Math.abs(offset)<=99999,'Use an integer phase within ±99999.')
 const P=lcm(A.P,B.P)
 assert(P<=limits.period,'Combined named period exceeds 240 ticks.')
 assert(P/A.P*A.edges.length+P/B.P*B.edges.length<=limits.edges,'Combined score exceeds 512 actions.')
 const edges=[]
 for(const [s,j] of [[A,0],[B,1]])for(let start=0;start<P;start+=s.P)for(const e of s.edges){
  edges.push({...e,t:mod(e.t+start+(j?offset:0),P),hand:e.hand^(j&&mirror?1:0),layer:j?'B':'A'})
 }
 edges.sort((a,b)=>a.t-b.t||a.hand-b.hand)
 edges.forEach((e,i)=>e.id=i)
 return {text:A.text+' + '+B.text,T:P,P,kind:'stack',edges,fields:[],star:false,vanilla:false,
  packetCount:null,writtenHeights:edges.map(e=>e.h),sum:sum(edges.map(e=>e.h)),offset,mirror}
}
// At k=1 this restores the original numeric heights. The x bit stays attached to its slot.
export function scaledText(s,k=1){
 validateScale(k)
 if(s.kind==='stack')return null
 let out=s.text
 for(const f of s.fields.slice().reverse())out=out.slice(0,f.pos)+strHeight(k*f.h)+out.slice(f.end)
 return out
}
function destination(e,P,k){
 const h=k*e.h
 return slot((e.t+h)%P,e.hand^(h%2)^Number(e.x))
}
function delta(s,k){
 const D=new Int32Array(2*s.P)
 for(const e of s.edges){D[slot(e.t,e.hand)]--;D[destination(e,s.P,k)]++}
 return D
}
const defect = D=>D.reduce((m,x)=>m+Math.max(0,x),0)
export function scaleChart(s){
 const step=s.P/s.edges.reduce((g,e)=>gcd(g,e.h),s.P)
 const error=range(step).map(i=>defect(delta(s,i+1)))
 const period=periodOf(error.map(x=>!x))
 const good=range(period).filter(k=>error[mod(k-1,step)]===0)
 return {step,period,good,error}
}
// A compact exact certificate for the forbidden k classes of decimal vanilla words.
export function forbidden(s){
 if(!s.vanilla)return null
 const a=s.writtenHeights,n=a.length,classes=new Map()
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const diff=a[i]-a[j],g=gcd(diff,n)
  if((j-i)%g)continue
  const m=n/g
  let r=0
  while(mod(r*diff-(j-i),n)!==0)r++
  const key=r+'/'+m
  if(!classes.has(key))classes.set(key,{r,m,pairs:0,witness:[i,j]})
  classes.get(key).pairs++
 }
 return [...classes.values()].sort((a,b)=>a.m-b.m||a.r-b.r)
}
// Exact squared Fourier energy of the defects at each exact character order.
// Group by divisors and subtract smaller orders. No trigonometry or tolerance.
export function frequency(D,P){
 const out=[]
 for(const d of divisors(P)){
  const R=range(d).map(()=>0), L=R.slice()
  for(let t=0;t<P;t++){R[t%d]+=D[2*t];L[t%d]+=D[2*t+1]}
  let time=0,hand=0
  for(let j=0;j<d;j++){time+=d*(R[j]+L[j])**2;hand+=d*(R[j]-L[j])**2}
  for(const z of out)if(d%z.d===0){time-=z.time;hand-=z.hand}
  out.push({d,time,hand})
 }
 return out
}
function components(s,k,from,to){
 const touched=new Set(),parts=[]
 for(let v=0;v<from.length;v++){
  if(!from[v].length||touched.has(v))continue
  const todo=[v],sites=[],events=[]
  while(todo.length){
   const a=todo.pop();if(touched.has(a))continue
   touched.add(a);sites.push(a)
   for(const id of from[a]){events.push(id);todo.push(destination(s.edges[id],s.P,k))}
   for(const id of to[a])todo.push(slot(s.edges[id].t,s.edges[id].hand))
  }
  parts.push({sites:sites.map(slotName),events,props:sum(events.map(i=>k*s.edges[i].h))/s.P,
   unique:sites.every(a=>from[a].length===1)})
 }
 return parts
}
export function inspect(s,k=1){
 if(typeof s==='string')s=parse(s)
 validateScale(k)
 const {P,T}=s, from=range(2*P).map(()=>[]),to=range(2*P).map(()=>[])
 let wraps=0
 for(const e of s.edges){
  from[slot(e.t,e.hand)].push(e.id);to[destination(e,P,k)].push(e.id)
  wraps+=Math.floor((e.t+k*e.h)/P)
 }
 const D=from.map((q,i)=>to[i].length-q.length)
 const error=defect(D), balanced=error===0, S=k*s.sum, props=balanced?S/T:null
 const timeError=sum(range(P).map(i=>Math.max(0,D[2*i]+D[2*i+1])))
 const moment=sum(D.map((v,i)=>Math.floor(i/2)*v))
 assert(wraps*P+moment===S*(P/T),'Period identity failed.')
 const slots=range(2*P).map(v=>({v,at:slotName(v),t:Math.floor(v/2),hand:lane(v%2),
   out:from[v],in:to[v],diff:D[v]}))
 const graph=s.edges.map(e=>({id:e.id,layer:e.layer,source:slotName(slot(e.t,e.hand)),
  h:e.h*k,x:e.x,forced:e.forced,target:slotName(destination(e,P,k)),due:e.t+k*e.h}))
 const parts=balanced?components(s,k,from,to):[]
 const status=balanced?dim(S):'invalid'
 return {text:s.text,scaled:scaledText(s,k),kind:s.kind,packetCount:s.packetCount,T,P,k,S,root:digitRoot(S),
  status,balanced,props,error,timeError,handError:error-timeError,peak:Math.max(...from.map(q=>q.length)),
  wraps,moment,graph,slots,parts,energy:frequency(D,P)}
}
export function measures(s,k=1){
 validateScale(k)
 const a=s.kind==='stack'?s.writtenHeights:s.writtenHeights.concat(s.star?s.writtenHeights:[])
 const vals=a.map(h=>h*k),positive=vals.filter(Boolean)
 const distinct=unique(vals).sort((a,b)=>a-b)
 const heights=distinct.map(n=>({...numberFacts(n),count:vals.filter(x=>x===n).length}))
 const owners={}
 for(const row of heights)for(const [p] of row.factors||[])(owners[p]??=[]).push(row.n)
 for(const row of heights)row.exclusive=(row.factors||[]).map(([p])=>p).filter(p=>owners[p].length===1)
 const g=positive.reduce(gcd,0)
 const S=s.sum*k, W=s.vanilla&&k===1&&s.text.length<=8?numberFacts(Number(s.text)):null
 return {T:numberFacts(s.T),P:numberFacts(s.P),S:numberFacts(S),word:W,
  gcd:g||null,primitive:g?positive.map(x=>x/g):[],heights,owners,
  repeatRoots:range(9/gcd(S,9)).map(i=>digitRoot((i+1)*S))}
}

// An observed one-off loss is external to the periodic score.
// The chosen continuation is one matching of incoming and outgoing action slots.
// A one-time replacement at the first missed slot makes the original plan possible again.
export function misses(s,k=1,hold=true){
 const a=inspect(s,k)
 if(a.status!=='closed')return []
 return a.graph.filter(e=>!(hold&&e.h===2&&!e.x&&!e.forced))
}
export function traceLoss(s,id,k=1,hold=true){
 const a=inspect(s,k)
 assert(a.status==='closed','A loss trace needs a balanced nonempty score.')
 const hit=a.graph[id]
 assert(hit&&!(hold&&hit.h===2&&!hit.x&&!hit.forced),'Choose a scheduled release. Held twos have no airborne lease.')
 const next=[]
 for(const v of a.slots){
  const incoming=v.in.slice().sort((i,j)=>a.graph[j].h-a.graph[i].h||i-j)
  incoming.forEach((eid,j)=>next[eid]=v.out[j])
 }
 const rows=[];let cur=id,clock=s.edges[id].t
 do{
  const e=a.graph[cur]
  clock+=e.h
  const options=a.slots[destination(s.edges[cur],s.P,k)].out
  rows.push({lostRoute:cur,missingAt:e.target,absoluteTick:clock,candidates:options.slice(),selected:next[cur]})
  cur=next[cur]
 }while(cur!==id)
 return {id,before:a.props,after:a.props-1,replaceAt:rows[0].absoluteTick,lane:rows[0].missingAt[0],
   cycleTicks:clock-s.edges[id].t,rows}
}
// Exchange the numeric heights of two typed fields. Hand, x, T and brackets stay put.
export function swaps(s,k=1){
 if(s.kind==='stack'||s.fields.length>limits.swapFields)return null
 validateScale(k)
 const found=[]
 for(let i=0;i<s.fields.length;i++)for(let j=i+1;j<s.fields.length;j++){
  const a=s.fields[i],b=s.fields[j]
  if(a.h===b.h)continue
  const word=s.text.slice(0,a.pos)+strHeight(b.h)+s.text.slice(a.end,b.pos)+strHeight(a.h)+s.text.slice(b.end)
  let r
  try{r=parse(word)}catch{continue}
  if(defect(delta(r,k))===0)found.push({i,j,word})
 }
 return found
}
export function report({a,b='',offset=0,mirror=false,k=1,hold=true,loss=null}){
 const x=parse(a),y=b.trim()?parse(b):null,s=y?stack(x,y,offset,mirror):x
 const scored=inspect(s,k)
 const eligible=scored.status==='closed'?scored.graph.filter(e=>!(hold&&e.h===2&&!e.x&&!e.forced)):[]
 return {input:{a,b,offset,mirror,k,hold,loss},score:scored,
  phaseSearch:y?phaseSearch(x,y,k):null,layerErrors:y?[defect(delta(x,k)),defect(delta(y,k))]:null,
  measures:measures(s,k),multipliers:scaleChart(s),directions:directions(s),forbidden:forbidden(s),swaps:swaps(s,k),
  releases:eligible.map(e=>e.id),loss:loss===null?null:traceLoss(s,loss,k,hold)}
}


// For prime written length the slopes of the height graph control all k residues.
export function directions(s){
 if(!s.vanilla||!numberFacts(s.T).prime)return null
 const p=s.T,a=s.writtenHeights,slopes=new Set()
 const inv=range(p).map(q=>q?range(p).find(r=>q*r%p===1):0)
 for(let i=0;i<p;i++)for(let j=i+1;j<p;j++)slopes.add(mod((a[j]-a[i])*inv[j-i],p))
 const good=range(p).filter(k=>!k||!slopes.has(p-inv[k]))
 const type=slopes.size===1?(slopes.has(0)?'constant residues':'nonconstant affine'):'nonlinear'
 const bound=type==='nonlinear'?(p-1)/2:null
 return {p,type,slopes:[...slopes].sort((a,b)=>a-b),good,bound}
}


// With exchange allowed the signed defects add. Scan B's distinct time shifts
// and both lane assignments over the exact common frame.
export function phaseSearch(A,B,k=1){
 validateScale(k)
 const P=stack(A,B).P
 const da=delta(A,k),db=delta(B,k)
 const oa=new Int32Array(2*A.P),ob=new Int32Array(2*B.P)
 A.edges.forEach(e=>oa[slot(e.t,e.hand)]++)
 B.edges.forEach(e=>ob[slot(e.t,e.hand)]++)
 const points=[]
 for(const mirror of [false,true])for(let offset=0;offset<B.P;offset++){
  let error=0,peak=0
  for(let v=0;v<2*P;v++){
   const j=v%da.length, u=mod(v-2*offset,db.length)^Number(mirror)
   error+=Math.max(0,da[j]+db[u]);peak=Math.max(peak,oa[j]+ob[u])
  }
  points.push({offset,mirror,error,peak})
 }
 return {period:B.P,points}
}

