import {radians,unit,add} from './camera.mjs'

const cache=new Map()
export function geometry(shape,width){
  if(!width&&cache.has(shape)) return cache.get(shape)
  const vertices=[], normals=[], indices=[]
  const vertex=(x,y,z,n)=>{vertices.push(x,y,z);normals.push(...n)}
  const quad=(a,b,c,d)=>indices.push(a,b,c,c,b,d)
  if(shape==='scarf'||shape==='paper'){
    const silk=shape==='scarf',n=silk?20:8
    for(const sign of [-1,1]) for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){
      const x=2*i/n-1,y=2*j/n-1,phase=x*6+y*2
      const z=silk?0.12*Math.sin(phase):0.11*Math.abs(x)
      const dx=silk?0.72*Math.cos(phase):0.11*Math.sign(x),dy=silk?dx/3:0
      vertex(x*0.68+(silk?0.12*Math.sin(4*y):0),y+(silk?0.09*Math.sin(phase):0),z,unit([-dx/0.68*sign,-dy*sign,sign]))
      if(!i||!j) continue
      const d=vertices.length/3-1,a=d-n-2
      if(sign===1) quad(a,a+1,d-1,d)
      else quad(a,d-1,a+1,d)
    }
  }else if(shape==='box'){
    for(let i=0;i<3;i++) for(const side of [-1,1]){
      const a=vertices.length/3, n=[0,0,0]
      n[i]=side
      for(const u of [-1,1]) for(const v of [-1,1]){
        const p=n.slice()
        p[(i+1)%3]=u*side
        p[(i+2)%3]=v
        vertex(...p,n)
      }
      quad(a,a+2,a+1,a+3)
    }
  }else{
    // Revolve a profile around Y. Rings lie in XY, facing the front camera.
    const ring=shape==='ring'||shape==='wave', steps=ring?48:shape==='puff'||shape==='rod'?8:32
    let profile
    if(['sphere','bubble','cotton','puff'].includes(shape)||ring){
      const count=ring?10:shape==='puff'?5:22
      profile=Array.from({length:count+1},(_,i)=>{
        const t=ring?i*2*Math.PI/count:Math.PI*(i/count-0.5)
        const x=Math.cos(t),y=Math.sin(t)
        const tube=shape==='wave'?0.014:(width??0.16)/2
        return ring?[1-tube+tube*x,tube*y,x,y]:[x,y,x,y]
      })
    }else{
      const bore=1-(width??0.18)
      const path=shape==='pipe'?[[bore,-1],[1,-1],[1,1],[bore,1],[bore,-1]]:
        shape==='diabolo'?[[0,-0.23],[0.2,-0.27],[0.88,-1],[1,-1],[1,-0.91],
        [0.26,-0.12],[0.1,-0.07],[0.1,0.07],[0.26,0.12],[1,0.91],[1,1],[0.88,1],[0.2,0.27],[0,0.23]]:
        shape==='club'?[[0,-2],[0.2,-2],[0.2,-1.8],[0.105,-1.7],[0.15,-0.25],
        [0.41,0.7],[0.425,1.05],[0.38,1.35],[0.22,1.95],[0,2]]:[[0,-1],[1,-1],[1,1],[0,1]]
      profile=[]
      for(let j=1;j<path.length;j++){
        const [x,y]=path[j-1],[u,v]=path[j],n=unit([v-y,x-u])
        profile.push([x,y,...n],[u,v,...n])
      }
    }
    profile.forEach(([r,y,n,m],j)=>{
      for(let i=0;i<=steps;i++){
        const t=i*Math.PI*2/steps,c=Math.cos(t),s=Math.sin(t)
        if(shape==='cotton'){
          const f=1+0.09*Math.sin(6*t+y*4)*Math.cos(6*y)+0.04*Math.sin(12*y)
          vertex(r*c*f,y*f,r*s*f,[n*c,m,n*s])
        }else if(shape==='ring') vertex(r*c,r*s,y,[n*c,n*s,m])
        else vertex(r*c,y,r*s,[n*c,m,n*s])
        if(!j||!i) continue
        const d=vertices.length/3-1,a=d-steps-2
        if(shape==='ring') quad(a,a+1,d-1,d)
        else quad(a,d-1,a+1,d)
      }
    })
  }
  const data={vertices:new Float32Array(vertices),normals:new Float32Array(normals),indices:new Uint16Array(indices)}
  if(!width) cache.set(shape,data)
  return data
}

// Intrinsic X, Y, Z rotations. Quaternions use glTF component order.
export function quaternion(angles){
  const [x,y,z]=angles.map(a=>a*radians/2)
  const a=Math.sin(x),b=Math.sin(y),c=Math.sin(z),i=Math.cos(x),j=Math.cos(y),k=Math.cos(z)
  return [a*j*k+i*b*c,i*b*k-a*j*c,i*j*c+a*b*k,i*j*k-a*b*c]
}

export function rotate([x,y,z,w],v){
  const cross=([a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
  return add(v,cross(add(cross(v),v,w)),2)
}

export function multiply([x,y,z,w],[a,b,c,d]){
  return [w*a+x*d+y*c-z*b,w*b+y*d+z*a-x*c,w*c+z*d+x*b-y*a,w*d-x*a-y*b-z*c]
}
