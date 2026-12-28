import {spinLabel} from './spin.mjs'
import {puzzleScore} from './puzzle.mjs'
import {controls} from './generate/controls.mjs'
import {patchBay} from './patch/bay.mjs'
import {editor} from './editor.mjs'
import {pose, observe, sample, nearest, closestTick} from './model.mjs'
import {strip} from './view.mjs'
import {stage} from './space/stage.mjs'
import {inspector} from './space/inspector.mjs'
import {colors} from './space/properties.mjs'

const $ = id=>document.getElementById(id)
const canvas=$('world')
const seconds = t=>(t/100).toFixed(2)+' s'
const labels={'∅':'No props','α':'All free','ακ':'Mixed','κ':'All held'}
let scene, trace, frame, last, tick=10
const space=stage(render,pause)
let bay, weather
function compare(){
  if(!scene.props.length) return
  const step=Number($('step').value)
  $('phase').max=step-1
  $('phase').disabled=step===1
  const phase=Number($('phase').value)
  $('offset').value=seconds(phase)
  strip($('strip'),trace.signs,step,phase)
  const {counts,balanced}=sample(trace,step,phase)
  for(const [id,bins,total] of [['exact',trace.counts,scene.period],['samples',counts,scene.period/step]]){
    const row=$(id)
    row.replaceChildren(row.firstElementChild)
    for(const n of Object.values(bins)){
      const cell=row.insertCell()
      cell.textContent=Number((100*n/total).toFixed(2))+'%'
      cell.title=n+' / '+total
    }
  }
  $('verdict').textContent=balanced ? 'Every offset gives the full loop’s shares.' :
    'The measured shares depend on the first snapshot.'
}

function render(){
  // Evaluate moving hands and props at the same sub-tick time. Keep
  // schedule signs, stepping and the score cursor on the 100 Hz grid.
  const t=Math.floor(tick)
  const time=scene.recovery||scene.approaches&&!scene.options.contacts?tick:t
  if(scene.recovery){
    const {stages,floor}=scene.recovery
    const active=stages.findLastIndex(([at])=>at<=t)
    $('turnStatus').textContent=stages[active][1]+' · '+floor
    for(const [i,b] of [...$('turnSteps').children].entries())b.setAttribute('aria-current',i===active)
  }
  if(scene.performer&&scene.options.turn!=='still'){
    const {heading,pitch}=scene.performer(t)
    const flip=scene.options.turn!=='pirouette'
    const angle=Math.round(flip?Math.abs(pitch):heading)
    $('turnStatus').textContent=scene.options.turn+' · '+angle+'°'
    const steps=$('turnSteps').children
    const active=Math.floor(t*steps.length/scene.period)
    for(const [i,button] of [...steps].entries())button.setAttribute('aria-current',i===active)
  }
  const objects=scene.props.map(p=>pose(scene,p,time))
  const sign=trace.signs[t]
  $('sign').textContent=sign+'  ·  '+labels[sign]
  $('time').value=t
  $('stamp').value=seconds(t)+' / '+seconds(scene.period)
  $('time').setAttribute('aria-valuetext',seconds(t))
  if(!$('ensemble').hidden){
    const held=objects.filter(o=>o.held!==null).length
    $('ensembleStatus').textContent=objects.length+' props · '+(objects.length-held)+' free · '+held+' held'
  }
  if(!$('objects').hidden) objects.forEach(({held},i)=>{
    const {taut,tension,speed,entangled}=objects[i]
    const force=scene.motor?' · '+speed.toFixed(2)+' m/s':taut===undefined ? '' : ' · '+(tension>0?tension.toFixed(2)+' N':'Slack')+' · '+speed.toFixed(2)+' m/s'
    const spin=spinLabel(scene,scene.props[i],t)
    const label=scene.props[i].id+' · '+(held ?? objects[i].support ?? 'free')+force+(spin?' · '+spin:'')+(entangled?' · Cord contact':'')
    const item=$('objects').children[i]
    if(item.textContent!==label) item.textContent=label
  })
  const pair=nearest(scene,t,objects)
  if(pair) $('distance').textContent=pair.pair+' · '+pair.distance.toFixed(3)+' m'
  space.draw(time,objects,weather)
  if(document.body.classList.contains('patching'))bay?.update(t)
  else scores?.update(t)
}

function pause(){
  cancelAnimationFrame(frame)
  frame=null
  $('quickPlay').textContent=$('play').textContent='Play'
}

function run(now){
  const dt=Math.max(0,now-last)
  weather=advance(dt/1000)
  tick+=dt*Number($('rate').value)/10*(weather?.tempo??1)
  if(!$('repeat').checked && tick>=scene.period){
    seek(scene.period-1)
    return
  }
  tick%=scene.period
  last=now
  render()
  frame=requestAnimationFrame(run)
}

function details(open){
  $('objects').hidden=!open
  $('toggleObjects').setAttribute('aria-expanded',String(open))
  $('toggleObjects').textContent=open?'Hide props':'Show props'
}
$('toggleObjects').onclick=()=>{
  details($('objects').hidden)
  render()
}

