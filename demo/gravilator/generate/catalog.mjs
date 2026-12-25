import {equipment,emitters,sourceFields} from '../equipment.mjs'
import {choices,shapes} from '../space/properties.mjs'
import {pick,range,combine,either,repeat,list} from './domain.mjs'

const vec=(x,y=x,z=x)=>({size:x.size*y.size*z.size,draw:roll=>[x.draw(roll),y.draw(roll),z.draw(roll)]})
const fixed=value=>pick([value])
const hue=pick(['ff8154','ffb84c','ffda75','a3eb83','54f1d2','73c7ff','aa99ff','ff80ba','fff2e4'])
const tint=pick(['ffe0ba','fff8ed','b2eafa','c8c0ff','f3bfdf','cbffde'])
const shape=pick(shapes)
const rotation=vec(range(-80,80))
const scale=vec(range(70,135,100))
const horizontal=range(-95,95,100)
const position=vec(horizontal,range(40,205,100),horizontal)
const direction=vec(horizontal,range(-10,-2,10),horizontal)
const signed=pick([-3,-2,-1,1,2,3])
const visible={size:2n,draw:r=>Number(r(10)>0)}
const finish={color:hue,roughness:range(12,85,100),metallic:range(0,82,100),rotation,scale}
const spin=vec(range(-120,120))
const active={size:2n,draw:r=>Number(r(32)===0)}
const dimensions={useDiameter:pick([true,false]),height:range(13,42,100)}
const surface={...finish,spin,visible}
const style={...finish,...dimensions,spin,useWeight:pick([true,false]),mass:range(1,80,100),flexibility:range(0,100,100),
  viscosity:range(0,25,10),restitution:range(1,10,10),collide:visible,radius:range(6,15,100)}
const offset=vec(range(-9,9,100))

const environment=combine({
  contacts:active,tangles:active,angular_drag:range(0,8,10),duration:pick([3.6,4.2,4.8,5.4,6]),gravity:range(36,155,10),
  light:vec(range(-8,8),range(2,9),range(1,9)),key_color:tint,ambient_color:tint,
  power:range(6,14,10),ambient:range(21,45,100),shadows:pick([0,1]),
  background:pick(['12192d','0b2732','251c32','132c2c','2e1d24','172333']),
  trail:range(4,55,100),yaw:range(-165,165),pitch:range(-12,48),lens:range(23,58),
  projection:pick(choices.projection),near:range(1,9,100),far:range(300,900),
  margin:range(101,119,100),pan:vec(range(-6,6,100))
})

const mesh=combine({shape,position,...surface,...dimensions,radius:range(8,31,100),
  key:combine({phase:range(20,80,100),position,rotation,scale})})
const lamp=either(choices.type.map(type=>combine({
  type:fixed(type),color:hue,intensity:range(3,type==='ambient'?20:145,100),visible,
  ...(['spot','point'].includes(type)?{position}:{}),
  ...(['spot','directional'].includes(type)?{direction}:{}),
  ...(type==='spot'?{cone:range(14,62)}:{})
})))
function source(type){
  const options={type:fixed(type),position,direction,color:hue,visible,
    count:range(6,32),spread:range(1,52,100),life:range(42,110,100),
    speed:range(7,32,10),radius:range(5,35,100),intensity:range(20,150,100),
    length:range(12,32,10),focus:range(36,155,100)}
  if(['gas','steam','radiator','water'].includes(type))
    options.direction=vec(horizontal,range(4,10,10),horizontal)
  if(type==='water') options.radius=range(2,8,100)
  if(type==='radiation') options.count=range(2,7)
  return combine(Object.fromEntries(sourceFields(type).map(k=>[k,options[k]])))
}

export const set=combine({scene:environment,meshes:list(2,mesh),lights:list(3,lamp),
  sources:list(3,either(Object.keys(emitters).map(source)))})

const arc=combine({delay:range(0,16),air:range(31,68)})
const station=range(0,5)
const phase=range(0,71)
const route=count=>combine({phase,legs:repeat(count,arc),stops:repeat(count,station)})
const moving=count=>combine({phase,legs:repeat(count,arc),move:vec(range(-30,30,100),range(5,28,100),range(-30,30,100))})
const schedule=either([route(2),route(3),route(4),moving(2),moving(3)])
const drive=combine({sway:vec(range(-14,14,100)),orbit:vec(range(-12,12,100)),cycle:range(95,340,100)})

export const types=['ball','poi',...Object.keys(equipment)]
function slot(kind){
  const main={kind:fixed(kind),...style}
  if(['club','ball','ring','pipe','poi'].includes(kind))
    main.motionPlane=pick(['free','front','side','horizontal'])
  if(['ball','ring','pipe','club'].includes(kind)) main.angular_drag=range(0,20,10)
  if(['ring','poi','pipe'].includes(kind)) main.thickness=range(5,25,1000)
  if(['ball','ring','pipe'].includes(kind)) main.join={size:2n,draw:r=>r(4)===0}
  // The stick positions determine how to align the axle with the plane between the stick tips.
  if(kind==='diabolo'){
    const {rotation,...axle}=main
    return combine({...axle,position,length:range(90,168,100),travel:range(10,92,100),
      grip:vec(range(14,39,100),range(-12,12,100),range(-16,16,100)),
      spin:vec(fixed(0),either([range(-1200,-240),range(240,1200)]),fixed(0))})
  }
  if(kind==='poi') return combine({...main,position,drive,shape,length:range(32,86,100),
    mass:range(5,35,100),omega:range(-114,114,10),sideways:range(-9,9,10),
    azimuth:range(-180,179),angle:range(-180,179),drag:range(0,65,100)})
  const motion=kind==='ball'?{shape}:['club','ring','pipe'].includes(kind)?
    {turns:signed}:{drag:range(8,65,10),flutter:range(1,15,100)}
  return combine({...main,...motion,offset,schedule})
}
export const slots=Object.fromEntries(types.map(k=>[k,slot(k)]))
export const prop=either(Object.values(slots))
