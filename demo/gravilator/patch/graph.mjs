import {siteswaps} from '../../siteswaps.mjs'

// Inputs have a single driver. Clock divisions are trigger streams, not voltages.
const range=(initial,min,max,step=1)=>({initial,min,max,step})
const choice=(...options)=>({initial:options[0],options})
const cells=initial=>({initial,pattern:/^[0-9abc]{1,8}$/})
export const types={
  Clock:{out:['beat','half','third'],fields:{bpm:range(150,60,300),swing:range(0,0,50),window:range(3,1,32)}},
  Steps:{in:['clock'],out:['out'],fields:{values:cells('531'),order:choice('Forward','Reverse','Ping-pong','Route'),
    route:{initial:'123',pattern:/^[1-8]{1,8}$/}}},
  LFO:{in:['clock'],out:['out'],fields:{shape:choice('Sine','Triangle','Ramp','Square'),period:range(8,1,32)}},
  Random:{in:['clock'],out:['out'],fields:{mode:choice('Uniform','Walk'),span:range(8,1,12),seed:range(37,1,9999)}},
  Slider:{out:['out'],fields:{volts:range(3,0,12,0.1)}},
  Toggle:{out:['out'],fields:{on:range(0,0,1)}},
  Constant:{out:['out'],fields:{volts:range(3,0,12,0.1)}},
  Mixer:{in:['a','b'],out:['out'],fields:{bias:range(0,-12,12,0.1)}},
  Juggler:{in:['clock','height','dwell','tempo'],out:['actual','grip'],fields:{
    balls:range(3,1,6),ceiling:range(8,1,12),height:range(3,0,12),dwell:range(50,5,90),
    bend:choice('Nearest','Lower','Higher'),twos:choice('Hold','Throw'),
    signal:choice('Sign','Held','Hold R','Hold L','Release R','Release L','Catch R','Catch L',
      'Ball A','Ball B','Ball C','Ball D','Ball E','Ball F','Bent','Loop')}},
  Scope:{in:['source'],fields:{}}
}
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const make=(type,x,y,extra={})=>({type,x,y,params:{
  ...Object.fromEntries(Object.entries(types[type].fields).map(([k,v])=>[k,v.initial])),...extra
}})

export function validate(p){
  const check=(test,msg)=>{if(!test) throw new Error(msg)}
  check(p?.version===1 && p.nodes && !Array.isArray(p.nodes) && Array.isArray(p.links),'Choose a Gravilator patch.')
  const ids=Object.keys(p.nodes)
  check(ids.length<=16 && p.links.length<=48,'Up to 16 nodes and 48 cables.')
  check(p.nodes.clock?.type==='Clock' && p.nodes.jug?.type==='Juggler','Keep the clock and juggler.')
  const deps=new Map()
  for(const id of ids){
    const {type,x,y,params}=p.nodes[id]
    check(/^[a-z][a-z0-9]{0,20}$/.test(id) && !(id in Object.prototype) && typeof type==='string' && Object.hasOwn(types,type),'Unknown node.')
    check(type!=='Clock'||id==='clock','Use one clock.')
    check(type!=='Juggler'||id==='jug','Use one juggler.')
    check([x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=4000),'Position outside the workspace.')
    check(params && !Array.isArray(params) && Object.keys(params).every(k=>Object.hasOwn(types[type].fields,k)),'Unknown control.')
    for(const [key,f] of Object.entries(types[type].fields)){
      const v=params[key]
      const ok=f.options ? f.options.includes(v) : f.pattern ? typeof v==='string' && f.pattern.test(v) :
        Number.isFinite(v) && v>=f.min && v<=f.max && (f.step!==1||Number.isInteger(v))
      check(ok,`Check ${type} · ${key}.`)
      if(type==='Slider') check(Number.isInteger(v*10),'Use Slider volts in steps of 0.1.')
    }
    deps.set(id,[])
  }
  const used=new Set()
  for(const {from,to,gain} of p.links){
    const [a,out]=from.split('.'), [b,input]=to.split('.')
    check(deps.has(a)&&deps.has(b)&&from===a+'.'+out&&to===b+'.'+input &&
      types[p.nodes[a].type].out?.includes(out)&&types[p.nodes[b].type].in?.includes(input),'Unknown socket.')
    check((a==='clock')===(input==='clock'),'Clock signals need a clock input.')
    check(a!=='jug'||p.nodes[b].type==='Scope','Send juggler outputs to a scope.')
    check(!used.has(to),'Only one cable per input.')
    check(Number.isFinite(gain)&&Math.abs(gain)<=2 && (a!=='clock'||gain===1),'Check cable gain.')
    used.add(to)
    deps.get(b).push(a)
  }
  const done=new Set(), active=new Set()
  function visit(id){
    check(!active.has(id),'This cable would create a cycle.')
    if(done.has(id)) return
    active.add(id)
    deps.get(id).forEach(visit)
    active.delete(id)
    done.add(id)
  }
  ids.forEach(visit)
}

export function link(p,from,to,gain=1){
  const links=[...p.links.filter(c=>c.to!==to),{from,to,gain}]
  validate({...p,links})
  p.links=links
}

