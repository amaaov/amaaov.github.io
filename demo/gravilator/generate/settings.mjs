import {recoveries} from '../recovery-examples.mjs'
import {gestures} from '../hand-examples.mjs'
import {types,sizes,counts,orders,exactMix} from './score.mjs'
import {bodyTurns} from '../turn-examples.mjs'
import {poiRoutes,poiChoices,turns} from '../cascades.mjs'
import {throwable} from './pattern.mjs'

const $=id=>document.getElementById(id)
const number=n=>n.toLocaleString('en-US')
function choices(){
  const mode=$('propMode').value
  if(mode==='choose')return {pool:types.filter(k=>$('type-'+k).checked)}
  if(mode==='exact'){
    const mix=types.flatMap(k=>{
      const field=$('amount-'+k)
      if(!field.validity.valid)throw Error('Use whole counts from 0 to 20.')
      return Array(Number(field.value)).fill(k)
    })
    return {mix}
  }
  return {}
}

function petalSizes(id){
  const text=$(id).value.trim()
  if(text)return text.split(/[,\s]+/).map(x=>Number(x)/100)
}

export function settings(shuffle){
  const pattern=$('drawPattern').value
  const seed=$('seed').value
  if(pattern==='petals')return {pattern,seed,drive:$('flowerDrive').value,kind:$('flowerKind').value,spin:$('flowerSpin').value,
    petals:Number($('petals').value)||undefined,plane:$('flowerPlane').value,
    radii:petalSizes('flowerSizes'),wave:$('flowerWave').valueAsNumber/100,
    left:$('leftKind').value==='off'?undefined:{kind:$('leftKind').value,spin:$('leftSpin').value,
      petals:Number($('leftPetals').value)||undefined,radii:petalSizes('leftSizes')}}
  const approach=$('approach').value
  if(pattern==='recovery')return {pattern,seed,route:$('restartRoute').value,floor:$('landingSurface').value}
  if(pattern==='hands')return {pattern,seed,approach,route:$('handRoute').value}
  if(pattern==='cascade')return {pattern,seed,route:$('cascadeRoute').value,timing:$('catchTime').value}
  if(pattern==='poi'||pattern==='turn')return {pattern,seed:$('seed').value,
    approach,route:$(pattern==='turn'?'turnRoute':'poiRoute').value,
    spins:[...$('spinChoices').querySelectorAll('select')].map(el=>el.value)}
  return {
    pattern,temperature:Number($('temperature').value),hold:$('drawHold').value,
    beats:Number($('drawBeats').value),manipulate:pattern!=='free'&&$('manipulate').checked,
    size:Number($('size').value),mode:shuffle?'free':$('numerology').value,seed:$('seed').value,
    ...(shuffle?{mix:shuffle}:choices())
  }
}

function statistics(){
  const {size,mode,pool,mix,pattern,hold,temperature,beats}=settings()
  const requireThrow=pattern!=='free'||hold==='avoid'
  let combinations,sequences
  if(mix){
    const {draw}=exactMix(mix,mode)
    combinations=1n
    sequences=orders(draw)
    if(requireThrow&&!mix.some(throwable))sequences=0n
  }else{
    const totals=counts(size,mode,pool,requireThrow)
    combinations=totals.combinations
    sequences=totals.sequences
  }
  if(!sequences)throw Error('Choose at least one throwable prop. Poi and diabolos stay held.')
  const n=mix?.length??size
  const label=n===1?'1 prop':n?n+' props':'Auto'
  $('totals').querySelector('summary').textContent=$('numerology').selectedOptions[0].text+' · '+label+' · '+
    number(combinations)+(combinations===1n?' combination':' combinations')+' · '+number(sequences)+(sequences===1n?' sequence':' sequences')
  if(pool||mix||pattern!=='free'||hold!=='auto'||temperature!==100||beats)return
  $('recipes').hidden=false
  const digits=String(counts(size).recipes)
  const estimate=(Number(digits.slice(0,6))/100000).toFixed(4)
  $('magnitude').textContent='Free mode · '+(size?label:'1–20 props')+' · ≈ '+estimate+' × 10'
  $('exponent').textContent=digits.length-1
  $('recipeCount').textContent=digits
}

