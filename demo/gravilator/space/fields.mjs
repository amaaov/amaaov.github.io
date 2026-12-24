import {equipment,emitters,sourceDefaults,sourceFields} from '../equipment.mjs'
import {fields,toggles,vectors,defaults,choices,colors,lampDefaults,isColor} from './properties.mjs'

const labels={weight:'Weight (N)',diameter:'Diameter (m)',height:'Height (m)',thickness:'Thickness (m)',parent:'Attach to',
  contacts:'Collisions',collide:'Solid',tangles:'Cord contact',restitution:'Bounce (0–1)',flexibility:'Flex (0–1)',
  viscosity:'Viscosity (0–10)',speed:'Speed (m/s)',life:'Lifetime (s)',focus:'Focus (m)',flutter:'Flutter (m)',other:'Other hand',
  duration:'Duration (s)',cycle:'Cycle (s)',at:'At (s)',flight:'Flight (s)',length:'Length (m)',
  radius:'Radius (m)',mass:'Mass (kg)',omega:'Speed (rad/s)',sideways:'Side (m/s)',lens:'Lens (mm)',power:'Key power',
  light:'Key direction',key_color:'Key color',ambient_color:'Fill color',ambient:'Fill power',near:'Near clip (m)',far:'Far clip (m)',
  cone:'Half angle (°)',trail:'Trail (s)',
  distance:'Distance (m)',gravity:'Gravity (m/s²)',azimuth:'Azimuth (°)',angle:'Angle (°)'}
const title=k=>k[0].toUpperCase()+k.slice(1)
export function description([kind,id,o]){
  return kind==='scene'?'Scene':title(kind)+' '+id+(['key','toss'].includes(kind)?' · '+o.at+' s':'')
}

export function buildFields(root,row,scene){
  let read=controlsFor(root,row,scene)
  if(row[0]!=='source') return read
  const switchType=()=>{
    const type=root.querySelector('#prop-type')
    type.onchange=()=>{
      const [kind,id,options]=read(),next={type:type.value}
      for(const key of ['position','visible']) if(options[key]!==undefined) next[key]=options[key]
      read=controlsFor(root,[kind,id,next],scene)
      switchType()
      root.querySelector('#prop-type').focus()
    }
  }
  switchType()
  return ()=>read()
}

function controlsFor(root,[kind,id,o],scene){
  root.replaceChildren()
  const getters=[],hands=[...scene.hands.keys()]
  const inherited=kind==='key'?scene.meshes.find(m=>m.id===id).options:{}
  const settings=kind==='light'?lampDefaults:{...defaults,...inherited,gravity:9.81,drag:0,omega:0,angle:0,sideways:0,azimuth:0,mass:0.12,
    color:colors[scene.props.findIndex(p=>p.id===id)]??'84baff'}
  if(equipment[kind]) Object.assign(settings,scene.props.find(p=>p.id===id).options)
  if(kind==='source') Object.assign(settings,sourceDefaults(o.type))
  const scaled=(n,s)=>Number((n*s).toPrecision(10))
  if(o.diameter!==undefined) settings.radius=o.diameter/2
  settings.diameter=2*(o.radius??settings.radius)
  if(o.weight!==undefined) settings.mass=o.weight/scene.gravity
  settings.weight=scaled(o.mass??settings.mass,scene.gravity)
  if(kind==='ring'||kind==='pipe') settings.thickness=scaled(o.radius??settings.radius,kind==='ring'?0.16:0.18)
  if(kind==='poi') settings.thickness=0.01
  Object.assign(settings,{contacts:0,tangles:0,collide:1,viscosity:0,restitution:0.65,
    flexibility:['cotton','scarf','poi'].includes(kind)?0.8:0})
  const keys=kind==='source'?sourceFields(o.type):fields[kind]
  for(const key of keys){
    const section=kind==='scene'&&({light:'Lighting',background:'View',yaw:'Camera'})[key]
    if(section){
      const h=document.createElement('h3')
      h.textContent=section
      root.append(h)
    }
    const row=document.createElement('div')
    row.dataset.field=key
    const vector=vectors.includes(key)||key==='at'&&kind==='hand'
    const color=isColor(key)
    const toggle=toggles.includes(key)
    const parents=key==='parent'?scene.props.slice(0,scene.props.findIndex(p=>p.id===id)).filter(p=>
      p.hand===o.hand&&['ring','ball','pipe'].includes(p.kind)).map(p=>p.id):null
    const list=parents?['',...parents]:kind==='source'&&key==='type'?Object.keys(emitters):toggle?[1,0]:choices[key]??(['from','to','hand','other'].includes(key)?hands:null)
    const name=kind==='hand'&&key==='at'?'Position':labels[key]??title(key)
    const label=document.createElement(vector?'span':'label')
    label.textContent=name
    row.append(label)
    const container=document.createElement('div')
    if(vector) container.className='triple'
    const value=o[key]??settings[key]
    const controls=(vector?['x','y','z']:['']).map((axis,i)=>{
      const input=document.createElement(list?'select':'input')
      input.id='prop-'+key+(axis?'-'+axis:'')
      if(list) for(const option of list) input.add(new Option(toggle?(option?'On':'Off'):key==='type'?title(option):option||'None',option))
      else if(color) input.type='color'
      else Object.assign(input,{type:'number',step:'any',placeholder:'—'})
      if(axis){
        const component=document.createElement('label')
        component.textContent=axis.toUpperCase()
        input.setAttribute('aria-label',name+' '+axis.toUpperCase())
        component.append(input)
        container.append(component)
      }else{
        label.htmlFor=input.id
        container.append(input)
      }
      input.value=axis?value?.[i]??'':color?'#'+value:value??''
      return input
    })
    const initial=controls.map(el=>el.value)
    getters.push(out=>{
      if(row.hidden) return
      if(controls.every((el,i)=>el.value===initial[i])) return
      if(controls.every(el=>el.value==='')) delete out[key]
      else if(vector) out[key]=controls.map(el=>el.value===''?(key==='scale'?1:0):el.valueAsNumber)
      else if(color) out[key]=controls[0].value.slice(1)
      else out[key]=toggle?Number(controls[0].value):list?controls[0].value:controls[0].valueAsNumber
    })
    row.append(container)
    root.append(row)
  }
  // The last edited unit owns the value written back to the score.
  const pairs=[]
  for(const [a,b,factor] of [['mass','weight',scene.gravity],['radius','diameter',2]]){
    const first=root.querySelector('#prop-'+a),second=root.querySelector('#prop-'+b)
    if(!first||!second) continue
    let edited
    const sync=(src,dest,key,m)=>{
      edited=key
      dest.value=Number.isFinite(src.valueAsNumber)?scaled(src.valueAsNumber,m):''
    }
    first.oninput=()=>sync(first,second,a,factor)
    second.oninput=()=>sync(second,first,b,1/factor)
    pairs.push(out=>{
      if(!edited) return
      delete out[edited===a?b:a]
      const input=edited===a?first:second
      if(input.value!=='') out[edited]=input.valueAsNumber
    })
  }
  if(kind==='light'){
    const type=root.querySelector('#prop-type')
    const only={position:['point','spot'],direction:['spot','directional'],cone:['spot']}
    type.oninput=()=>{
      for(const [key,types] of Object.entries(only))
        root.querySelector('[data-field='+key+']').hidden=!types.includes(type.value)
    }
    type.oninput()
  }
  return ()=>{
    const out={...o}
    getters.forEach(read=>read(out))
    pairs.forEach(resolve=>resolve(out))
    return [kind,id,out]
  }
}
