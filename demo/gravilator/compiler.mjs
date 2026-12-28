import {prepareRecovery} from './recovery.mjs'
import {gripCurve} from './grip.mjs'
import {checkClearance} from './clearance.mjs'
import {prepareDrive} from './drive.mjs'
import {performer} from './turn.mjs'
import {prepareSpin,timing,orbitTurns} from './spin.mjs'
import {controlledPoi} from './model.mjs'
import {couple} from './cords.mjs'
import {equipment,sourceDefaults} from './equipment.mjs'
import {validateFields,lampDefaults} from './space/properties.mjs'
import {parse, fail} from './language.mjs'
import {contacts} from './contacts.mjs'
import {matchHands} from './stroke.mjs'
import {simulate,pivot} from './pendulum.mjs'

function check(n, min, max, line, field){
  if(!Number.isFinite(n) || n<min || n>max) fail(line,`Use ${min} to ${max} for ${field}.`)
  return n
}

function ticks(raw,line){
  const n=check(raw,0,60,line,'seconds')*100
  if(Math.abs(Math.round(n)-n)>1e-9) fail(line,'Use at most two decimal places for seconds.')
  return Math.round(n)
}

function point(value,line,limit=10){
  if(!Array.isArray(value) || value.length!==3) fail(line,'Provide three coordinates.')
  return value.map(x=>check(x,-limit,limit,line,'coordinates'))
}

function validate(prop, period) {
  if (prop.tether && !prop.controlled) return
  const flights = prop.flights.sort((a,b) => a.at - b.at)
  let hand = prop.hand
  for (const [i,f] of flights.entries()) {
    if (f.from !== hand) fail(f.line, `${prop.id} must leave ${hand}.`)
    const next = flights[i+1]?.at ?? flights[0].at + period
    if (f.at >= period || !f.duration || f.at + f.duration > next)
      fail(f.line, 'Start inside the loop and land by the next throw of this ball.')
    hand = f.to
  }
  if (hand !== prop.hand) fail(flights.at(-1).line, `Return ${prop.id} to ${prop.hand} to close the loop.`)
}

// Moving hands must alternate catches and releases, including at the seam.
function handPaths(scene) {
  const {hands, releases, props, period} = scene
  const paths = new Map()
  for (const [id, point] of releases) {
    const path = []
    for (const prop of props) {
      if (!prop.parent && !prop.flights.length && prop.hand === id)
        fail(prop.line, 'Use a fixed hand for continuous holds.')
      for (const f of prop.flights) {
        if (f.from === id) path.push({at:f.at, point, line:f.line})
        if (f.to === id) path.push({at:(f.at+f.duration)%period, point:hands.get(id), line:f.line})
      }
    }
    path.sort((a,b) => a.at-b.at)
    path.forEach((event,i) => {
      const prev = path.at(i-1)
      if (event.point === prev.point || event.at === prev.at)
        fail(event.line, 'Give a moving hand time between alternating catches and throws.')
    })
    if (path.length) paths.set(id,path)
  }
  return paths
}

