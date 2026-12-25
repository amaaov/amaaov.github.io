import {ranges,toggles} from '../space/properties.mjs'

// A score has one declaration per line. Only numeric keyword arguments
// and vector components are editable. Names, colours and comments stay literal.
const literal=/-?\d+(?:\.\d+)?/g
const field=/\b([a-z_]+):\s*(\[[^\]]+\]|-?\d+(?:\.\d+)?)/g
const limits={duration:[0.01,60],gravity:[0.01,30],at:[0,60],flight:[0.01,60],
  cycle:[0.4,60],angle:[-180,180],azimuth:[-360,360],omega:[-30,30],sideways:[-8,8]}
export function numbers(source){
  const tokens=[]
  let offset=0
  for(const [i,line] of source.split('\n').entries()){
    for(const match of line.split('#')[0].matchAll(field)){
      const [,key,raw]=match,vector=raw.startsWith('[')
      const base=offset+match.index+match[0].length-raw.length
      let axis=0
      for(const token of raw.matchAll(literal)){
        const start=base+token.index,value=Number(token[0])
        const [low,high]=ranges[key]??(vector?[-10,10]:limits[key]??[0,10])
        const integer=toggles.includes(key)||key==='count'||key==='extra'
        const step=['turns','after'].includes(key)?0.5:integer||['rotation','spin','yaw','pitch','angle','azimuth'].includes(key)?1:
          ['thickness','radius','diameter','near'].includes(key)?0.001:0.01
        const reach=Math.max(2*Math.abs(value),step*100)
        const min=Math.min(value,Math.max(low,-reach))
        const max=Math.max(value,Math.min(high,reach))
        tokens.push({key,axis:vector?'xyz'[axis++]:'',line:i+1,start,end:start+token[0].length,
          value,min,max,step})
      }
    }
    offset+=line.length+1
  }
  return tokens
}
