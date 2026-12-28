import {settings,setup,collections} from './settings.mjs'
import {generate,orders} from './score.mjs'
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
  setup()
  const numerology=$('numerology')
  numerology.onchange=()=>{
    $('drawHint').textContent=hints[numerology.value]
  }
  numerology.onchange()
  $('generate').onclick=$('drawNow').onclick=()=>draw()
  $('shuffle').onclick=()=>draw(currentMix())
  function draw(mix){
    try{
      const options=settings(mix)
      const {seed,hold}=options
      const {code,kinds,pulse,words,length,motion}=generate(options)
      const family=collections[options.pattern]
      const special=family||options.pattern==='poi'
      const name=special?$('drawPattern').selectedOptions[0].text:mix?'Shuffle':numerology.selectedOptions[0].text
      const permutations=orders(kinds)
      const note=[words?.join(' → '),length?length+(length===1?' beat':' beats'):'',
        motion,length?'Heat '+options.temperature:'',hold==='include'?'Collect all':hold==='avoid'?'No full hold':'',
        name+(pulse?' '+pulse:''),seed?'Seed '+seed:'',kinds.length===1?'1 prop':kinds.length+' props',
        special?'':permutations===1n?'1 type order':number(permutations)+' type orders'].filter(Boolean).join(' · ')
      if(document.body.classList.contains('patching')) $('scoreMode').click()
      scores.add(code,note,'Generated',family)
      if($('cosmology').value!=='off') reset()
      $('drawError').textContent=''
      panel(false)
      $('generate').focus()
    }catch(error){
      panel(true)
      $('drawError').textContent=error.message
    }
  }
  return advance
}
