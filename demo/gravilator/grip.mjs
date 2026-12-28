import {add} from './space/camera.mjs'

// A harmonic mean preserves continuous velocity through a waypoint
// without overshooting a reversal or a stationary segment on any axis.
export function gripCurve(path,period){
  path.sort((a,b)=>a.at-b.at)
  for(const [i,key] of path.entries()){
    const prev=path.at(i-1),next=path[(i+1)%path.length]
    key.velocity=key.position.map((x,j)=>{
      const a=(x-prev.position[j])/((key.at||period)-prev.at)
      const b=(next.position[j]-x)/((next.at||period)-key.at)
      return a*b>0?2*a*b/(a+b):0
    })
  }
  // Match acceleration on the two sides of each key. The quintic
  // correction vanishes in position and velocity at both endpoints.
  for(const [i,key] of path.entries()){
    const prev=path.at(i-1),next=path[(i+1)%path.length]
    const before=(key.at||period)-prev.at,after=(next.at||period)-key.at
    key.incoming=[]
    key.outgoing=[]
    key.position.forEach((x,j)=>{
      const v=key.velocity[j]
      const incoming=(2*prev.velocity[j]+4*v-6*(x-prev.position[j])/before)/before
      const outgoing=(6*(next.position[j]-x)/after-4*v-2*next.velocity[j])/after
      // For a quintic, the second interior control lies at
      // x + 2hv/5 + h²a/20. Keep it inside both adjacent key ranges.
      const limits=(delta,h)=>[(20*Math.min(0,delta)-8*h*v)/h**2,
        (20*Math.max(0,delta)-8*h*v)/h**2]
      const [lo,hi]=limits(prev.position[j]-x,-before)
      const [min,max]=limits(next.position[j]-x,after)
      const target=Math.max(lo,min,Math.min(hi,max,(outgoing+incoming)/2))
      key.incoming.push((target-incoming)/2)
      key.outgoing.push((target-outgoing)/2)
    })
  }
}

export function matchKeys(scene,pivot,events){
  const {gravity,period}=scene
  // A keyed wrist has to meet the free ball with the same velocity.
  // Keep the artist's intermediate keys fixed, including across tick zero.
  const width=scene.options.raised?16:21
  for(const p of scene.props)if(p.kind==='ball'&&!p.parent)for(const f of p.flights){
    const land=(f.at+f.duration)%period
    const point=(id,t)=>pivot(scene,id,t/100)
    for(const [id,t,sign] of [[f.from,f.at,1],[f.to,land,-1]]){
      const path=scene.grips.get(id)
      if(!path)continue
      if(!events.has(path))events.set(path,path.map(({at})=>({
        id,t:at,dv:[0,0,0],width,depth:[0,0,0]
      })))
      const knots=events.get(path)
      let k=knots.find(k=>k.t===t)
      if(!k)knots.push(k={id,t,width,depth:[0,0,0]})
      const v=add(point(f.to,land),point(f.from,f.at),-1).map(x=>x/f.duration)
      v[1]+=sign*gravity*f.duration/20000
      k.catching=sign<0
      k.dv=add(v,add(point(id,t+0.001),point(id,t-0.001),-1),-500)
    }
  }
}
