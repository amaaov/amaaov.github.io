import {equipment,emitters,sourceFields} from '../equipment.mjs'
import {fail} from '../language.mjs'

export const colors=['ff875a','7ff0d0','ffd26a','a7b3ff','ff9be0','9de1ff']
// Reserve the original six colours, then distribute additional hues around the wheel.
for(let i=6;i<64;i++){
  const h=i*2.39996323
  const channel=angle=>Math.round(171+82*Math.cos(angle)).toString(16).padStart(2,'0')
  colors.push(channel(h)+channel(h-2*Math.PI/3)+channel(h+2*Math.PI/3))
}
export const shapes=['sphere','box','ring','club','cylinder','pipe']
const timing=['turns','plane','angle','stop','resume','after']
const transforms=['rotation','scale']
const surface=['shape','radius','color','roughness','metallic','visible','spin',...transforms]
export const cameraFields=['yaw','pitch','distance','target','lens','projection','near','far']
export const fields={
  scene:['duration','gravity','recovery','floor','drive','approach','fold','raised','turn','steps','begin','span','facing','angular_drag','contacts','tangles','light','power','key_color','shadows','ambient','ambient_color','background','trail',...cameraFields],
  grip:['at','position'],
  hand:['at','release','sway','cycle','orbit','circle','radii','wave',...timing],
  ball:['hand','offset',...surface],
  toss:['from','to','at','flight','turns','launch','tilt','extra','depth'],
  poi:['hand','max_drive','length','mass','style',...timing,'omega','azimuth','sideways','drag',...surface],
  light:['type','color','intensity','visible','position','direction','cone'],
  source:['type','position','direction','speed','spread','life','count','color','intensity','length','radius','focus','visible'],
  mesh:['position',...surface],
  key:['at','position',...transforms]
}
for(const [kind,o] of Object.entries(equipment)){
  const motion=kind==='diabolo'?['other','length','travel']:['offset',...('turns' in o?['turns']:['drag','flutter'])]
  fields[kind]=['hand',...motion,...surface.filter(k=>k!=='shape')]
}
for(const kind of ['mesh','ball','poi',...Object.keys(equipment)]){
  const keys=fields[kind]
  keys.splice(keys.indexOf('radius')+1,0,'diameter','height')
  if(['ring','pipe','poi'].includes(kind)) keys.push('thickness')
  if(kind==='mesh') continue
  if(['club','ring','pipe','ball'].includes(kind)){
    if(kind!=='ball') keys.push('angle')
    if(kind==='ball') keys.push('turns')
    keys.push('style','plane','angular_drag')
  }
  if(!keys.includes('mass')) keys.push('mass')
  keys.splice(keys.indexOf('mass')+1,0,'weight')
  keys.push('viscosity','flexibility','restitution','collide')
  if(['ball','ring','pipe'].includes(kind)) keys.push('parent')
}
export const vectors=['direction','release','sway','orbit','offset','light','target','position','spin',...transforms]
export const choices={recovery:['stand','rise','foot'],floor:['mat','spring','viscous'],approach:['prepared','late'],drive:['body','arm'],turn:['still','pirouette','frontflip','backflip'],style:['spin','no_beat','flat','flat_front'],plane:['front','side','horizontal'],type:['point','spot','directional','ambient'],projection:['perspective','orthographic'],shape:shapes}
export const defaults={near:0.01,trail:0.18,key_color:'ffffff',ambient_color:'ffffff',shadows:1,
  yaw:23,pitch:14,lens:32,projection:'perspective',light:[-3,6,4],power:1,
  ambient:0.28,background:'122630',rotation:[0,0,0],scale:[1,1,1],spin:[0,0,0],position:[0,0,0],
  shape:'sphere',radius:0.078,roughness:0.38,metallic:0.08,visible:1}
