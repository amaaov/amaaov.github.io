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

export function settings(shuffle){
  const pattern=$('drawPattern').value
  if(pattern==='poi'||pattern==='turn')return {pattern,seed:$('seed').value,
    route:$(pattern==='turn'?'turnRoute':'poiRoute').value,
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

function spinSettings(active){
  const body=$('drawPattern').value==='turn'
  $('turnChoice').hidden=!body
  $('routeChoice').hidden=!active||body
  $('drawPattern').closest('.drawInputs').classList.toggle('poi',active)
  for(const id of ['drawBeats','drawHold','size','propMode','temperature','numerology'])
    $(id).parentElement.hidden=active
  for(const id of ['drawHint','shuffle','typeCounts'])$(id).hidden=active
  for(const id of ['spinChoices','spinCounts'])$(id).hidden=!active
  if(!active)return
  $('propChoices').hidden=$('carryOption').hidden=$('recipes').hidden=true
  const {route,spins}=settings()
  const {side,height,variations}=poiChoices(body?'3':route,spins)
  $('totals').querySelector('summary').textContent=number(variations)+' spin assignment'+(variations===1?'':'s')+
    (variations===1?' · fixed':' · seeds 1–'+number(variations))
  $('patternHint').textContent=body?'Each prop keeps its signed flight turns in the room. Any spin offers ±0.5, ±1, ±1.5 or ±2. Check clearance after changing spins.':height?'Wallplane half turns. Up and Down follow the head relative to the handle.':
    (side?'Side plane. Positive turns go forward.':'Wallplane. Positive turns go anticlockwise in front view.')+
    ' Each poi keeps its turns per flight. Any spin includes both signs of 0.5, 1, 1.5 and 2.'
}

function update(){
  const pattern=$('drawPattern').value,mode=$('propMode').value
  $('drawError').textContent=''
  const spins=pattern==='poi'||pattern==='turn'
  spinSettings(spins)
  if(spins)return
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
  for(const [route,title] of poiRoutes)$('poiRoute').add(new Option(title,route))
  for(const {name} of bodyTurns)$('turnRoute').add(new Option(name.replace('backward to forward','4 stages'),name))
  $('drawPattern').addEventListener('input',spinInputs)
  $('turnRoute').oninput=update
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
