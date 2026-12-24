import {cosmologyWeather} from '../../../pages/20260819100800_grip_algebra/court_weather.js'

const hex=channels=>channels.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
export function sky(mode,seed,elapsed){
  if(mode==='off') return null
  const time=seed%86400+elapsed*4
  const days=(seed*0.61803398875)%365+elapsed/(mode==='lunar'?1.5:24)
  const at=new Date(Date.UTC(2026,0,1)+days*86400000)
  const w=cosmologyWeather({at,elapsedSeconds:time})
  const [level,key_color,base]={
    solar:[w.sun,'ffdb93',[73,48,29]],
    lunar:[w.moon,'b6dafe',[18,44,86]],
    storm:[w.storm,'b3ffea',[14,63,59]],
    drift:[w.moonHeight,'e7c2ff',[61,30,77]]
  }[mode]
  const angle=(mode==='lunar'?days/29.53:w.sidereal)*2*Math.PI
  return {
    tempo:(0.72+level*0.56)*w.tempoBend,
    options:{background:hex(base.map((v,i)=>[10,15,28][i]+level*v)),
      light:[Math.cos(angle)*5,1+level*6,Math.sin(angle)*5],key_color,
      ambient_color:key_color,power:0.72+level,ambient:0.22+level*0.24}
  }
}
