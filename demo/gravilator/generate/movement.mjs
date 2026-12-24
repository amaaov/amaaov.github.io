const round=x=>Number(x.toFixed(3))

// Free movement uses independent stations and timing. For continuous
// flight, two staggered routes cover the cycle, or one rethrows on catch.
function freeRoute(rows,index,count,plan,roll){
  const {period,length,heat,hold}=plan
  const cover=hold==='avoid'&&index<2
  const steps=Math.min(4,Math.max(1,Math.floor(length/2)))
  const legs=cover?steps:Math.max(1,steps-Math.round(roll(steps)*heat))
  const phase=cover?index/2:hold==='include'?0:roll(100)/100*heat
  const angle=2*Math.PI*index/count
  const a=[round(0.9*Math.cos(angle)),0.9,round(0.9*Math.sin(angle))]
  const b=a.map((v,i)=>round(v+(i===1?0.25:0.15)+(roll(81)-40)*heat/100))
  const from='G'+index
  const carry=!cover||count>1
  rows.push(['hand',from,carry?{at:a,release:b}:{at:a}])
  return Array.from({length:legs},(_,i)=>{
    const start=Math.floor((i+phase)*period/legs)
    const gap=Math.floor((i+1+phase)*period/legs)-start
    const ratio=cover?(count===1?1:0.64+heat*roll(20)/100):0.58+heat*(roll(50)-25)/100
    return {from,to:from,at:start/100,flight:Math.round(gap*ratio)/100}
  })
}

export function movement(rows,kind,id,body,index,count,plan,roll,stations){
  const {heat,routes}=plan
  const route=routes?.[index]??freeRoute(rows,index,count,plan,roll)
  if(routes){
    // With no time in hand, turn once per beat between immediate redirects.
    if(plan.motion==='Flight turn')body.spin=[0,0,round(36000/plan.beat)]
    const hands=new Set(route.flatMap(f=>[f.from,f.to]))
    for(const hand of hands){
      if(stations.has(hand))continue
      stations.add(hand)
      const side=hand.endsWith('L')?-1:1
      const extra=hand.length>1
      const at=extra?[round(side*(0.46+0.12*(index%4))),round(0.82+0.15*Math.floor(index/4)),0]:[side*0.42,1,0]
      const across=roll(100)<heat*50
      const release=[round(side*(across?-0.26:0.14+heat*roll(15)/100)),
        round(1.13+heat*roll(38)/100),round((roll(81)-40)*heat/100)]
      rows.push(['hand',hand,extra||plan.shared?{at,release}:{at}])
    }
    body.offset=[0,0,round(0.55*((index+0.5)/count-0.5))]
  }
  rows.push([kind,id,{hand:route[0].from,...body}])
  for(const flight of route)rows.push(['toss',id,flight])
}

export function temper(item,heat){
  item.visible=1
  item.spin=item.spin.map(v=>round(v*heat))
  if(item.turns)item.turns=Math.round(item.turns*heat)
  if(item.kind==='ball')item.shape='sphere'
  if(item.kind==='poi'){
    item.omega=round(item.omega*heat)
    item.sideways=round(item.sideways*heat)
    item.angle=round(item.angle*(0.25+0.75*heat))
    for(const k of ['orbit','sway'])item.drive[k]=item.drive[k].map(v=>round(v*heat))
  }
  if(item.kind==='diabolo')item.travel=round(0.1+(item.travel-0.1)*heat)
}
