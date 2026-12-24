import {types,sizes,counts,orders,exactMix} from './score.mjs'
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

function update(){
  const pattern=$('drawPattern').value,mode=$('propMode').value
  $('drawError').textContent=''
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
