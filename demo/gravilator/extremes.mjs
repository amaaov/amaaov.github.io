// Build editable scores. Each circuit has an integral number of ticks per leg.
const round=n=>Number(n.toFixed(3))
const circle=(i,n,r,y=1)=>[r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)]
const row=(n,make)=>Array.from({length:n},(_,i)=>make(i))
const shapes=['sphere','club','ring','cylinder']
export const extremes=[]

function ensemble(name,note,period,pitch,yaw,build){
  const code=[`Gravilator.scene(duration: ${period/100}, pitch: ${pitch}, yaw: ${yaw}) do`]
  let hands=0,props=0,tethers=0
  function grip(point){
    const id=':H'+hands++
    code.push(`  hand ${id}, at: [${point.map(round)}]`)
    return id
  }
  function pass(path,phase,shape='sphere',air=0.88){
    const id=':B'+props++,gap=period/path.length
    const radius={sphere:0.105,ring:0.18,club:0.14,cylinder:0.11}[shape]
    const spin=shape==='sphere'?'':`, spin: [${round(36000/gap)},0,0]`
    code.push(`  ball ${id}, hand: ${path[0]}, shape: :${shape}, radius: ${radius}${spin}`)
    path.forEach((start,j)=>{
      const at=(Math.floor(phase*gap)+j*gap)/100
      code.push(`  toss ${id}, from: ${start}, to: ${path[(j+1)%path.length]}, at: ${at}, flight: ${Math.round(gap*air)/100}`)
    })
  }
  function poi(point,length,angle,azimuth=0,omega=0,sideways=0){
    tethers++
    const hand=grip(point)
    code.push(`  poi :P${props++}, hand: ${hand}, length: ${round(length)}, angle: ${angle}, azimuth: ${azimuth}, omega: ${omega}, sideways: ${sideways}, radius: 0.1`)
  }
  build(grip,pass,poi)
  code.push('end')
  const counts=props===tethers?`${props} poi`:tethers?`${props-tethers} thrown · ${tethers} poi`:`${props} thrown`
  extremes.push({name,group:'Extreme ensembles',note:counts+' · '+note,mixed:tethers>0&&props>tethers,code:code.join('\n')})
}

ensemble('Orbital foundry','Three counter-rotating crowns pass through each other inside a fence of spinning poi.',360,46,12,(grip,pass,poi)=>{
  const disks=row(3,k=>row(16,i=>grip(circle(i+k/3,16,1.25+k*0.92,0.65+0.38*k))))
  disks.forEach((disk,k)=>disk.forEach((h,i)=>{
    const step=k===1?11:3
    pass([h,disks[(k+1)%3][(i+step)%16],disk[(i+2*step)%16]],(i%8)/8,shapes[k])
  }))
  for(let i=0;i<16;i++) poi(circle(i,16,4.1,1.7),0.64,30,Math.floor(i*22.5),i%2?10:-10)
})

ensemble('Rail crossing','Two trains of clubs cut across a diagonal stream of rings. Watch the centre from above.',260,53,25,(grip,pass)=>{
  for(let i=0;i<12;i++){
    const x=(i-5.5)*0.45
    const pair=[grip([x,1,-2.8]),grip([x,1,2.8])]
    pass(i%2?pair.reverse():pair,i/12,'club')
    pass([grip([-3,1.6,x]),grip([3,1.6,-x])],(11-i)/12,'ring',0.72)
  }
})

ensemble('Pendulum wave','A bank of progressively shorter tethers starts in unison and separates into waves.',1200,12,39,(grip,pass,poi)=>{
  for(let i=0;i<24;i++) poi([(i-11.5)*0.32,2.8,0],2.2*(24/(24+i))**2,59,90)
})

ensemble('Suspension bridge','Low tethers hang from an arch. Clubs vault over the deck in pairs from opposite banks.',320,16,24,(grip,pass,poi)=>{
  for(let i=0;i<12;i++){
    const x=(i-5.5)*0.5
    poi([x,2.3-x*x/7,0],1.6-x*x/7,48,90,0,1.2)
    pass([grip([x,1,-1.4]),grip([x,1,1.4])],Math.abs(i-5.5)/6,'club')
  }
})

