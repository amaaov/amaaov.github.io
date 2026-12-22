/**
 * Grip clocks. Standalone ES module, no external dependencies.
 * node grip-clocks.mjs             # example, including four solutions
 * node grip-clocks.mjs --test      # consistency checks
 * node grip-clocks.mjs config.json # use your clock specification
 *
 * A hand tick requires a release. A prop tick requires a catch.
 * One slot per hand. Flight must be strictly positive. Dwell may be zero.
 * Geometry, impact, soft sync and controller timing are separate policies.
 * Times and BPM in the rational solver are integers or strings like "3/10".
 * irrationalCells uses exact pairs [a,b] for (a + b sqrt(2))/2 seconds.
 */
export const example = {
  cycleMs: 3000,
  hands: [
    {id: "L", bpm: 100, phaseMs: 0},
    {id: "R", bpm: 80, phaseMs: 250},
  ],
  props: [
    {id: "A", bpm: 120, phaseMs: 100},
    {id: "B", bpm: 40, phaseMs: 150},
    {id: "C", bpm: 20, phaseMs: 2300},
  ],
  dwellMs: [100, 450], minFlightMs: 100
}

function gcd(a,b) { while (b) [a,b]=[b,a%b]; return a }
const lcm = (a,b) => a/gcd(a,b)*b
function rational(x) {
  if(typeof x==="number" && !Number.isSafeInteger(x))
    throw new TypeError("Use an integer or a rational string")
  if(!["bigint","number","string"].includes(typeof x) || !/^\d+(?:\/[1-9]\d*)?$/.test(String(x)))
    throw new TypeError("Expected a nonnegative rational")
  const [a,b=1n] = String(x).split("/").map(BigInt)
  const g=gcd(a,b)
  return [a/g,b/g]
}
function str(n,d) {
  const g=gcd(n,d)
  return d===g?String(n/g):String(n/g)+"/"+String(d/g)
}
function grid(list) {
  const rationals=list.map(rational)
  const den=rationals.reduce((d,[,b])=>lcm(d,b),1n)
  return [den,rationals.map(([a,b])=>a*(den/b))]
}
function period(bpm) {
  const [n,d]=rational(bpm)
  if(n===0n) throw new RangeError("A stopped clock has no finite period")
  return str(60000n*d,n)
}
function clock(c) {
  const id=c.id
  if(typeof id!=="string"||!id)throw new TypeError("A clock needs a string id")
  const step=period(c.bpm)
  const phase=c.phaseMs??0
  const [, [a,b]]=grid([step,phase])
  if(b>=a)throw new RangeError("phaseMs must be in [0, period)")
  return {id,step,phase}
}

/** Stream a union of rational clocks with no cycle allocation.
 * Simultaneous events stay in one packet. A zero BPM clock is silent.
 * The caller bounds consumption. No empty ticks between events are generated.
 */
export function* pulses(specs) {
  const active=specs.filter(c=>rational(c.bpm)[0]!==0n).map(clock)
  if(!active.length)return
  const [den,vals]=grid(active.flatMap(c=>[c.step,c.phase]))
  const q=active.map((c,i)=>({id:c.id,step:vals[2*i],at:vals[2*i+1]}))
  for(;;) {
    const t=q.reduce((x,c)=>x<c.at?x:c.at,q[0].at)
    const ids=[]
    for(const c of q)if(c.at===t){ ids.push(c.id); c.at+=c.step }
    yield {atMs:str(t,den), ids}
  }
}

/** Exhaustive bounded search for a closed schedule on ONE specified cycle.
 * Any resource cutoff returns "partial", even if no solutions have been found.
 * A row starts at the catch; its release and next catch may cross the cut.
 */
