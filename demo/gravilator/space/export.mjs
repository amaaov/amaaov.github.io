import {basis,add,dot,radians,farClip} from './camera.mjs'
import {geometry,quaternion} from './geometry.mjs'
import {defaults} from './properties.mjs'
import {lighting,linearColor} from './lighting.mjs'

const align=n=>Math.ceil(n/4)*4
const lightKey='KHR_lights_punctual'

// glTF faces down local -Z. Rotate about world Y before pitching the eye.
const look=([x,y,z])=>quaternion([0,Math.atan2(x,z)/radians,0]).map((v,i,q)=>{
  const a=-Math.asin(y)/2
  return v*Math.cos(a)+[q[3],q[2],-q[1],-q[0]][i]*Math.sin(a)
})
export function glb(w,view){
  const o={...defaults,...w.scene.options}
  const {back}=basis(view),aspectRatio=view.width/view.height,ymag=view.distance*12/view.lens
  const clip={znear:view.near,zfar:farClip(view)}
  const camera=view.projection==='perspective'
    ?{type:'perspective',perspective:{aspectRatio,yfov:2*Math.atan(12/view.lens),...clip}}
    :{type:'orthographic',orthographic:{xmag:aspectRatio*ymag,ymag,...clip}}
  const nodes=[{name:'Gravilator Camera',camera:0,translation:add(view.target,back,view.distance),rotation:look(back)}]
  const {ambient,sources}=lighting(w.scene)
  const lights=sources.map(({position,direction,...lamp},light)=>{
    nodes.push({name:lamp.name,translation:position,rotation:direction&&look(direction.map(x=>-x)),
      extensions:{[lightKey]:{light}}})
    return lamp
  })
  const accessors=[], bufferViews=[], meshes=[], materials=[], samplers=[], channels=[], chunks=[]
  let size=0
  function store(data,type,min,max){
    const bufferView=bufferViews.length
    bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength})
    size+=align(data.byteLength)
    chunks.push(data)
    return accessors.push({bufferView,type,componentType:data instanceof Uint16Array?5123:5126,
      count:data.length/({SCALAR:1,VEC3:3,VEC4:4})[type],min,max})-1
  }
  const primitives=new Map()
  function primitive({shape,surface}){
    const key=surface??shape
    if(!primitives.has(key)){
      const {vertices,normals,indices}=surface??geometry(shape),min=[Infinity,Infinity,Infinity],max=min.map(n=>-n)
      vertices.forEach((v,i)=>{min[i%3]=Math.min(v,min[i%3]);max[i%3]=Math.max(v,max[i%3])})
      primitives.set(key,{attributes:{POSITION:store(vertices,'VEC3',min,max),NORMAL:store(normals,'VEC3')},
        indices:store(indices,'SCALAR')})
    }
    return primitives.get(key)
  }
  const period=w.scene.period, time=Float32Array.from({length:period+1},(_,i)=>i/100)
  const input=store(time,'SCALAR',[0],[time[period]])
  const tracks=[],morphs=[]
  const stride=Math.max(10,Math.ceil(period/32))
  const samples=[0]
  for(let t=stride;t<period;t+=stride) samples.push(t)
  samples.push(period)
  function delta(next,base){
    const data=next.map((x,i)=>x-base[i]),min=[Infinity,Infinity,Infinity],max=min.map(n=>-n)
    data.forEach((v,i)=>{min[i%3]=Math.min(min[i%3],v);max[i%3]=Math.max(max[i%3],v)})
    return store(data,'VEC3',min,max)
  }
  for(const [i,item] of w.frame(0).entries()){
    if(!item.visible) continue
    const name=item.type+' '+item.id
    const material=materials.push({name,alphaMode:item.alpha<1?'BLEND':undefined,
      emissiveFactor:item.glow?linearColor(item.color).map(x=>x*item.glow):undefined,pbrMetallicRoughness:{
      baseColorFactor:[...linearColor(item.color),item.alpha??1],metallicFactor:item.metallic,roughnessFactor:item.roughness}})-1
    const mesh=meshes.push({name,primitives:[{...primitive(item),material}]})-1
    const node=nodes.push({name,mesh,translation:item.position,scale:item.scale,rotation:item.rotation})-1
    if(item.surface&&['cotton','scarf'].includes(item.type)){
      const targets=[]
      meshes[mesh].primitives[0].targets=targets
      morphs.push({i,targets,base:item.surface,node})
    }
    for(const [key,path] of [['position','translation'],['rotation','rotation'],['scale','scale']]){
      const stride=item[key].length
      tracks.push({i,key,path,node,stride,data:new Float32Array(stride*time.length)})
    }
  }
  for(let t=0;t<=period;t++){
    const items=w.frame(t)
    if(t&&samples.includes(t)) for(const {i,targets,base} of morphs){
      const shape=items[i].surface
      targets.push({POSITION:delta(shape.vertices,base.vertices),NORMAL:delta(shape.normals,base.normals)})
    }
    for(const {i,key,data,stride} of tracks){
      const value=items[i][key], j=t*stride
      // Adjacent quaternions must use the same hemisphere for interpolation.
      const flip=key==='rotation'&&t&&dot4(value,data,j-stride)<0
      data.set(flip?value.map(x=>-x):value,j)
    }
  }
  for(const {node,path,stride,data} of tracks){
    if(!data.some((v,i)=>v!==data[i%stride])) continue
    const output=store(data,'VEC'+stride)
    const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1
    channels.push({sampler,target:{node,path}})
  }
  if(morphs.length){
    const n=samples.length-1,weights=new Float32Array(samples.length*n)
    for(let i=0;i<n;i++) weights[(i+1)*n+i]=1
    const input=store(Float32Array.from(samples,t=>t/100),'SCALAR',[0],[time[period]])
    const output=store(weights,'SCALAR')
    const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1
    for(const {node} of morphs) channels.push({sampler,target:{node,path:'weights'}})
  }
  const doc={asset:{version:'2.0',generator:'Gravilator'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i),
    extras:{gravity:w.scene.gravity,background:o.background,ambient:o.ambient,ambientRGB:ambient}}],
    buffers:[{byteLength:size}],bufferViews,accessors,nodes,meshes,materials,cameras:[camera],
    animations:channels.length?[{name:'Motion',samplers,channels}]:undefined,
    extensionsUsed:lights.length?[lightKey]:undefined,
    extensions:lights.length?{[lightKey]:{lights}}:undefined}
  const json=new TextEncoder().encode(JSON.stringify(doc)),offset=20+align(json.length)
  const bytes=new Uint8Array(offset+8+size),header=new DataView(bytes.buffer)
  const write=(i,v)=>header.setUint32(i,v,true)
  write(0,0x46546c67)
  write(4,2)
  write(8,bytes.length)
  write(12,offset-20)
  write(16,0x4e4f534a)
  bytes.fill(32,20,offset)
  bytes.set(json,20)
  write(offset,size)
  write(offset+4,0x004e4942)
  chunks.forEach((chunk,i)=>bytes.set(new Uint8Array(chunk.buffer),offset+8+bufferViews[i].byteOffset))
  return bytes.buffer
}
function dot4(q,data,j){
  return dot(q,data.subarray(j,j+3))+q[3]*data[j+3]
}
