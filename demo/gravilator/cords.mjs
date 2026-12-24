import {pivot} from './pendulum.mjs'
import {add,unit} from './space/camera.mjs'

const n=24,steps=8,dt=0.01/steps
const norm=v=>Math.sqrt(v[0]**2+v[1]**2+v[2]**2)
const clamp=x=>Math.max(0,Math.min(1,x))
function chain(scene,p){
  const at=t=>pivot(scene,p.hand,t)
  const point=(i,t)=>add(at(t/100),add(p.frames[t].position,at(t/100),-1),i/n)
  const points=Array.from({length:n+1},(_,i)=>point(i,0))
  const prev=points.map((v,i)=>add(v,add(v,point(i,1),-1),1/steps))
  return {p,at,points,prev,step:p.length/n,r:(p.options.thickness??0.01)/2,
    inv:points.map((_,i)=>!i?0:i===n?1/p.mass:100),frames:[]}
}

function predict(c,t,g){
  const {p,points,prev}=c
  // Approximate rubbing losses while the segments are in contact.
  const damping=Math.exp(-dt*(p.drag+(p.options.viscosity??0)+(c.touch?0.9:0)))
  const bend=0.03*(1-(p.options.flexibility??0.8))
  for(let i=n;i>=1;i--){
    const v=points[i],old=prev[i]
    for(let k=0;k<3;k++){
      const curve=i===n?0:points[i-1][k]+prev[i+1][k]-2*v[k]
      const x=v[k]+damping*(v[k]-old[k])+bend*curve
      old[k]=v[k]
      v[k]=x
    }
    v[1]-=g*dt*dt
  }
  points[0]=c.at(t)
  c.touch=false
}

// Project all adjacent lengths together. The inverse masses convert the
// constraint impulses to corrections for the interior nodes and the head.
function lengths({points:q,inv,step}){
  // A finite bend radius prevents a contact load from folding a link
  // back onto its neighbour. Project lengths again after straightening.
  const span=2*step*Math.cos(Math.PI/9)
  for(let i=1;i<n;i++){
    const v=add(q[i+1],q[i-1],-1),d=norm(v)
    if(d>=span||!d) continue
    const f=(span-d)/(d*(inv[i-1]+inv[i+1]))
    q[i-1]=add(q[i-1],v,-f*inv[i-1])
    q[i+1]=add(q[i+1],v,f*inv[i+1])
  }
  const diag=[],off=[],pull=[],dir=[]
  for(let i=0;i<n;i++){
    const v=add(q[i+1],q[i],-1),d=norm(v)||1e-10
    dir[i]=v.map(x=>x/d)
    off[i]=i?-inv[i]*(dir[i][0]*dir[i-1][0]+dir[i][1]*dir[i-1][1]+dir[i][2]*dir[i-1][2]):0
    const f=i?off[i]/diag[i-1]:0
    diag[i]=inv[i]+inv[i+1]-off[i]*f
    pull[i]=step-d-(i?f*pull[i-1]:0)
  }
  for(let i=n-1;i>=0;i--){
    pull[i]=(pull[i]-(i+1<n?off[i+1]*pull[i+1]:0))/diag[i]
    for(let k=0;k<3;k++){
      q[i][k]-=dir[i][k]*pull[i]*inv[i]
      q[i+1][k]+=dir[i][k]*pull[i]*inv[i+1]
    }
  }
  return Math.max(0,-pull[n-1]/(dt*dt))
}

// Closest points on two finite segments, with corrections distributed to
// both ends by their interpolation weights. The pivots have zero mobility.
function separate(a,b){
  const gap=a.r+b.r,reach=(a.step+b.step+gap)*1.1
  if(norm(add(a.points[0],b.points[0],-1))>a.p.length+b.p.length+gap) return
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){
    const x=a.points[i],y=b.points[j]
    if(Math.abs(x[0]-y[0])>reach||Math.abs(x[1]-y[1])>reach||Math.abs(x[2]-y[2])>reach) continue
    const u=add(a.points[i+1],x,-1),v=add(b.points[j+1],y,-1),w=add(x,y,-1)
    const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
    const uu=dot(u,u),uv=dot(u,v),vv=dot(v,v),uw=dot(u,w),vw=dot(v,w)
    if(!uu||!vv) continue
    const det=uu*vv-uv*uv
    let s=det>1e-18?clamp((uv*vw-vv*uw)/det):0
    const t=clamp((s*uv+vw)/vv)
    s=clamp((t*uv-uw)/uu)
    const delta=add(add(w,u,s),v,-t),d=norm(delta)
    if(d>=gap) continue
    const parts=[[a,i,1-s],[a,i+1,s],[b,j,t-1],[b,j+1,-t]]
    const weight=parts.reduce((sum,[c,k,f])=>sum+f*f*c.inv[k],0)
    if(weight<1e-8) continue
    const normal=d?unit(delta):[0,0,1]
    for(const [c,k,f] of parts) c.points[k]=add(c.points[k],normal,(gap-d)*f*c.inv[k]/weight)
    a.touch=b.touch=true
  }
}

export function couple(scene){
  const props=scene.props.filter(p=>p.tether&&p.options.collide!==0&&p.options.visible!==0)
  if(props.length<2) return
  const cords=props.map(p=>chain(scene,p))
  for(let j=0;j<=scene.period*steps;j++){
    if(j){
      for(const c of cords) predict(c,j*dt,scene.gravity)
      for(let pass=0;pass<6;pass++){
        for(const c of cords){
          const force=lengths(c)
          if(!pass) c.force=force
        }
        for(let i=0;i<cords.length;i++) for(let k=0;k<i;k++) separate(cords[i],cords[k])
      }
      for(const c of cords) for(let i=1;i<=n;i++){
        const a=c.points[i-1],v=unit(add(c.points[i],a,-1))
        c.points[i]=add(a,v,c.step)
      }
    }
    if(j%steps) continue
    for(const c of cords){
      const chain=c.points.map(x=>x.slice()),position=chain[n],tension=c.force??c.p.frames[0].tension
      const speed=norm(add(position,c.prev[n],-1))/dt
      const taut=tension>0&&norm(add(position,chain[0],-1))>=c.p.length-1e-9
      c.frames.push({position,speed,tension,taut,held:c.p.hand,chain,entangled:!!c.touch})
    }
  }
  for(const c of cords) c.p.frames=c.frames
}