export function solveCycle(spec,{maxEvents=512,maxNodes=100000,maxSolutions=512}={}) {
  for(const n of [maxEvents,maxNodes,maxSolutions])
    if(!Number.isSafeInteger(n)||n<1)throw new RangeError("Expected a positive search budget")
  const hands=spec.hands.map(clock), props=spec.props.map(clock)
  if(!hands.length||!props.length)throw new RangeError("Use at least one active hand and prop")
  for(const list of [props,hands])if(new Set(list.map(c=>c.id)).size!==list.length)
    throw new RangeError("Duplicate label in one domain")
  const clocks=[...hands,...props]
  const [den,vals]=grid([spec.cycleMs,...spec.dwellMs,spec.minFlightMs??0,...clocks.flatMap(c=>[c.step,c.phase])])
  const [T,lo,hi,fmin]=vals
  if(T<=0n||spec.dwellMs.length!==2||lo>hi)throw new RangeError("Bad cycle or dwell bounds")
  let nodes=0
  const solutions=[],cycleMs=str(T,den)
  const result=(status,reason)=>({status,reason,cycleMs,nodes,solutions})
  for(const [i,c] of clocks.entries()){
    c.step=vals[4+i*2];c.phase=vals[5+i*2]
    if(T%c.step) return result("invalid-period","The proposed cycle does not close clock "+c.id)
  }
  const count=group=>group.reduce((v,c)=>v+T/c.step,0n)
  if(count(hands)!==count(props))return result("unsat","Unequal release and catch counts")
  if(count(hands)+count(props)>BigInt(maxEvents))return result("partial","maxEvents")
  function expand(group) {
    const a=[]
    for(const c of group)for(let t=c.phase;t<T;t+=c.step)a.push({...c,t})
    return a.sort((x,y)=>x.t<y.t?-1:x.t>y.t?1:0)
  }
  const releases=expand(hands), catches=expand(props)
  const choices=catches.map((c,i)=>{
    const edges=[]
    for(const [j,h] of releases.entries()){
      // Consider a release in this cycle and in the next. With one mandatory
      // release per tick a grip cannot straddle the previous release on h.
      for(const end of [h.t,h.t+T]){
        const d=end-c.t, f=c.step-d
        if(d<lo||d>hi||d>h.step||f<=0n||f<fmin)continue
        edges.push({j,end,d,f,hand:h.id})
      }
    }
    return {i,edges}
  }).sort((a,b)=>a.edges.length-b.edges.length)
  if(!choices[0].edges.length)return result("unsat","Catch has no eligible release")
  const used=new Set(), chosen=[]
  let cutoff=""
  function search(k) {
    if(nodes>=maxNodes){cutoff="maxNodes";return}
    nodes++
    if(k===choices.length){
      if(solutions.length>=maxSolutions){cutoff="maxSolutions";return}
      solutions.push(catches.map((c,i)=>{
        const e=chosen[i]
        return {prop:c.id,hand:e.hand,catchMs:str(c.t,den),releaseMs:str(e.end,den),
          dwellMs:str(e.d,den),flightMs:str(e.f,den),nextCatchMs:str(c.t+c.step,den)}
      }))
      return
    }
    const {i,edges}=choices[k]
    for(const e of edges){
      if(used.has(e.j))continue
      used.add(e.j);chosen[i]=e
      search(k+1)
      used.delete(e.j)
      if(cutoff)return
    }
  }
  search(0)
  return result(cutoff?"partial":solutions.length?"solved":"unsat",
    cutoff|| (solutions.length?"All matchings enumerated":"No perfect matching"))
}

/** Deterministic nonperiodic selection for the FOUR example assignments.
 * Each block ends at a cut just after the release at its right edge.
 * Every grip has ended then. Across this cut only the next catch deadlines
 * persist. This construction presupposes unconstrained transfer geometry.
 */
function parity(n){
  let b=0
  while(n){ b^=Number(n&1n);n>>=1n }
  return b
}
export function* demoBlocks({start=0n,seed=0n}={}) {
  let k=BigInt(start)
  const offset=BigInt(seed)
  if(k<0n||offset<0n)throw new RangeError("Use a nonnegative block number and seed")
  const r=solveCycle(example)
  if(r.solutions.length!==4 || r.solutions.some(s=>s.some(e=>BigInt(e.releaseMs)>3000n)))
    throw Error("The four-way demo needs its original cut")
  while(true){
    const n=k+offset
    const index=Number(n%2n)+2*parity(n>>1n)
    const at=3000n*k
    const rows=r.solutions[index].map(e=>({...e,
      catchMs:String(at+BigInt(e.catchMs)),releaseMs:String(at+BigInt(e.releaseMs)),
      nextCatchMs:String(at+BigInt(e.nextCatchMs))}))
    yield {block:String(k),index,rows}
    k++
  }
}