export function compile(source){
  const {rows,lines,lang}=parse(source)
  const hands=new Map(), releases=new Map(), props=new Map(), drives=new Map(), circles=new Map()
  const grips=new Map(),meshes=new Map(),lights=new Map(),sources=new Map()
  let period,gravity
  for(const [index,[kind,id,o]] of rows.entries()){
    const line=lines[index]
    validateFields(kind,o,line)
    const hand=name=>{
      if(!hands.has(name)) fail(line,'Declare the hand first.')
      return name
    }
    if(o.weight!==undefined){
      if(o.mass!==undefined) fail(line,'Choose either mass or weight.')
      o.mass=check(o.weight/gravity,0.001,100,line,'mass in kg')
    }
    if(o.diameter!==undefined) o.radius=o.diameter/2
    if(kind==='scene'){
      period=ticks(o.duration,line)
      if(!period) fail(line,'Choose a positive duration.')
      gravity=check(o.gravity ?? 9.81,0.01,30,line,'gravity')
    } else if(kind==='hand'){
      if(hands.has(id)||hands.size>=64) fail(line,'Use up to 64 distinct hands.')
      hands.set(id,point(o.at,line))
      if((o.radii||o.wave!==undefined)&&(!rows[0][2].drive||o.circle===undefined))
        fail(line,'Set a flower drive and hand circle before adding radii or a depth wave.')
      if(o.circle!==undefined){
        if(['sway','orbit','cycle','release'].some(k=>o[k]!==undefined))
          fail(line,'Choose a circle, release point or pendulum drive.')
        timing(o,period,line)
        circles.set(id,{turns:1,...o})
      }else if(['turns','angle','plane','stop','resume','after'].some(k=>o[k]!==undefined))
        fail(line,'Set circle in metres for a turning hand.')
      if(o.release!==undefined) releases.set(id,point(o.release,line))
      if(o.sway!==undefined || o.orbit!==undefined || o.cycle!==undefined){
        if(releases.has(id)) fail(line,'Choose release points or a driven poi hand.')
        drives.set(id,{sway:point(o.sway,line,1),orbit:point(o.orbit ?? [0,0,0],line,1),
          frequency:2*Math.PI/check(o.cycle,0.4,60,line,'cycle')})
      }
    } else if(kind==='grip'){
      hand(id)
      const at=ticks(o.at,line)
      if(circles.has(id)||drives.has(id)||releases.has(id)) fail(line,'Use grip keys on a plain hand.')
      if(!grips.has(id)) grips.set(id,[{at:0,position:hands.get(id)}])
      const path=grips.get(id)
      if(at>=period||path.some(k=>k.at===at)) fail(line,'Set each grip at a distinct time after zero inside the loop.')
      path.push({at,position:point(o.position,line)})
    } else if(kind==='source'){
      if(sources.has(id)||sources.size>=8) fail(line,'Use up to 8 distinct sources.')
      if(o.type==='laser') check(o.length??3,0.01,100,line,'length')
      sources.set(id,{id,...sourceDefaults(o.type),...o})
    } else if(kind==='light'){
      if(lights.has(id)||lights.size>=8) fail(line,'Use up to 8 distinct light names.')
      lights.set(id,{id,...lampDefaults,...o})
    } else if(kind==='mesh'){
      if(meshes.has(id)||meshes.size>=32) fail(line,'Use up to 32 distinct mesh names.')
      meshes.set(id,{id,line,options:o,keys:[]})
    } else if(kind==='key'){
      const mesh=meshes.get(id)
      if(!mesh) fail(line,'Declare this mesh before its keys.')
      const at=ticks(o.at,line)
      if(at>=period||mesh.keys.some(k=>k.at===at)) fail(line,'Give each key a distinct time inside the scene.')
      mesh.keys.push({...o,at})
    } else if(kind==='toss'){
      const p=props.get(id)
      if(!p||p.other||p.parent) fail(line,'Declare a throwable prop first.')
      if(p.tether&&!p.controlled) fail(line,'Set style: :spin or turns on the poi before throwing it.')
      p.flights.push({line,turns:o.turns,launch:o.launch,tilt:o.tilt,extra:o.extra,depth:o.depth,kind:p.kind,drag:p.options.drag,flutter:p.options.flutter,from:hand(o.from),to:hand(o.to),offset:p.offset,at:ticks(o.at,line),duration:ticks(o.flight,line)})
    } else {
      if(props.has(id)||props.size>=64) fail(line,'Use up to 64 distinct prop names.')
      const p={id,kind,line,hand:hand(o.hand),flights:[],options:{...equipment[kind],...o}}
      if(['flat','flat_front'].includes(o.style)) p.options.turns=o.turns??0
      if(o.style==='spin') p.options.turns=o.turns??1
      if(o.style==='no_beat') p.options.turns=o.turns??0.5
      if(o.thickness!==undefined&&o.thickness>=(kind==='poi'?p.options.length:p.options.radius))
        fail(line,'Keep thickness below the radius or cord length.')
      if(o.parent!==undefined){
        p.parent=props.get(o.parent)
        if(!p.parent||!['ring','ball','pipe'].includes(p.parent.kind)||p.parent.hand!==p.hand)
          fail(line,'Choose an earlier ring, ball or pipe with the same hand.')
      }
      if(o.offset!==undefined) p.offset=point(o.offset,line,p.parent?10:0.3)
      if(kind==='diabolo'){
        p.other=hand(o.other)
        const a=hands.get(p.hand),b=hands.get(p.other)
        const span=Math.hypot(...a.map((v,i)=>v-b[i]))
        p.length=check(o.length,0.1,30,line,'length')
        if(span<0.01||span>=p.length) fail(line,'Separate the sticks and use a string longer than their spacing.')
        p.options.rotation=o.rotation??[90,0,Math.atan2(b[2]-a[2],b[0]-a[0])*180/Math.PI]
        if([p.hand,p.other].some(h=>releases.has(h)||drives.has(h)||circles.has(h))) fail(line,'Use fixed stick tips for a diabolo.')
      }
      if(kind==='poi'){
        p.controlled=['style','turns','plane','stop','resume','after'].some(k=>o[k]!==undefined)
        if(p.controlled){
          if(['omega','sideways','azimuth','drag'].some(k=>o[k]!==undefined))
            fail(line,'Choose controlled turns or pendulum options (omega, sideways, azimuth, drag).')
          p.options.turns??=1
        }else if(circles.has(p.hand)) fail(line,'Set turns for controlled poi or use sway for a pendulum.')
        for(const [key,min,max,value] of [
          ['length',0.1,5],['mass',0.01,5,0.12],['angle',-360,360,0],
          ['omega',-30,30,0],['azimuth',-360,360,0],['sideways',-8,8,0],['drag',0,10,0]
        ]) p[key]=check(o[key] ?? value,min,max,line,key)
        p.tether=p.length
      }
      props.set(id,p)
    }
  }
  if(!props.size&&!meshes.size&&!sources.size) fail(1,'Include a prop, mesh or source.')
  for(const m of meshes.values()){
    m.keys.sort((a,b)=>a.at-b.at)
    if(m.keys.length&&m.keys[0].at>0) m.keys.unshift({at:0})
  }
  for(const path of grips.values())gripCurve(path,period)
  const scene={lang,grips,gravity,period,hands,releases,drives,circles,options:rows[0][2],lights:[...lights.values()],sources:[...sources.values()],meshes:[...meshes.values()],props:[...props.values()]}
  if(scene.sources.reduce((n,s)=>n+(s.count??0),0)>256) fail(1,'Use up to 256 particles across sources.')
  for(const p of scene.props)if((p.other||p.tether&&!p.controlled)&&(grips.has(p.hand)||grips.has(p.other)))
    fail(p.line,'Use grip keys with controlled props.')
  scene.performer=performer(scene,lines[0])
  scene.finite=scene.props.some(p=>p.tether&&!p.controlled)||[...circles.values()].some(o=>!Number.isInteger(orbitTurns(o,period,period)))
  for(const p of scene.props){
    validate(p,period)
    for(const f of p.flights) if(f.at+f.duration>period){
      for(const id of [f.from,f.to]){
        const h=circles.get(id)
        if(h&&!Number.isInteger(orbitTurns(h,period,period)))
          fail(f.line,'Close each hand circle for a flight across the loop boundary.')
      }
    }
    prepareSpin(scene,p)
    if((!p.tether||p.controlled) && (drives.has(p.hand)||p.flights.some(f=>drives.has(f.to))))
      fail(p.line,'Reserve a driven hand for poi.')
  }
  prepareDrive(scene,lines[0])
  scene.paths=handPaths(scene)
  matchHands(scene,pivot)
  for(const p of scene.props) if(p.tether) p.frames=p.controlled
    ?Array.from({length:period+1},(_,t)=>p.driven?p.driven(t):controlledPoi(scene,p,t)):simulate(scene,p)
  if(scene.motor)checkClearance(scene,lines[0])
  if(scene.options.tangles) couple(scene)
  scene.impacts=scene.options.contacts?contacts(scene):[]
  if(scene.options.recovery)prepareRecovery(scene,lines[0])
  else if(scene.options.floor)fail(lines[0],'Choose a recovery before setting the floor.')
  return scene
}
