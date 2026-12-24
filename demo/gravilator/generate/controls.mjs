import {generate,counts,orders,sizes} from './score.mjs'
import {sky} from './sky.mjs'
import {sampler} from './domain.mjs'

const $=id=>document.getElementById(id)
const hints={
  free:'Randomise props, motion, sources, materials, lights and camera. Enter a seed to repeat a draw.',
  root:'Add the seed digits down to one digit. It sets the rhythm and the Auto prop count. An empty seed draws a fresh number.',
  prime:'A random prime up to 19 sets the rhythm and the Auto prop count.',
  mirror:'Reflect the prop types around the centre. Each prop gets its own motion and finish.'
}
const number=n=>n.toLocaleString('en-US')
function statistics(){
  const size=Number($('size').value),select=$('numerology')
  const {combinations,sequences}=counts(size,select.value)
  const digits=String(counts(size).recipes)
  const estimate=(Number(digits.slice(0,6))/100000).toFixed(4)
  const label=size===1?'1 prop':size?size+' props':'Auto'
  $('totals').querySelector('summary').textContent=select.selectedOptions[0].text+' · '+label+' · '+
    number(combinations)+' combinations · '+number(sequences)+' sequences'
  $('magnitude').textContent='Free mode · '+(size?label:'1–20 props')+' · ≈ '+estimate+' × 10'
  $('exponent').textContent=digits.length-1
  $('recipeCount').textContent=digits
}
function panel(open){
  document.querySelector('header').classList.toggle('open',open)
  $('drawSettings').setAttribute('aria-expanded',String(open))
}

export function controls(scores,currentMix,redraw){
  let seed=0,elapsed=0
  const mode=$('cosmology')
  function advance(dt){
    elapsed+=dt
    return sky(mode.value,seed,elapsed)
  }
  function reset(){
    seed=sampler($('seed').value)(2147483646)+1
    elapsed=0
    redraw(advance(0))
  }
  mode.onchange=()=>{
    if(mode.value==='off') return redraw(null)
    try{reset()}catch(error){
      mode.value='off'
      redraw(null)
      $('drawError').textContent=error.message
      panel(true)
    }
  }
  $('drawSettings').onclick=()=>panel($('drawSettings').getAttribute('aria-expanded')!=='true')
  $('seed').oninput=()=>$('drawError').textContent=''
  for(const n of sizes) $('size').add(new Option(n,n))
  $('size').onchange=statistics
  const numerology=$('numerology')
  numerology.onchange=()=>{
    $('drawHint').textContent=hints[numerology.value]
    statistics()
  }
  numerology.onchange()
  $('generate').onclick=()=>draw()
  $('shuffle').onclick=()=>draw(currentMix())
  function draw(mix){
    const mode=mix?'free':numerology.value,size=Number($('size').value),seed=$('seed').value
    try{
      const {code,kinds,pulse}=generate({mode,size,seed,mix})
      const name=mix?'Shuffle':numerology.selectedOptions[0].text
      const permutations=orders(kinds)
      const note=[name+(pulse?' '+pulse:''),seed?'Seed '+seed:'',kinds.length===1?'1 prop':kinds.length+' props',
        permutations===1n?'1 type order':number(permutations)+' type orders'].filter(Boolean).join(' · ')
      if(document.body.classList.contains('patching')) $('scoreMode').click()
      scores.add(code,note,'Generated')
      if($('cosmology').value!=='off') reset()
      $('drawError').textContent=''
      panel(false)
    }catch(error){
      panel(true)
      $('drawError').textContent=error.message
    }
  }
  return advance
}