/** Convert a finite list of absolute grip rows to packets. The hands
 * start empty. If a custom cut crosses a held interval, include that row
 * from the preceding cycle as well, then discard the preroll packets.
 * A zero-duration contact has its own touch entry and leaves no held bit.
 */
export function packets(rows) {
  const [den,vals]=grid(rows.flatMap(r=>[r.catchMs,r.releaseMs]))
  const byTime=new Map()
  function at(t){
    if(!byTime.has(t))byTime.set(t,{atMs:str(t,den),catches:[],releases:[],touches:[]})
    return byTime.get(t)
  }
  rows.forEach(({prop,hand},i)=>{
    const start=vals[2*i],end=vals[2*i+1]
    if(end<start)throw new RangeError("Negative dwell")
    if(end===start)at(start).touches.push({prop,hand})
    else {
      at(start).catches.push({prop,hand})
      at(end).releases.push({prop,hand})
    }
  })
  const held=new Map()
  return [...byTime.keys()].sort((a,b)=>a<b?-1:a>b?1:0).map(t=>{
    const packet=byTime.get(t)
    // Commit one before/after transition. Never expose an intermediate state.
    for(const {hand,prop} of packet.releases) {
      if(held.get(hand)!==prop)throw Error("Release without matching grip")
      held.delete(hand)
    }
    for(const {hand,prop} of packet.catches) {
      if(held.has(hand)||[...held.values()].includes(prop))throw Error("Capacity conflict")
      held.set(hand,prop)
    }
    return {...packet,held:Object.fromEntries(held)}
  })
}

// The second generator is independent of the rational cycle solver.
// Every pair in its public API uses signed decimal strings for JSON.
const z=(a,b)=>[String(a),String(b)]
const sub=([a,b],[c,d])=>z(BigInt(a)-BigInt(c),BigInt(b)-BigInt(d))
const sign=x=>x<0n?-1:x>0n?1:0
export function compareSurds(x,y=["0","0"]){
  const [a,b]=sub(x,y).map(BigInt)
  if(a*b>=0n)return sign(a+b)
  return sign(a)*sign(a*a-2n*b*b)
}
/** Rendering only. Take differences before conversion. Rationalize when the
 * terms have opposite signs so even a short positive interval stays visible.
 * The final Number is subject to floating-point range limits.
 */
export function seconds(x,origin=["0","0"]){
  const [a,b]=sub(x,origin).map(BigInt)
  return a*b<0n ? Number(a*a-2n*b*b)/(2*(Number(a)-Number(b)*Math.SQRT2))
                 : (Number(a)+Number(b)*Math.SQRT2)/2
}
function isqrt(n){
  if(n<2n)return n
  let a=1n<<BigInt(Math.ceil(n.toString(2).length/2))
  for(;;){
    const b=(a+n/a)/2n
    if(b>=a)return a
    a=b
  }
}
/** L releases at n, R at m*sqrt(2). The props A and B have exact
 * catch clocks half a second before these respective release clocks.
 * Exchange destinations whenever two releases are within 1/2 second.
 * cross(n,m) may independently decline any exchange. Each cell begins
 * and ends with both hands empty. All ticks are mandatory, n,m >= 1.
 */
export function* irrationalCells({start=1n,cross=()=>true}={}){
  let n=BigInt(start)
  if(n<1n)throw new RangeError("Start at a positive L tick")
  // First integer m with m*sqrt(2) > n - 1/2. Jump directly to distant cells.
  let m=isqrt((n*2n-1n)**2n/8n)+1n
  for(;;n++){
    const twiceN=n*2n, twiceM=m*2n
    const left=z(twiceN,0), right=z(0,twiceM)
    const pair=8n*m*m < (twiceN+1n)**2n
    const swap=pair&&!!cross(n,m)
    const rows=[],events=[]
    function grip(prop,hand,catchAt,releaseAt,nextCatchAt){
      rows.push({prop,hand,catchAt,releaseAt,nextCatchAt,
        dwell:sub(releaseAt,catchAt),flight:sub(nextCatchAt,releaseAt)})
      events.push({kind:"catch",at:catchAt,prop,hand},{kind:"release",at:releaseAt,prop,hand})
    }
    grip("A",swap?"R":"L",z(twiceN-1n,0),swap?right:left,z(twiceN+1n,0))
    if(pair)grip("B",swap?"L":"R",z(-1,twiceM),swap?left:right,z(-1,twiceM+2n))
    events.sort((a,b)=>compareSurds(a.at,b.at))
    yield {n:String(n),m:pair?String(m):null,swap,rows,events}
    if(pair)m++
  }
}