ensemble('Prism cascade','Five stacked triangles exchange rings up the tower and return them down the outside.',500,21,18,(grip,pass)=>{
  const levels=row(5,k=>row(6,i=>grip(circle(i+k/4,6,1.65,0.6+k*0.85))))
  for(let i=0;i<6;i++) for(let k=0;k<5;k++)
    pass(row(5,j=>levels[(k+j)%5][(i+2*j)%6]),i/6,'ring')
})

ensemble('Sunflower','Eight petals burst outward together. The central rotor continues underneath the returning balls.',300,67,0,(grip,pass,poi)=>{
  for(let i=0;i<8;i++){
    const stem=grip(circle(i,8,1.4))
    for(const j of [-1,0,1]) pass([stem,grip(circle(3*i+j,24,3.8))],0.04*(j+1),j?'sphere':'ring',j?0.76:0.97)
    poi(circle(i,8,0.7),0.42,70,i*45,0,2.9)
  }
})

ensemble('Tidal floor','A circular ripple runs from the centre of a square array to all four corners.',160,32,31,(grip,pass)=>{
  for(let x=-3;x<=3;x++) for(let z=-3;z<=3;z++)
    pass([grip([x*0.68,0.4,z*0.68])],Math.hypot(x,z)/5)
})

ensemble('Figure eight relay','Two intersecting loops share a gate. A pair of pendulums swings across the opening.',400,46,8,(grip,pass,poi)=>{
  const gate=grip([0,1,0])
  for(const s of [-1,1]){
    const loop=row(12,i=>i?grip(circle(i+6,12,2).map((v,j)=>j===0?s*(2+v):v)):gate)
    loop.forEach((_,i)=>pass(row(4,j=>loop[(i+3*j)%12]),i/12,s<0?'ring':'sphere'))
    poi([0,2.6,s*0.5],1.3,68*s,0)
  }
})

ensemble('Cable loom','A curtain of hanging weights separates two rows of shuttles that weave back and forth.',440,27,-19,(grip,pass,poi)=>{
  const racks=[-1,1].map(s=>row(10,i=>grip([(i-4.5)*0.62,1,s*1.6])))
  for(let i=0;i<10;i++){
    const j=(i+1)%10
    poi([(i-4.5)*0.62,2.7,0],1.85,i%2?36:-36,90)
    pass([racks[0][i],racks[1][j],racks[0][j],racks[1][i]],i/10,'cylinder')
  }
})

ensemble('Twin cyclones','Two spirals climb around a tilted axis. Each summit launches a long return to the base.',600,17,28,(grip,pass)=>{
  for(const side of [0,1]){
    const spiral=row(18,i=>grip(circle(i+6*side,12,0.65+0.09*i,0.45+0.23*i)))
    spiral.forEach((_,i)=>pass(row(6,j=>spiral[(i+3*j)%18]),(i%6)/6,side?'club':'sphere'))
  }
})

ensemble('Hourglass','Four diagonals funnel through a single waist between two squares of pendulums.',480,19,32,(grip,pass,poi)=>{
  const hub=grip([0,1.9,0])
  for(let i=0;i<4;i++){
    const a=grip(circle(i,4,2.5,0.6)),b=grip(circle(i+2,4,2.5,3.2))
    for(let k=0;k<3;k++) pass([a,hub,b],k/3,shapes[k])
    for(const y of [1.1,3.7]) poi(circle(i+0.5,4,2.4,y),0.75,50,i*90,9)
  }
})

ensemble('Planetary gears','Three small wheels share rim stations with a slower outer triangle of long passes.',540,58,14,(grip,pass)=>{
  const hubs=row(3,k=>{
    const center=circle(k,3,2)
    const wheel=row(9,i=>grip(circle(i+3*k,9,1,0).map((v,j)=>v+center[j])))
    wheel.forEach((_,i)=>pass(row(6,j=>wheel[(i+j)%9]),i/9,'sphere'))
    return wheel[0]
  })
  for(let i=0;i<3;i++) pass(row(3,j=>hubs[(i+j)%3]),i/3,'ring')
})
