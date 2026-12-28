import {fromJSON} from '../language.mjs'

const kinds=['poi','club','ring','pipe']
export function flower(settings,roll,validate){
  const choose=(value,options)=>{
    if(value===undefined||value==='')return options[roll(options.length)]
    if(!options.includes(value))throw Error('Choose a listed flower setting.')
    return value
  }
  const {left,wave=0}=settings
  if(!Number.isFinite(wave)||wave<0||wave>0.15)throw Error('Use a depth wave from 0 to 15 cm.')
  const plane=choose(settings.plane,['front','side','horizontal'])
  const drive=choose(settings.drive??'body',['body','arm'])
  const flat=plane==='horizontal',side=plane==='side'
  const direction=roll(2)?1:-1
  function part(o,sign){
    const kind=choose(o.kind,kinds),poi=kind==='poi'
    const spin=choose(o.spin,['inspin','antispin'])
    const radii=o.radii
    if(radii!==undefined&&(!Array.isArray(radii)||!radii.length||radii.length>8||
      !radii.every(r=>Number.isFinite(r)&&r>=0.01&&r<=0.3)))
      throw Error('Use radii from 1 to 30 cm.')
    const petals=choose(o.petals??(radii?.length>1?radii.length:undefined),[2,3,4,5,6,7,8])
    if(radii&&radii.length!==1&&radii.length!==petals)throw Error('Enter one size or as many radii as petals.')
    const turns=sign*direction*(1+(spin==='inspin'?petals:-petals))
    const angle=poi?(flat?180:0):roll(12)*30
    const small=poi&&Math.abs(turns)===1
    const circle=radii?.[0]??((small?5:left?9:flat?8:side?10:13)+roll(small?3:4))/100
    const body={poi:{length:flat||left?0.19:0.23,radius:0.04},club:{radius:flat?0.065:0.095},
      ring:{radius:flat?0.095:0.13,thickness:0.018},pipe:{radius:0.03,height:flat?0.24:0.36}}[kind]
    const x=flat?0.605:side?0.65:left?0.425:0.35
    const at=[x*sign,flat?1.14:1.29,flat?-0.06:side?-0.08:-0.45]
    const id=sign===1?'R':'L'
    const hand=['hand',id,{at,plane,circle,turns:sign*direction,angle,
      radii:radii?.length>1?radii:undefined,wave:wave?sign*wave:undefined}]
    const prop=[kind,sign===1?'P':'Q',{hand:id,...body,plane,angle,turns,mass:poi?0.12:0.15}]
    return {hand,prop,kind,beats:Math.abs(turns),label:kind+' · '+spin+' · '+petals+' petals'}
  }
  const parts=[part(settings,1)]
  if(left)parts.push(part(left,-1))
  // Protect the slow poi from nearly weightless, rapidly changing pulls.
  // Limit the fast prop's angular step independently.
  const fastest=Math.max(...parts.map(p=>p.beats))
  const slowPoi=Math.min(...parts.filter(p=>p.kind==='poi').map(p=>p.beats))
  const duration=(42+Math.max(fastest*28,Math.min(fastest*(56+roll(5)),slowPoi*60)))/100
  const options={duration,drive,turn:'still',trail:Math.min(duration,1.6),projection:'orthographic',
    yaw:side?(left?127:102):165,pitch:flat?63:7,light:[3,5,-4],ambient:0.56}
  const rows=[['scene',null,options],parts[1]?.hand??['hand','L',{at:[-0.38,1.05,-0.19]}],
    parts[0].hand,...parts.map(p=>p.prop)]
  // Search only placement. The requested sizes, phase laws and prop
  // dimensions are identical in every candidate, including the saved score.
  const layout=parts.map(p=>p.hand[2].at)
  const shifts=flat?[[0,0],[-0.04,0.03],[0.02,0.05]]:
    side?[[0,0],[-0.04,0.04],[0.02,0.06],[0.045,0.04],[0.03,-0.04]]:[[0,0],[0.04,0.045],[-0.035,0.065],[0.07,0.04]]
  let first
  for(const [spread,lift] of shifts){
    parts.forEach((p,i)=>{
      const [x,y,z]=layout[i]
      p.hand[2].at=[+(x+Math.sign(x)*spread).toFixed(3),+(y+lift).toFixed(3),z]
    })
    const code=fromJSON(JSON.stringify(rows))
    try{validate?.(code)}catch(error){
      if(!/Clearance|arm reach|speed limit/.test(error.message))throw error
      first??=error
      continue
    }
    return {code,kinds:parts.map(p=>p.kind),motion:parts.map(p=>p.label).join(' / ')+' · '+plane}
  }
  throw first
}
