import {add,unit} from './camera.mjs'
import {rotate} from './geometry.mjs'
import {pose} from '../model.mjs'
import {airAt} from '../motion.mjs'
import {solid} from './body.mjs'

// A two-sided sheet or a closed cotton shell. Neighbours, diagonals and
// second neighbours constrain extension, shear and local bending.
function lattice(shell){
  const cols=shell?14:11,rows=11,rest=[],edges=[],triangles=[]
  const index=(x,y)=>y*cols+(x+cols)%cols
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const u=x/(cols-1),v=y/(rows-1)
    if(shell){
      const lat=(v-0.5)*Math.PI,a=x*2*Math.PI/cols,r=Math.cos(lat)*(1+0.105*Math.sin(a*4+v*9)+0.06*Math.sin(22*v-a*3))
      rest.push(r*Math.cos(a),Math.sin(lat),r*Math.sin(a))
    }else rest.push(1.36*(u-0.5),2*v-1,0.095*Math.sin(13*u+3*v))
  }
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const a=index(x,y)
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1],[2,0],[0,2]]){
      if(y+dy>=rows||!shell&&(x+dx<0||x+dx>=cols)) continue
      const b=index(x+dx,y+dy)
      const length=Math.hypot(...[0,1,2].map(i=>rest[a*3+i]-rest[b*3+i]))
      edges.push([a*3,b*3,length,Math.max(dx,dy)===2])
      if(dx===1&&dy===1){
        const c=index(x+1,y),d=index(x,y+1)
        if(shell) triangles.push(a,d,c,c,d,b)
        else triangles.push(a,c,d,c,b,d)
      }
    }
  }
  return {rest:new Float32Array(rest),edges,triangles,cols}
}

function surface(v,{triangles},shell){
  const normals=new Float32Array(v.length)
  for(let i=0;i<triangles.length;i+=3){
    const a=3*triangles[i],b=3*triangles[i+1],c=3*triangles[i+2]
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
    const j=v[c]-v[a],k=v[c+1]-v[a+1],l=v[c+2]-v[a+2]
    for(const q of [a,b,c]){
      normals[q]+=y*l-z*k
      normals[q+1]+=z*j-x*l
      normals[q+2]+=x*k-y*j
    }
  }
  for(let i=0;i<v.length;i+=3) normals.set(unit(normals.subarray(i,i+3)),i)
  if(shell) return {vertices:v,normals,indices:new Uint16Array(triangles)}
  const back=triangles.map(i=>i+v.length/3).reverse()
  return {vertices:new Float32Array([...v,...v]),normals:new Float32Array([...normals,...normals.map(x=>-x)]),
    indices:new Uint16Array([...triangles,...back])}
}

const grids=[lattice(false),lattice(true)]
export function fabric(scene,p){
  const shell=p.kind==='cotton',grid=grids[Number(shell)],{rest,edges,cols}=grid
  const o=p.options,flex=o.flexibility??0.8,mass=o.mass??0.12
  const retention=Math.exp(-0.01*(6+4*(o.viscosity??0)))
  const drag=Math.min(0.35,(o.drag??1)*0.0012/mass)
  const checkpoints=new Map([[0,[rest,rest]]])
  let last=0,previous=rest,current=rest
  function step(t){
    const base=pose(scene,p,t),prior=pose(scene,p,t-1)
    const b=solid(p,p.kind,t,scene.period,null,base.position,base.u)
    const old=solid(p,p.kind,t-1,scene.period,null,prior.position,prior.u)
    const inv=b.rotation.map((n,i)=>i===3?n:-n)
    const v=new Float32Array(rest.length)
    for(let i=0;i<v.length;i+=3){
      const offset=current.subarray(i,i+3).map((x,k)=>x*b.scale[k])
      const at=add(base.position,rotate(b.rotation,offset))
      const before=add(prior.position,rotate(old.rotation,offset))
      const flow=add(airAt(scene,at),add(before,at,-1),100)
      // Local pressure varies along the material. Gravity remains an
      // independent acceleration even when aerodynamic drag is zero.
      const ripple=1+Math.min(0.75,(o.flutter??0)*4)*Math.sin(7*rest[i]+5*rest[i+1]-0.14*t)
      for(let k=0;k<3;k++) flow[k]*=drag*ripple
      flow[1]-=scene.gravity*0.01
      const force=rotate(inv,flow)
      for(let k=0;k<3;k++){
        const j=i+k
        const wind=force[k]*0.01/b.scale[k]
        const memory=(rest[j]-current[j])*(shell?0.12:0.022)
        const inertia=(current[j]-previous[j])*retention
        v[j]=current[j]+inertia+memory+flex*Math.max(-0.09,Math.min(0.09,wind))
      }
    }
    for(let pass=0;pass<4;pass++){
      for(const [a,b,len,bend] of edges){
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
        const length=Math.sqrt(x*x+y*y+z*z)||1
        const f=(1-len/length)*(bend?0.36-0.32*flex:0.45)
        v[a]+=x*f;v[a+1]+=y*f;v[a+2]+=z*f
        v[b]-=x*f;v[b+1]-=y*f;v[b+2]-=z*f
      }
      if(shell){
        for(const row of [0,10]) for(let i=1;i<cols;i++){
          const start=3*row*cols
          v.set(v.subarray(start,start+3),start+i*3)
        }
      }else{
        const pin=3*(5*cols+5)
        v.set(rest.subarray(pin,pin+3),pin)
      }
    }
    previous=current
    current=v
  }
  return t=>{
    t=flex?Math.floor(t):0
    if(t<last){
      last=Math.floor(t/50)*50
      ;[previous,current]=checkpoints.get(last)
    }
    while(last<t){
      step(++last)
      if(last%50===0) checkpoints.set(last,[previous,current])
    }
    return surface(current,grid,shell)
  }
}