function turnSteps(){
  const root=$('turnSteps')
  root.replaceChildren()
  root.setAttribute('aria-label',scene.recovery?'Jump to recovery stage':'Jump to turn')
  root.hidden=!scene.performer||scene.options.turn==='still'&&!scene.recovery
  if(scene.recovery){
    for(const [at,label,jump=at] of scene.recovery.stages){
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>seek(jump)
      root.append(button)
    }
    return
  }
  if(root.hidden)return
  const {steps=1,turn,begin=0,span}=scene.options
  const yaw=turn==='pirouette'
  const interval=scene.period/steps
  for(let i=0;i<steps;i++){
    const button=document.createElement('button')
    const start=begin*100
    const length=span===undefined?interval-start:span*100
    const t=i*interval+(yaw&&steps>1?0:start+length/2)
    button.textContent=yaw&&steps>1?i*360/steps+'°':yaw?'Half turn':'Inverted '+(i+1)
    button.onclick=()=>seek(Math.min(scene.period-1,Math.round(t)))
    root.append(button)
  }
}

function show(next,reset,start=10){
  scene=next
  const finite=scene.finite
  turnSteps()
  $('turnStatus').textContent=finite?'Replay resets the initial state':''
  if(reset){
    tick=finite||scene.motor?0:start
    $('phase').value=0
  }
  $('impact').hidden=!scene.options.contacts
  $('impact').disabled=!scene.impacts.length
  $('impact').title=scene.impacts.length?'Jump to the next collision in the score':''
  $('impact').textContent=scene.impacts.length?'Next impact · '+scene.impacts.length:'No impacts'
  $('separation').hidden=scene.props.length<2
  document.querySelector('.analysis').hidden=!scene.props.length
  const compact=scene.props.length>8
  if(reset||compact===$('ensemble').hidden) details(!compact)
  $('ensemble').hidden=!compact
  if(!compact) $('objects').hidden=!scene.props.length
  trace=observe(scene)
  const mean=trace.heldTicks.reduce((sum,n,i)=>sum+i*n,0)/scene.period
  const heading=document.createElement('strong')
  heading.textContent='Mean held '+Number(mean.toFixed(3))
  $('distribution').replaceChildren(heading,...trace.heldTicks.flatMap((n,i)=>{
    if(compact&&!n) return []
    const part=document.createElement('span')
    part.textContent=i+' held · '+Number((100*n/scene.period).toFixed(2))+'%'
    return part
  }))
  space.load(scene,reset)
  $('objects').replaceChildren(...scene.props.map((_,i)=>{
    const item=document.createElement('span')
    item.style.setProperty('--dot','#'+(scene.props[i].options.color??colors[i]))
    return item
  }))
  $('gravity').textContent=scene.gravity+' m/s²'
  tick%=scene.period
  $('time').max=scene.period-1
  const previous=Number($('step').value)
  $('step').replaceChildren()
  for(let i=1;i<=scene.period;i++){
    if(scene.period%i===0) $('step').add(new Option(seconds(i),i))
  }
  $('step').value=previous && !(scene.period%previous) ? previous : scene.period%40 ? 1 : 40
  compare()
  render()
}

$('step').onchange=compare
$('phase').oninput=compare
$('play').onclick=()=>{
  if(frame!=null) return pause()
  if(!$('repeat').checked && tick>=scene.period-1) tick=0
  last=performance.now()
  $('quickPlay').textContent=$('play').textContent='Pause'
  frame=requestAnimationFrame(run)
}
function seek(t){
  pause()
  tick=!$('repeat').checked ? Math.max(0,Math.min(scene.period-1,t)) : (t+scene.period)%scene.period
  render()
}
$('time').oninput=e=>seek(Number(e.target.value))
$('impact').onclick=()=>{
  const impact=scene.impacts.find(f=>Math.round(f.tick)>tick)??scene.impacts[0]
  if(impact) seek(Math.min(scene.period-1,Math.round(impact.tick)))
}
$('closest').onclick=()=>seek(closestTick(scene))
$('back').onclick=()=>seek(Math.floor(tick)-1)
$('next').onclick=()=>seek(Math.floor(tick)+1)
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()})
let scores
scores=editor(show,pause,seek)
const advance=controls(scores,()=>scene.props.map(p=>p.kind),next=>{weather=next;render()})
bay=patchBay(scores,show,pause,seek)
$('newScene').onclick=()=>{
  scores.add(`Gravilator.scene(duration: 4, gravity: 9.81) do
  hand :R, at: [0.5, 1, 0]
  mesh :Cube, shape: :box, position: [0, 1, 0], radius: 0.2
end`,'New 3D scene. Select the cube to animate it or add a prop to the hand.','Scenes')
  seek(0)
}
space.bind(inspector(space,render,pause,()=>scene,()=>Math.floor(tick),seek))
new ResizeObserver(render).observe(canvas)
new ResizeObserver(compare).observe($('strip'))

function openPuzzle(){
  try{
    const source=puzzleScore(location.hash)
    if(source){
      const [type,data]=location.hash.slice(1).split('=')
      const title=type==='passing'?'Passing · '+data.split('.')[0].length+' jugglers · 3 balls each':
        'Siteswap '+data+(type==='throws'?' · thrown twos':'')
      scores.add(source,title,'Imports')
      seek(0)
    }
  }catch(error){$('status').textContent=error.message}
}
window.addEventListener('hashchange',openPuzzle)
openPuzzle()