export const lampDefaults={type:'point',intensity:1,color:'ffffff',visible:1,position:[0,2,1],direction:[0,-1,0],cone:30}
export const isColor=k=>['color','background','key_color','ambient_color'].includes(k)
export const toggles=['fold','raised','contacts','tangles','collide','visible','shadows']
export const ranges={wave:[-0.15,0.15],fold:[0,1],raised:[0,1],max_drive:[0.01,10000],steps:[1,4],begin:[0,60],span:[0.01,60],diameter:[0.01,10],height:[0.005,10],mass:[0.001,100],weight:[0.00001,3000],thickness:[0.001,5],
  viscosity:[0,10],flexibility:[0,1],restitution:[0,1],contacts:[0,1],tangles:[0,1],collide:[0,1],
  speed:[0.01,20],spread:[0,2],life:[0.05,5],count:[1,80],focus:[0.01,50],
  depth:[-1,1],facing:[-180,180],launch:[-180,180],tilt:[-180,180],extra:[0,8],turns:[-20,20],after:[-20,20],angle:[-360,360],circle:[0.001,5],angular_drag:[0,20],stop:[0,60],resume:[0,60],travel:[0,0.98],flutter:[0,1],drag:[0,10],near:[0.001,100],far:[0.01,1000000],trail:[0,3],shadows:[0,1],
  intensity:[0,10000],direction:[-100,100],cone:[1,90],radius:[0.005,5],power:[0,5],ambient:[0,1],metallic:[0,1],roughness:[0,1],
  yaw:[-360,360],pitch:[-90,90],lens:[8,160],distance:[0.02,100000],visible:[0,1],
  light:[-100,100],target:[-100000,100000],position:[-100,100],scale:[0.01,100],spin:[-3600,3600],rotation:[-36000,36000]}

export function validateFields(kind,o,line){
  if(o.diameter!==undefined&&o.radius!==undefined) fail(line,'Choose either radius or diameter.')
  if(kind==='scene'&&o.far<=(o.near??defaults.near)) fail(line,'Far clip must exceed near clip.')
  if(kind==='source'&&(typeof o.type!=='string'||!Object.hasOwn(emitters,o.type))) fail(line,'Choose a source type.')
  const allowed=kind==='source'?sourceFields(o.type):fields[kind]
  for(const [key,value] of Object.entries(o)){
    if(!allowed.includes(key)) fail(line,'Unknown '+kind+' option '+key+'.')
    if(kind!=='source' && choices[key] && !choices[key].includes(value)) fail(line,'Choose '+choices[key].join(' or ')+'.')
    if(isColor(key) && !(typeof value==='string' && /^[a-f0-9]{6}$/i.test(value)))
      fail(line,'Use six hexadecimal digits for '+key+'.')
    if(['turns','after'].includes(key)&&!Number.isInteger(value*2)) fail(line,'Use whole or half turns. Negative turns reverse direction.')
    if(key==='extra'&&!Number.isInteger(value)) fail(line,'Use whole extra turns in hand.')
    if(key==='count'&&!Number.isInteger(value)) fail(line,'Use a whole particle count.')
    if(key==='radii'&&(!Array.isArray(value)||value.length<2||value.length>8||
       !value.every(r=>Number.isFinite(r)&&r>=0.01&&r<=0.3)))
      fail(line,'Use 2 to 8 radii in metres, each between 0.01 and 0.3.')
    if(!ranges[key]) continue
    const [min,max]=ranges[key]
    const ok=n=>Number.isFinite(n)&&n>=min&&n<=max
    if(vectors.includes(key)?!Array.isArray(value)||value.length!==3||!value.every(ok):!ok(value))
      fail(line,'Use '+min+' to '+max+' for '+key+'.')
    if((key==='light'||key==='direction')&&!value.some(Boolean)) fail(line,'Choose a nonzero light direction.')
    if(toggles.includes(key)&&!Number.isInteger(value)) fail(line,'Use 0 or 1 for '+key+'.')
  }
}

export const rgb=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)
