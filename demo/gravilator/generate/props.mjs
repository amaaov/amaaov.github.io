import {throwable} from './pattern.mjs'
import {movement} from './movement.mjs'

const round=x=>Number(x.toFixed(3))
export const layouts=[
  (x,i,a)=>[Math.cos(a),1,Math.sin(a)],
  (x,i)=>[x,0.65+i*0.2,0],
  (x,i)=>[x,1+i%2*0.5,i%2-0.5],
  (x,i,a)=>[1.2*Math.cos(a),1.2+0.76*Math.sin(a),x]
]
function station(i,layout){
  return layout((i-2.5)*0.45,i,i*Math.PI/3).map(round)
}

export function dimensions(body){
  if(body.useDiameter){
    body.diameter=round(body.radius*2)
    delete body.radius
  }
  delete body.useDiameter
  return body
}

export function writeProps(rows,items,layout,period,pulse,plan,roll){
  const count=items.filter(p=>throwable(p.kind)).length
  let lane=0
  const hands=new Set()
  let mount
  items.forEach(({kind,position,drive,grip,schedule,join,motionPlane,...body},i)=>{
    const id='P'+i,hand='H'+i
    if(body.useWeight){
      body.weight=round(body.mass*rows[0][2].gravity)
      delete body.mass
    }
    delete body.useWeight
    dimensions(body)
    if(plan&&throwable(kind)){
      movement(rows,kind,id,body,lane++,count,plan,roll,hands)
    }else if(join&&mount){
      rows.push([kind,id,{...body,...mount}])
    }else if(kind==='poi'){
      if(!plan&&motionPlane!=='free'&&!rows[0][2].tangles){
        const {omega,sideways,azimuth,drag,...head}=body
        const turn=omega<0?-1:1
        const pause={stop:Math.round(period*0.4)/100,resume:Math.round(period*0.6)/100}
        const circle={circle:round(head.length/2),angle:azimuth,plane:motionPlane,turns:turn}
        const poi={hand,...head,style:'spin',plane:motionPlane,turns:-2*turn}
        if(motionPlane==='side'&&Math.abs(omega)>6){
          rows[0][2].facing??=azimuth
          Object.assign(poi,{style:'no_beat',turns:turn/2})
          delete poi.angle
          rows.push(['hand',hand,{at:position,...circle}],[kind,id,poi],
            ['toss',id,{from:hand,to:hand,at:0.6,flight:0.7,launch:turn*45,tilt:round(head.angle/4),extra:1,depth:round(sideways/100)}])
          return
        }
        if(sideways>=0) Object.assign(circle,{...pause,after:-turn})
        else Object.assign(poi,{...pause,after:turn})
        rows.push(['hand',hand,{at:position,...circle}],[kind,id,poi])
      }else rows.push(['hand',hand,{at:position,...drive}],[kind,id,{hand,...body}])
    }else if(kind==='diabolo'){
      const other='D'+i
      const tip=side=>position.map((x,j)=>round(x+side*grip[j]))
      const rotation=[90,0,round(Math.atan2(grip[2],grip[0])*180/Math.PI)]
      rows.push(['hand',hand,{at:tip(-1)}],['hand',other,{at:tip(1)}],
        [kind,id,{hand,other,rotation,...body}])
    }else{
      const {legs,stops,move,phase}=schedule
      const planar=motionPlane&&motionPlane!=='free'
      if(planar){
        delete body.spin
        delete body.rotation
        Object.assign(body,{plane:motionPlane,style:'spin',turns:body.turns||1})
      }
      const route=legs.map((_,j)=>{
        const index=move?i%6:stops[j],name=move?hand:'S'+index
        if(!hands.has(name)){
          const at=station(index,layout)
          const release=move?.map((v,d)=>round(at[d]+v))
          rows.push(['hand',name,move?{at,release}:{at}])
          hands.add(name)
        }
        return name
      })
      rows.push([kind,id,{hand:route[0],...body}])
      if(join!==undefined&&!move) mount={parent:id,hand:route[0]}
      // A beat is at least 90 ticks. Even the latest catch leaves time to reset.
      const beat=Math.floor(period/legs.length)
      const shift=Math.floor((pulse?(i*pulse)%72:phase)*(beat-16)/72)
      legs.forEach(({delay,air},j)=>{
        const at=(j*beat+shift+(pulse?((i+j)*pulse)%17:delay))/100
        const flight=(air+Math.floor((beat-90)*0.32))/100
        const toss={from:route[j],to:route[(j+1)%route.length],at,flight}
        if(planar&&j<2) toss.turns=body.turns+(j?-0.5:0.5)
        rows.push(['toss',id,toss])
      })
    }
  })
}
