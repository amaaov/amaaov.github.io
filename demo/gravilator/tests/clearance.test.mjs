import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../compiler.mjs'
import {cascades} from '../cascades.mjs'
import {bodyTurns} from '../turn-examples.mjs'
import {pose,handAt} from '../model.mjs'
import {add} from '../space/camera.mjs'

// Cover the cord or club by overlapping balls. Each ball contains a
// whole cylindrical slice, including its outer corners. Check separation
// only at the sampled instant. Further checks cover wallplane depth.
function cover(s,p,t){
  const {position,handle}=pose(s,p,t)
  if(['ring','ball'].includes(p.kind))return [[...position,p.options.radius]]
  const axis=add(position,handle,-1)
  const poi=p.kind==='poi',r=p.options.radius
  const length=poi?p.length:4*r
  const halfWidth=poi?0.005:0.425*r
  const pieces=16
  const radius=Math.hypot(halfWidth,length/(2*pieces))
  const balls=Array.from({length:pieces},(_,i)=>{
    const u=(i+0.5)/pieces
    return [...add(position,axis,poi?-u:(u-0.5)*length/p.lever),radius]
  })
  if(poi) balls.push([...position,r],[...handle,0.025])
  return balls
}

test('wheelplane props have disjoint covers on the five millisecond grid',()=>{
  for(const {name,code} of cascades){
    const s=compile(code)
    if(s.props.every(p=>p.options.plane==='front'))continue
    for(let t=0;t<s.period;t+=0.5){
      const shapes=s.props.map(p=>cover(s,p,t))
      for(let i=0;i<shapes.length;i++)for(let j=0;j<i;j++)
        for(const [x,y,z,r] of shapes[i])for(const [a,b,c,q] of shapes[j])
          if((x-a)**2+(y-b)**2+(z-c)**2<=(r+q)**2)
            assert.fail(name+' at '+t/100+' s, props '+i+' and '+j)
    }
  }
})

test('body presets keep grips within reach and prop covers apart on the five millisecond grid',()=>{
  for(const {name,code} of bodyTurns){
    const s=compile(code)
    for(let t=0;t<s.period;t+=0.5){
      const {place}=s.performer(t)
      for(const [id,x] of [['L',-0.189],['R',0.189]]){
        const arm=add(handAt(s,id,t),place([x,1.465,0]),-1)
        if(Math.hypot(...arm)>0.7)assert.fail(name+' reach at '+t)
      }
      const shapes=s.props.map(p=>cover(s,p,t))
      shapes.push([[...place([0,1.68,0]),0.137]])
      for(let i=0;i<shapes.length;i++)for(let j=0;j<i;j++)
        for(const [x,y,z,r] of shapes[i])for(const [a,b,c,q] of shapes[j])
          if((x-a)**2+(y-b)**2+(z-c)**2<=(r+q)**2)
            assert.fail(name+' at '+t/100+' s, covers '+i+' and '+j)
    }
  }
})
