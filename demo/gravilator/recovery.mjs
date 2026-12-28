import {fail} from './language.mjs'
import {add} from './space/camera.mjs'
import {path,recoveryBody} from './recovery-body.mjs'

const radius=0.056
const ground=[[-0.365,radius,-0.59],[0.365,radius,-0.70],[-0.065,radius,-0.38]]
const launches=[0,40,80,120,160,200,240,280,320,840,880,920,960,1000,1040,1080,1120,1160]

// Ballistic boundary solution in room coordinates. The two velocities
// also drive the hand or shoe that meets this flight.
function arc(start,end,at,duration,g){
  const T=duration/100
  const speed=add(end,start,-1).map(x=>x/T)
  speed[1]+=g*T/2
  const arrival=add(speed,[0,-g*T,0])
  const position=t=>{
    const u=(t-at)/100
    return add(add(start,speed,u),[0,-g*u*u/2,0])
  }
  return {start,end,at,duration,speed,arrival,position}
}

// Mat absorbs the impact. Spring uses successive restitution impulses.
// In the viscous layer integrate dv/dt = g - k v down to a rigid base.
function landing(f,floor,g){
  const point=f.end,impact=f.at+f.duration,v=-f.arrival[1]
  const depth=0.15,k=48,entry=Math.sqrt(v*v-2*g*depth)
  const begin=impact-100*2*depth/(v+entry)
  return t=>{
    const elapsed=(t-impact)/100
    if(floor==='viscous'&&t>=begin){
      const s=(t-begin)/100
      const h=depth-g*s/k+(entry-g/k)*Math.expm1(-k*s)/k
      if(h>0){
        const [x,,z]=f.position(Math.min(t,impact))
        return {position:[x,radius+h,z],support:'viscous layer'}
      }
    }else if(elapsed<0)return {position:f.position(t)}
    if(floor==='spring'){
      let s=elapsed
      for(let speed=v*0.36;speed>0.04;speed*=0.36){
        if(s<2*speed/g)return {position:add(point,[0,s*(speed-g*s/2),0]),support:'bounce'}
        s-=2*speed/g
      }
    }
    return {position:point,support:'floor'}
  }
}

export function prepareRecovery(scene,line){
  const {options,period,gravity:g,hands,props}=scene
  const {recovery:mode,floor='mat'}=options,foot=mode==='foot'
  if(period!==1200||g<9||g>10||options.turn!=='still'||options.fold||options.raised||options.facing||
    options.contacts||options.drive||scene.grips.size||scene.circles.size||scene.releases.size||scene.drives.size||
    props.length!==3||props.some((p,i)=>p.kind!=='ball'||p.hand!=='RLR'[i]||p.flights.length||
    p.options.radius!==radius||p.options.shape&&p.options.shape!=='sphere'||p.parent||p.offset||p.options.scale||p.options.height||p.options.turns!==undefined))
    fail(line,'Recovery uses a 12 s still stance, gravity 9–10 and three plain 56 mm radius balls in R, L, R. Remove extra motion and collisions.')
  for(const [id,[x,y,z]] of hands)if(Math.abs(x-(id==='L'?-0.34:0.34))>0.03000001||Math.abs(y-1.18)>0.03000001||Math.abs(z+0.45)>0.03000001)
    fail(line,'For recovery, keep the catches near ±0.34, 1.18, −0.45 m.')
  const kick=arc([0.245,0.45,-0.78],hands.get('L'),800,80,g)
  const {body,scoop}=recoveryBody(mode,ground[2],radius,kick)
  scene.performer=body
  const pickup=[580,600,foot?775:665]
  const pause=id=>[id==='L'?-0.42:0.42,1.02,-0.24]
  const keys={L:[[308,pause('L')],[495,pause('L')],[580,ground[0]]],
    R:[[352,pause('R')],[495,pause('R')],[600,ground[1]]]}
  if(foot){
    keys.L.push([625,[-0.39,0.29,-0.55]],[715,pause('L')],[880,kick.end,kick.arrival])
    keys.R.push([623,[0.39,0.29,-0.55]],[715,pause('R')],[805,[0.58,1.14,-0.29]])
  }else{
    keys.L.push([610,[-0.33,0.22,-0.6]],[665,ground[2]],[688,[-0.11,0.21,-0.48]])
    keys.R.push([648,[0.39,0.24,-0.58]],[688,[0.39,0.27,-0.58]])
    if(mode==='stand')for(const id of ['L','R'])keys[id].push([742,[id==='L'?-0.38:0.38,0.75,-0.57]],[803,pause(id)])
    else{
      keys.L.push([778,[-0.32,0.65,-0.68]])
      keys.R.push([778,[0.39,0.69,-0.68]])
    }
  }
  for(const [j,at] of launches.entries()){
    const i=j%3,p=props[i],from=j%2?'L':'R',to=j%2?'R':'L',side=j%2?-1:1
    const drop=j>=6&&j<9,low=mode==='rise'&&at===840
    const start=[side*(drop?0.10:0.15),low?0.93:1.18,low?-0.54:foot&&at===840?-0.38:-0.45]
    const f=arc(start,drop?ground[i]:hands.get(to),at,drop?100:80,g)
    keys[from].push([at,start,f.speed])
    const land=drop?landing(f,floor,g):null
    if(!drop)keys[to].push([(at+80)%period,f.end,f.arrival])
    // The free interval continues beyond impact until direct retention.
    // Keep the ballistic arc separate from this occupancy clock.
    p.flights.push({at,from,to:drop?(foot&&i===2?'R foot':'LRL'[i]):to,
      duration:drop?pickup[i]-at:f.duration,land,position:drop?t=>i===2&&foot&&t>=710?scoop(t):land(t).position:f.position})
  }
  if(foot)props[2].flights.splice(3,0,{at:kick.at,duration:kick.duration,position:kick.position,from:'R foot',to:'L'})
  const paths={}
  for(const id of ['L','R']){
    const list=keys[id].sort((a,b)=>a[0]-b[0])
    paths[id]=path([...list,[period,...list[0].slice(1)]])
  }
  const hand=(id,t)=>paths[id](t)
  const carried=path([[0,[0,0,0]],[610,[0,0,0]],[665,[0,0,-0.12]],[840,[0,0,0]]])
  const spare=path([[0,[0,0,0]],[665,[0,0,0]],[840,[0,0,0.12]],[891,[0,0,0]]])
  function pose(p,t,{held,f,u}){
    if(f?.land&&f.to==='R foot'&&t>=710)return {held,support:t<750?'L foot':'R foot',position:scoop(t)}
    if(f?.land)return {held,...f.land(t)}
    if(f)return {held,position:f.position(f.at+u*f.duration)}
    if(held==='R foot')return {held,position:scoop(t)}
    const position=hand(held,t)
    if(!foot&&t>=580&&t<891&&held==='L'&&p!==props[1])
      return {held,position:add(position,p===props[0]?carried(t):spare(t))}
    return {held,position}
  }
  const stages=[[0,'Cascade'],[240,'Drop'],[495,'Floor'],[580,'Pick up'],
    ...(foot?[[710,'Roll',725],[775,'Lift',794],[800,'Kick',816]]:[]),[840,'Restart']]
  scene.recovery={hand,pose,stages,floor}
}
