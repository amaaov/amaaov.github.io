import {types,make,validate,link,clamp} from './graph.mjs'

export const available=Object.keys(types).filter(t=>t!=='Clock'&&t!=='Juggler')
export const fixed=id=>id==='clock'||id==='jug'
function freeId(nodes){
  let n=1
  while(nodes['n'+n])n++
  return 'n'+n
}

function object(text,x,y){
  const [word,...args]=text.trim().split(/\s+/)
  const type=available.find(t=>t.toLowerCase()===word.toLowerCase())
  if(!type)throw Error('Choose '+available.join(', ')+'.')
  const fields=Object.entries(types[type].fields)
  if(args.length>fields.length)throw Error('Too many arguments for '+type+'.')
  const node=make(type,x,y)
  args.forEach((value,i)=>{
    const [key,f]=fields[i]
    node.params[key]=f.options?f.options.find(o=>o.toLowerCase()===value.toLowerCase()):
      f.pattern?value.toLowerCase():Number(value)
  })
  return node
}

// A command with a selected socket either creates a wired object or
// leaves the patch untouched. The patch validator owns port compatibility.
export function insert(p,text,x,y,port){
  const node=object(text,x,y),id=freeId(p.nodes)
  const next={...p,nodes:{...p.nodes,[id]:node}}
  const spec=types[node.type]
  if(port){
    const [owner,key]=port.split('.')
    const output=types[p.nodes[owner].type].out?.includes(key)
    const target=output?spec.in?.find(k=>(k==='clock')===(owner==='clock')):spec.out?.[0]
    if(!target)throw Error('No matching socket. Press Escape to cancel the connection.')
    if(output)link(next,port,id+'.'+target)
    else link(next,id+'.'+target,port)
  }
  if(spec.in?.includes('clock')&&!next.links.some(c=>c.to===id+'.clock'))
    link(next,'clock.beat',id+'.clock')
  validate(next)
  Object.assign(p,next)
  return id
}

export function duplicate(p,ids){
  const next={...p,nodes:{...p.nodes},links:[...p.links]},copies=new Map()
  for(const id of ids){
    if(fixed(id))throw Error('Keep a single Clock and Juggler. Select other nodes to duplicate.')
    const clone=structuredClone(p.nodes[id])
    clone.x=clamp(clone.x+32,0,4000)
    clone.y=clamp(clone.y+48,0,4000)
    const key=freeId(next.nodes)
    copies.set(id,key)
    next.nodes[key]=clone
  }
  for(const {from,to,gain} of p.links){
    const [a,out]=from.split('.'),[b,input]=to.split('.')
    if(copies.has(a)&&copies.has(b))
      next.links.push({from:copies.get(a)+'.'+out,to:copies.get(b)+'.'+input,gain})
  }
  validate(next)
  Object.assign(p,next)
  return [...copies.values()]
}

export function remove(p,ids){
  if(ids.some(fixed))throw Error('Keep the clock and juggler.')
  for(const id of ids)delete p.nodes[id]
  p.links=p.links.filter(c=>![c.from,c.to].some(k=>ids.includes(k.split('.')[0])))
}