const steps=new Map(siteswaps.filter(([count,word])=>
  count<=6 && /^\d+$/.test(word) && !['531','3','55500','441'].includes(word)
).map(([count,word])=>[word,count]))
export const presets=['531','Live controls','Cascade','Flash','Ping-pong','Patched 441','Wander','Breathe','Swing lab','Early catch',...steps.keys()]
export function preset(name){
  const n={clock:make('Clock',16,16),steps:make('Steps',16,330),jug:make('Juggler',286,16),scope:make('Scope',554,16)}
  const p={version:1,nodes:n,links:[]}
  const clk=n.clock.params, row=n.steps.params
  if(steps.has(name)){
    row.values=name
    clk.window=name.length
    n.jug.params.balls=steps.get(name)
    n.jug.params.ceiling=9
    n.jug.params.dwell=25
  }
  if(name==='Live controls'){
    n.slide=make('Slider',554,286,{volts:4})
    n.gate=make('Toggle',554,465)
    n.jug.params.dwell=15
    link(p,'slide.out','jug.dwell')
    link(p,'gate.out','jug.tempo',0.5)
  }
  if(name==='Flash'){row.values='55500';clk.window=5}
  if(name==='Cascade'||name==='Swing lab'){
    row.values='3'
    clk.window=1
    if(name==='Swing lab'){clk.swing=40;n.jug.params.dwell=30}
  }
  if(name==='Ping-pong'){row.order='Ping-pong';clk.window=4}
  if(name==='Patched 441') Object.assign(row,{values:'4014',order:'Route',route:'143'})
  if(name==='Wander'||name==='Breathe'){
    n.steps=make('Random',16,330,{mode:'Walk'})
    clk.window=8
    if(name==='Breathe'){
      n.lfo=make('LFO',554,305,{shape:'Triangle'})
      link(p,'clock.beat','lfo.clock')
      link(p,'lfo.out','jug.tempo',0.5)
      link(p,'lfo.out','jug.dwell',-0.6)
    }
  }
  link(p,'clock.beat','steps.clock')
  link(p,'clock.beat','jug.clock')
  if(name==='Early catch'){
    row.values='09'
    clk.window=2
    n.jug.params.dwell=5
    link(p,'steps.out','jug.dwell',2)
  }else link(p,'steps.out','jug.height')
  link(p,'jug.grip','scope.source')
  return p
}

export function inputs(p){
  validate(p)
  const {nodes}=p, clk=nodes.clock.params, jug=nodes.jug.params
  const cables=new Map(p.links.map(c=>[c.to,c]))
  const division=id=>({beat:1,half:2,third:3})[cables.get(id+'.clock')?.from.split('.')[1]]
  const stride=division('jug')
  if(!stride) throw new Error('Connect a clock to the juggler.')
  const random=new Map()
  return Array.from({length:clk.window},(_,i)=>{
    const outputs={}, cells={}, tick=i*stride
    function read(input,fallback=0){
      const c=cables.get(input)
      if(!c) return fallback
      const id=c.from.split('.')[0]
      return c.gain*(outputs[id]??=source(id))
    }
    function source(id){
      const {type,params:v}=nodes[id]
      if(type==='Constant'||type==='Slider') return v.volts
      if(type==='Toggle') return 10*v.on
      if(type==='Mixer') return clamp(read(id+'.a')+read(id+'.b')+v.bias,-12,12)
      const div=division(id)
      if(!div) return 0
      const j=Math.floor(tick/div)
      if(type==='Steps'){
        let a=Array.from(v.values,(_,k)=>k+1)
        if(v.order==='Reverse') a.reverse()
        if(v.order==='Ping-pong') a=a.concat(a.slice(1,-1).reverse())
        if(v.order==='Route') a=[...v.route].map(k=>a[k-1])
        if(a.includes(undefined)) throw new Error('Route numbers must refer to existing cells.')
        cells[id]=a[j%a.length]
        return parseInt(v.values[cells[id]-1],13)
      }
      if(type==='Random'){
        const s=random.get(id)??{n:0,seed:v.seed,out:v.span/2}
        while(s.n<=j){
          s.seed=(s.seed*16807)%2147483647
          const u=s.seed/2147483647
          s.out=v.mode==='Walk'?clamp(s.out+4*u-2,0,v.span):v.span*u
          s.n++
        }
        random.set(id,s)
        return s.out
      }
      const u=(j%v.period)/v.period
      return {Sine:5+5*Math.sin(2*Math.PI*u),Triangle:10*(1-Math.abs(2*u-1)),Ramp:10*u,Square:u<0.5?10:0}[v.shape]
    }
    const request=clamp(Math.round(read('jug.height',jug.height)),0,12)
    const dwell=clamp(jug.dwell+5*read('jug.dwell'),5,90)
    const bpm=clamp(clk.bpm+10*read('jug.tempo'),60,300)
    for(const id of Object.keys(nodes)) if(!['Clock','Juggler','Scope'].includes(nodes[id].type)) outputs[id]??=source(id)
    const unit=Math.round(6000/bpm)
    const swing=stride%2*Math.round(unit*clk.swing/100)
    return {request,dwell,base:stride*unit,swing,outputs,cells}
  })
}