/** Two comoving relays in flat de Sitter space, emission at time zero.
 * q=H*chi/c, growth=exp(H*D). Input growth as a rational to preserve
 * equality at a horizon. Only the logical label is retransmitted.
 */
export function relay(q,growth){
  const [a,b]=rational(q),[m,n]=rational(growth)
  if(m<n)throw new RangeError("Dwell must be nonnegative")
  if(a>=b)return a===b?"outbound-at-infinity":"outbound-unreachable"
  const diff=b*n-a*(m+n)
  return diff>0n?"finite-return":diff===0n?"return-at-infinity":"return-unreachable"
}

async function selfTest(){
  const {default:assert}=await import("node:assert/strict")
  const r=solveCycle(example)
  assert.equal(r.status,"solved")
  assert.equal(r.solutions.length,4)
  assert.equal(new Set(r.solutions.map(s=>s.map(x=>x.hand).join(""))).size,4)
  const histories=r.solutions.map(packets)
  const counts=h=>h.map(e=>[e.atMs,Object.keys(e.held).length])
  for(const h of histories)assert.deepEqual(counts(h),counts(histories[0]))
  assert.deepEqual(histories.map(h=>h.findLast(e=>+e.atMs<=1775).held.L),["B","B","A","A"])
  const exchange=histories[0].find(e=>e.atMs==="600")
  assert.equal(exchange.catches[0].prop,"A")
  assert.equal(exchange.releases[0].prop,"B")
  assert.deepEqual(exchange.held,{R:"A"})
  for(const a of r.solutions) for(const b of r.solutions) {
    // All sixteen joins. Independently check hand and object histories.
    const all=[...a,...b.map(x=>({...x,catchMs:+x.catchMs+3000,releaseMs:+x.releaseMs+3000}))]
    assert.deepEqual(packets(all).at(-1).held,{})
    for(const {id,bpm,phaseMs} of example.hands){
      const h=all.filter(e=>e.hand===id).sort((a,b)=>a.catchMs-b.catchMs)
      assert.equal(h.length,bpm/10)
      h.forEach((v,i)=>{
        assert.equal((+v.releaseMs-phaseMs)%(60000/bpm),0)
        if(i) {
          assert.equal(+v.releaseMs-h[i-1].releaseMs,60000/bpm)
          assert.ok(+v.catchMs>=+h[i-1].releaseMs)
        }
      })
    }
    for(const {id,bpm,phaseMs} of example.props){
      const c=all.filter(e=>e.prop===id)
      assert.equal(c.length,bpm/10)
      c.forEach((v,i)=>{
        assert.equal(+v.catchMs,phaseMs+i*(60000/bpm))
        assert.ok(v.releaseMs-v.catchMs>=100 && v.releaseMs-v.catchMs<=450)
        assert.ok(+v.catchMs+60000/bpm-v.releaseMs>=100)
      })
    }
  }
  for(const d of [0,100,150,200,300,400,450])
    assert.equal(solveCycle({...example,dwellMs:[d,d]}).status,"unsat")
  assert.equal(solveCycle({...example,dwellMs:[100,449]}).status,"unsat")
  const shifted=(phaseMs,dwellMs=[100,450],minFlightMs=100)=>solveCycle({
    ...example,hands:[{...example.hands[0],phaseMs},example.hands[1]],dwellMs,minFlightMs
  })
  assert.equal(shifted(599).status,"unsat")
  assert.equal(shifted(599,[99,450]).solutions.length,4)
  assert.equal(shifted(1).status,"unsat")
  assert.equal(shifted(1,[100,451]).status,"unsat")
  assert.equal(shifted(1,[100,450],99).status,"unsat")
  assert.equal(shifted(1,[100,451],99).solutions.length,4)
  assert.equal(solveCycle({...example,cycleMs:2000}).status,"invalid-period")
  assert.equal(solveCycle(example,{maxNodes:2}).status,"partial")
  assert.equal(solveCycle(example,{maxSolutions:1}).status,"partial")
  assert.equal(solveCycle(example,{maxEvents:1}).status,"partial")
  const one={cycleMs:1000,props:[{id:"X",bpm:60}],hands:[{id:"L",bpm:60}],dwellMs:[0,0]}
  assert.equal(solveCycle(one).solutions[0][0].dwellMs,"0")
  const touch=packets(solveCycle(one).solutions[0])[0]
  assert.deepEqual(touch.held,{})
  assert.equal(touch.touches.length,1)
  assert.equal(solveCycle({...one,dwellMs:[1000,1000]}).status,"unsat")
  const tiny={...one,hands:[{id:"L",bpm:60,phaseMs:"1/1250000"}],dwellMs:[0,1]}
  assert.equal(solveCycle(tiny).solutions[0][0].dwellMs,"1/1250000")
  assert.equal(packets(solveCycle(tiny).solutions[0]).length,2)
  const p=pulses([{id:"fast",bpm:"1000000000000"},{id:"slow",bpm:"1/1000000000000"},{id:"still",bpm:0}])
  assert.deepEqual(p.next().value,{atMs:"0",ids:["fast","slow"]})
  assert.deepEqual(p.next().value,{atMs:"3/50000000",ids:["fast"]})
  assert.equal(pulses([{id:"silent",bpm:0}]).next().done,true)
  const block=demoBlocks({start:10n**25n}).next().value
  assert.equal(BigInt(block.rows[0].catchMs),3000n*10n**25n+100n)
  for(const cross of [()=>true,(n,m)=>(n+m)%2n===1n,()=>false]){
    const stream=irrationalCells({cross})
    let m=0n,prev=z(0,0)
    const due=new Map(),held=new Map()
    for(let n=1n;n<=2000n;n++){
      const cell=stream.next().value
      if(cell.m)assert.equal(cell.m,String(++m))
      if(n%137n===0n)assert.deepEqual(irrationalCells({start:n,cross}).next().value,cell)
      for(const row of cell.rows){
        if(due.has(row.prop))assert.deepEqual(due.get(row.prop),row.catchAt)
        due.set(row.prop,row.nextCatchAt)
        assert.ok(compareSurds(row.dwell)>0 && compareSurds(row.flight)>0)
      }
      for(const e of cell.events){
        assert.ok(compareSurds(e.at,prev)>0)
        prev=e.at
        if(e.kind==="catch"){
          assert.ok(!held.has(e.hand))
          held.set(e.hand,e.prop)
        }else{
          assert.deepEqual(e.at,e.hand==="L"?z(n*2n,0):z(0,m*2n))
          assert.equal(held.get(e.hand),e.prop)
          held.delete(e.hand)
        }
      }
      assert.equal(held.size,0)
    }
    assert.equal(m,1414n)
  }
  const close=irrationalCells({start:76069501249n}).next().value
  assert.equal(close.m,"53789260175")
  assert.deepEqual(close.rows[0].flight,close.rows[1].dwell)
  assert.deepEqual(close.rows[1].dwell,["152139002499","-107578520350"])
  const gap=seconds(close.rows[1].dwell)
  assert.ok(gap>1.643e-12 && gap<1.644e-12)
  assert.ok(compareSurds(close.rows[1].dwell)>0)
  assert.equal(relay("1/3","199/100"),"finite-return")
  assert.equal(relay("1/3",2),"return-at-infinity")
  assert.equal(relay("1/3","201/100"),"return-unreachable")
  assert.equal(relay(1,1),"outbound-at-infinity")
  assert.equal(relay(2,1),"outbound-unreachable")
  console.log("OK · 4 assignments, 16 joins, dwell, budgets, rational clocks, 6000 irrational cells and relay horizons")
}

if(typeof process!=="undefined"&&process.versions?.node&&process.argv[1]){
  const {pathToFileURL}=await import("node:url")
  if(pathToFileURL(process.argv[1]).href===import.meta.url){
    const arg=process.argv[2]
    if(arg==="--test")await selfTest()
    else {
      const spec=arg?JSON.parse((await import("node:fs")).readFileSync(arg,"utf8")):example
      console.log(JSON.stringify(solveCycle(spec),null,2))
    }
  }
}