function spinInputs(){
  const body=$('drawPattern').value==='turn'
  const {height,labels}=poiChoices(body?'3':$('poiRoute').value)
  $('spinChoices').replaceChildren(...labels.map(key=>{
    const row=document.createElement('label'),select=document.createElement('select')
    select.id='spin'+key
    select.add(new Option(height?'Either':'Either half','half'))
    if(!height)select.add(new Option('Any spin','any'))
    for(const t of height?turns.slice(0,2):turns)
      select.add(new Option(height?(t>0?'Up':'Down'):(t>0?'+':'')+t,String(t)))
    row.append((body?'Prop ':height?'Throw ':'Poi ')+key,select)
    return row
  }))
}

export const collections={petals:'Spins',cascade:'Cascades',turn:'Body turns',hands:'Hands',recovery:'Recovery'}
const prompts={
  petals:'Try 4 petals against 3. Enter one hand radius or a list in petal order. Leave blank for a random radius. Depth moves the orbit out of its plane.',
  recovery:'Drop three balls. Choose how to restart and what catches the fall. Any uses the seed to choose.',
  hands:'Vary the tempo and leading hand. Grip keys set the path between catches and throws.',
  cascade:'Early adds time in hand. Late catches lower with less time to drive. The drive limit screens the prescribed swing.'
}

function spinSettings(active,pattern){
  const custom=Object.hasOwn(prompts,pattern)
  const special=custom||active
  for(const label of document.querySelectorAll('[data-draw]'))label.hidden=label.dataset.draw!==pattern||label.hasAttribute('data-left')&&$('leftKind').value==='off'
  $('totals').hidden=custom
  $('generate').textContent=({petals:'Draw petals',hands:'Draw hands',recovery:'Draw recovery',cascade:'Draw poi',turn:'Draw turn'})[pattern]??'Generate'
  const body=$('drawPattern').value==='turn'
  $('turnChoice').hidden=!body
  $('approachChoice').hidden=!body&&(pattern!=='hands'||$('handRoute').value==='Three-beat poi weave')
  $('routeChoice').hidden=!active||body
  $('drawPattern').closest('.drawInputs').classList.toggle('poi',special)
  for(const id of ['drawBeats','drawHold','size','propMode','temperature','numerology'])
    $(id).parentElement.hidden=special
  for(const id of ['drawHint','shuffle','typeCounts'])$(id).hidden=special
  for(const id of ['spinChoices','spinCounts'])$(id).hidden=!active
  if(!special)return
  $('propChoices').hidden=$('carryOption').hidden=$('recipes').hidden=true
  if(custom){$('patternHint').textContent=prompts[pattern];return}
  const {route,spins}=settings()
  const {side,height,variations}=poiChoices(body?'3':route,spins)
  const anyTurn=body&&route==='any'
  $('totals').querySelector('summary').textContent=number(variations)+' spin assignment'+(variations===1?'':'s')+
    (variations===1?' · fixed':' · seeds 1–'+number(variations))
  if(anyTurn)$('totals').querySelector('summary').textContent=bodyTurns.length+' sequences × '+number(variations)+' spin assignments'
  $('patternHint').textContent=body?'Each prop keeps its signed flight turns in the room. Any spin offers ±0.5, ±1, ±1.5 or ±2. Check clearance after changing spins.':height?'Wallplane half turns. Up and Down follow the head relative to the handle.':
    (side?'Side plane. Positive turns go forward.':'Wallplane. Positive turns go anticlockwise in front view.')+
    ' Each poi keeps its turns per flight. Any spin includes both signs of 0.5, 1, 1.5 and 2.'
}

