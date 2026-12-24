import {basis,unit,farClip,dot} from './camera.mjs'
import {geometry} from './geometry.mjs'
import {defaults,rgb} from './properties.mjs'
import {software} from './software.mjs'

const vertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
uniform vec3 origin,stretch,target;
uniform vec4 rotation;
uniform mat3 axes;
uniform float distanceToTarget,aspect,focal,nearPlane,farPlane;
uniform bool perspective,shadow;
uniform vec3 light;
uniform float floorY;
out vec3 N,viewDir,worldPoint;
vec3 rotate(vec3 v){return v+2.0*cross(rotation.xyz,cross(rotation.xyz,v)+rotation.w*v);}
void main(){
  vec3 delta=origin+rotate(point*stretch)-target;
  if(shadow) delta-=light*((delta.y+target.y-floorY)/light.y);
  vec3 p=delta*axes;
  float z=distanceToTarget-p.z;
  float w=perspective?z:distanceToTarget;
  worldPoint=delta+target;
  float clip=perspective?z-2.0*nearPlane*(farPlane-z)/(farPlane-nearPlane):
    w*(2.0*(z-nearPlane)/(farPlane-nearPlane)-1.0);
  gl_Position=vec4(p.x*focal/aspect,p.y*focal,clip,w);
  N=rotate(normal/stretch);
  viewDir=perspective?axes[2]*distanceToTarget-delta:axes[2];
}`
const fragment=`#version 300 es
precision highp float;
in vec3 N,viewDir,worldPoint;
uniform vec3 color,ambient;
uniform int count;
uniform vec4 origins[17],rays[17],energy[17];
uniform float roughness,metallic,opacity,alpha,glow;
uniform bool film,mist;
out vec4 outColor;
void main(){
  if(opacity<1.0){outColor=vec4(color,opacity);return;}
  vec3 n=normalize(N),v=normalize(viewDir);
  vec3 lit=color*ambient;
  for(int i=0;i<count;i++){
    vec3 l=-rays[i].xyz;
    float gain=1.0;
    if(origins[i].w>0.0){
      l=origins[i].xyz-worldPoint;
      float d2=dot(l,l);
      gain=1.0/max(0.01,d2);
      l*=inversesqrt(max(d2,1e-10));
      if(rays[i].w>=0.0) gain*=smoothstep(rays[i].w,energy[i].w,dot(-l,rays[i].xyz));
    }
    float diffuse=max(0.0,dot(n,l));
    float shine=pow(max(0.0,dot(n,normalize(l+v))),mix(120.0,6.0,roughness));
    vec3 reflection=mix(vec3(1),color,metallic)*shine*(0.6+metallic)*(1.0-0.65*roughness);
    lit+=energy[i].xyz*gain*(color*(0.88-0.42*metallic)*diffuse+reflection);
  }
  float a=alpha;
  if(mist){
    a*=pow(max(0.0,dot(n,v)),2.0);
    lit=color;
  }
  if(film){
    float edge=pow(1.0-abs(dot(n,v)),2.0);
    lit+=0.5*edge*(1.0+cos(vec3(0,2,4)+n.y*6.0+edge*8.0));
    a+=edge*0.56;
  }
  outColor=vec4(mix(lit,color,glow),a);
}`

function uploadLights(gl,loc,{ambient,sources}){
  gl.uniform3fv(loc.ambient,ambient)
  gl.uniform1i(loc.count,sources.length)
  if(!sources.length) return
  const origins=[],rays=[],energy=[]
  for(const {position,direction,color,intensity,spot} of sources){
    origins.push(...(position??[0,0,0]),position?1:0)
    rays.push(...(direction??[0,0,0]),spot?Math.cos(spot.outerConeAngle):-1)
    energy.push(...color.map(v=>v*intensity),spot?Math.cos(spot.innerConeAngle):0)
  }
  gl.uniform4fv(loc['origins[0]'],origins)
  gl.uniform4fv(loc['rays[0]'],rays)
  gl.uniform4fv(loc['energy[0]'],energy)
}

export function renderer(canvas,redraw){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl) return software(canvas)
  let program,loc,meshes,lines
  function buffer(data,target=gl.ARRAY_BUFFER){
    const id=gl.createBuffer()
    gl.bindBuffer(target,id)
    gl.bufferData(target,data,gl.STATIC_DRAW)
    return id
  }
  function init(){
    program=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    loc=Object.fromEntries(Array.from({length:gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)},(_,i)=>{
      const {name}=gl.getActiveUniform(program,i)
      return [name,gl.getUniformLocation(program,name)]
    }))
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.enableVertexAttribArray(0)
    lines=gl.createBuffer()
    meshes=new Map()
  }
  init()
  canvas.onwebglcontextlost=e=>e.preventDefault()
  canvas.onwebglcontextrestored=()=>{init();redraw()}
  function attribute(k,id){
    gl.bindBuffer(gl.ARRAY_BUFFER,id)
    gl.vertexAttribPointer(k,3,gl.FLOAT,false,0,0)
  }
  return (view,w,items,strokes,rig)=>{
    if(gl.isContextLost()) return
    const {right,up,back}=basis(view),o={...defaults,...w.scene.options}
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix3fv(loc.axes,false,[...right,...up,...back])
    gl.uniform3fv(loc.target,view.target)
    uploadLights(gl,loc,rig)
    gl.uniform3fv(loc.light,unit(o.light))
    gl.uniform1i(loc.perspective,view.projection==='perspective')
    for(const [k,v] of Object.entries({focal:view.lens/12,aspect:view.width/view.height,distanceToTarget:view.distance,
      nearPlane:view.near,farPlane:farClip(view),opacity:1}))
      gl.uniform1f(loc[k],v)
    gl.enableVertexAttribArray(1)
    gl.uniform1f(loc.floorY,w.floor)
    const opaque=[],transparent=[]
    for(const item of items) ((item.alpha??1)<1?transparent:opaque).push(item)
    function solids(shadow,group){
      gl.uniform1i(loc.shadow,shadow)
      gl.uniform1f(loc.opacity,shadow?0.34:1)
      for(const item of group){
        if(shadow&&item.effect) continue
        const key=item.surface?'stream':item.shape
        if(!meshes.has(key)){
          const {vertices,normals,indices}=item.surface??geometry(item.shape)
          meshes.set(key,[buffer(vertices),buffer(normals),buffer(indices,gl.ELEMENT_ARRAY_BUFFER),indices.length])
        }
        const [points,normals,indices,stored]=meshes.get(key)
        const count=item.surface?.indices.length??stored
        if(item.surface){
          for(const [id,data] of [[points,item.surface.vertices],[normals,item.surface.normals],[indices,item.surface.indices]]){
            const target=id===indices?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER
            gl.bindBuffer(target,id)
            gl.bufferData(target,data,gl.STREAM_DRAW)
          }
        }
        attribute(0,points)
        attribute(1,normals)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
        gl.uniform3fv(loc.origin,item.position)
        gl.uniform3fv(loc.stretch,item.scale)
        gl.uniform4fv(loc.rotation,item.rotation)
        gl.uniform3fv(loc.color,shadow?[0.01,0.02,0.04]:rgb(item.color))
        gl.uniform1f(loc.alpha,item.alpha??1)
        gl.uniform1f(loc.glow,item.glow??0)
        gl.uniform1i(loc.mist,item.shape==='puff')
        gl.uniform1i(loc.film,item.shape==='bubble')
        gl.uniform1f(loc.roughness,item.roughness)
        gl.uniform1f(loc.metallic,item.metallic)
        const sheet=item.shape==='scarf'||item.shape==='paper'
        if(sheet) gl.enable(gl.CULL_FACE)
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
        if(sheet) gl.disable(gl.CULL_FACE)
      }
    }
    if(o.shadows&&unit(o.light)[1]>0.1&&view.target[1]+view.distance*back[1]>w.floor&&o.power>0){
      gl.depthMask(false)
      solids(true,opaque)
      gl.depthMask(true)
    }
    solids(false,opaque)
    if(transparent.length){
      transparent.sort((a,b)=>dot(back,a.position)-dot(back,b.position))
      gl.depthMask(false)
      solids(false,transparent)
      gl.depthMask(true)
    }
    gl.disableVertexAttribArray(1)
    gl.uniform3f(loc.origin,0,0,0)
    gl.uniform3f(loc.stretch,1,1,1)
    gl.uniform4f(loc.rotation,0,0,0,1)
    gl.depthMask(false)
    attribute(0,lines)
    for(const {data,color,alpha,segments} of strokes){
      gl.uniform3fv(loc.color,rgb(color))
      gl.uniform1f(loc.opacity,alpha)
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW)
      gl.drawArrays(segments?gl.LINES:gl.LINE_STRIP,0,data.length/3)
    }
    gl.depthMask(true)
  }
}
