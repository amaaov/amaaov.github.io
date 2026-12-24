import {motifs} from './motifs.mjs'
import {formations} from './formations.mjs'

const gcd=(a,b)=>b?gcd(b,a%b):a
const round=n=>Number(n.toFixed(3))
const costumes=[
  ['sphere','ring','club'],['ring','ring','sphere'],['club','sphere'],
  ['sphere'],['cylinder','ring'],['club','club','ring','sphere']
]

// Repeat the whole release phrase until each prop completes its own route.
// Per-prop phases keep companions travelling on separate parts of a circuit.
function study(row,index){
  const [word,...title]=row.split(' '), name=title.join(' ')
  const [group,points,pitch,focus,plans]=formations[index%formations.length]
  const part=(Math.floor(index/formations.length)+index%formations.length)%9
  const routes=plans.split(' ')[part].split('/')
  const slots=word.match(/\[[A-F]+\]|[A-F.]/g)
  const ids=[...new Set(word.match(/[A-F]/g))].sort()
  let repeats=1,longest=1
  const tracks=ids.map((id,i)=>{
    const stops=routes[i%routes.length]
    const shift=Math.floor(i/routes.length)
    const path=[...stops].map((_,k)=>{
      const station=Number(stops[(k+shift)%stops.length])
      return String((station+shift*(1+part%3))%points.length)
    })
    const starts=slots.flatMap((packet,j)=>packet.includes(id)?[j]:[])
    const factor=path.length/gcd(path.length,starts.length)
    repeats*=factor/gcd(repeats,factor)
    const gaps=starts.map((t,j)=>(starts[j+1]??starts[0]+slots.length)-t)
    longest=Math.max(longest,...gaps)
    return {id,path,starts,gaps}
  })
  const beat=Math.min(108,Math.round(150/longest))
  const period=slots.length*repeats*beat
  const code=[`Gravilator.scene(duration: ${period/100}, pitch: ${pitch}, yaw: ${pitch>40?8:22}) do`]
  const used=new Set(tracks.flatMap(t=>t.path))
  for(const k of used) code.push(`  hand :H${k}, at: [${points[k].map(round)}]`)
  // Combine the solo-with-poi rhythms and selected passing studies with
  // a continuously moving grip outside the passing area.
  const tether=index>=204||part===5&&name!=='Six-way unwind'
  if(tether){
    code.push('  hand :Pivot, at: [0,2.1,1.7]')
    code.push('  poi :P, hand: :Pivot, length: 0.65, angle: 62, '+[
      'omega: 9, azimuth: 35','sideways: 2.4','omega: 3, sideways: 1.65','drag: 0.12, omega: -10'
    ][index%4])
  }
  const shapes=costumes[(index+part)%costumes.length]
  const events=[]
  tracks.forEach(({id,path,starts,gaps},i)=>{
    const shape=shapes[i%shapes.length]
    const radius={sphere:0.095,club:0.13,cylinder:0.085,ring:0.165}[shape]
    const shift=[(i%3-1)*0.13,0,i<3?-0.085:0.085]
    const turn=(i%2?-1:1)*360*(1+i%3)
    const spin=[turn,turn/2,0].map(x=>round(x*100*repeats/period))
    code.push(`  ball :${id}, hand: :H${path[0]}, offset: [${shift}], shape: :${shape}, radius: ${radius}, spin: [${spin}]`)
    for(let n=0;n<repeats*starts.length;n++){
      const j=n%starts.length
      const at=(starts[j]+Math.floor(n/starts.length)*slots.length)*beat
      const gap=gaps[j]*beat
      const flight=gap-Math.max(2,Math.round(gap*[0.11,0.18,0.08,0.2][(n+i)%4]))
      events.push({at,line:`  toss :${id}, from: :H${path[n%path.length]}, to: :H${path[(n+1)%path.length]}, at: ${at/100}, flight: ${flight/100}`})
    }
  })
  code.push(...events.sort((a,b)=>a.at-b.at).map(e=>e.line),'end')
  const note=`${group} · ${used.size} stations · ${word} · A follows ${[...tracks[0].path,tracks[0].path[0]].join("→")} · ${focus}`+(tether?' Follow the independent poi.':'')
  return {name,group,note,code:code.join('\n'),mixed:tether}
}
// Interleave the rhythm groups when browsing. A stride of two rows plus
// one column visits every entry once in the 9 by 24 catalogue.
const scores=motifs.map(study)
export const studies=scores.map((_,i)=>scores[i*(2*formations.length+1)%scores.length])