function update(){
  const pattern=$('drawPattern').value,mode=$('propMode').value
  $('drawError').textContent=''
  const spins=pattern==='poi'||pattern==='turn'
  spinSettings(spins,pattern)
  if(spins||Object.hasOwn(prompts,pattern))return
  $('size').hidden=mode==='exact'
  $('mixTotal').hidden=mode!=='exact'
  $('sizeLabel').htmlFor=mode==='exact'?'mixTotal':'size'
  const total=types.reduce((sum,k)=>sum+Number($('amount-'+k).value),0)
  $('mixTotal').value=total+' / 20'
  $('propChoices').hidden=mode==='all'
  for(const kind of types){
    $('amount-'+kind).parentElement.hidden=mode!=='exact'
    $('type-'+kind).parentElement.hidden=mode!=='choose'
  }
  $('carryOption').hidden=pattern==='free'
  $('heat').value=$('temperature').value
  const hint=pattern==='free'?'Independent paths.':pattern==='loop'?
    'One repeating siteswap.':'Two siteswaps share the beat count. Choose at least 3 beats.'
  $('patternHint').textContent=hint+' Higher temperatures vary motion and spin more.'+
    (pattern==='free'?'':' Poi and diabolos move alongside the throws.')+
    (pattern!=='free'&&$('manipulate').checked?' Carry between throws or spin on an immediate rethrow.':'')+
    ($('drawHold').value==='include'?' Collect every prop before the loop repeats.':'')
  $('recipes').hidden=true
  try{statistics()}catch(error){$('totals').querySelector('summary').textContent=error.message}
}

export function setup(){
  for(let n=2;n<=8;n++)$('petals').add(new Option(n,n))
  for(const [a,b] of [['flowerKind','leftKind'],['flowerSpin','leftSpin'],['petals','leftPetals']])
    for(const option of $(a).options)$(b).add(option.cloneNode(true))
  $('leftKind').oninput=update
  for(const id of ['flowerSizes','leftSizes','flowerWave','petals','leftPetals'])
    $(id).oninput=()=>$('drawError').textContent=''
  for(const [id,name] of recoveries)$('restartRoute').add(new Option(name,id))
  for(const name of gestures.keys())$('handRoute').add(new Option(name,name))
  const patterns=Object.keys(collections)
  for(const button of document.querySelectorAll('[data-family]'))button.addEventListener('click',()=>{
    const pattern=patterns.find(k=>collections[k]===button.dataset.family)
    if(!pattern&&!patterns.includes($('drawPattern').value))return
    $('drawPattern').value=pattern??'free'
    $('drawPattern').dispatchEvent(new Event('input'))
  })
  for(const [route,title] of poiRoutes)$('poiRoute').add(new Option(title,route))
  $('turnRoute').add(new Option('Any sequence','any'))
  for(const {name} of bodyTurns)$('turnRoute').add(new Option(name.replace('backward to forward','4 stages'),name))
  $('drawPattern').addEventListener('input',spinInputs)
  $('turnRoute').oninput=$('handRoute').oninput=update
  $('example').addEventListener('change',()=>{
    const name=$('example').value
    if(gestures.has(name))$('handRoute').value=name
    if(bodyTurns.some(t=>t.name===name))$('turnRoute').value=name
    if(name.startsWith('Poi 4 · wallplane 53 ·'))$('cascadeRoute').value='53h'
    else if(name.startsWith('Poi 3 ·'))$('cascadeRoute').value='3'
    update()
  })
  spinInputs()
  $('poiRoute').oninput=()=>{spinInputs();update()}
  $('spinChoices').oninput=update
  for(const n of sizes)$('size').add(new Option(n,n))
  for(let n=1;n<=16;n++)$('drawBeats').add(new Option(n,n))
  for(const kind of types){
    const check=document.createElement('input'),amount=document.createElement('input')
    Object.assign(check,{type:'checkbox',id:'type-'+kind})
    Object.assign(amount,{type:'number',id:'amount-'+kind,min:0,max:20,value:0,inputMode:'numeric'})
    const title=kind[0].toUpperCase()+kind.slice(1)
    for(const input of [check,amount]){
      const label=document.createElement('label')
      if(input===check)label.append(check,title)
      else label.append(title,amount)
      $('propChoices').append(label)
    }
  }
  for(const id of ['drawPattern','drawBeats','drawHold','manipulate','temperature','propMode','propChoices','size','numerology'])
    $(id).addEventListener('input',update)
  update()
}
