// Run with Node and redirect stdout to an offline HTML file.
import { profile, dwellTicks, pairTicks } from './dwell.mjs'

const words=['423','[43]20','(4,2)(4x,2)*','42']
const cells=Object.fromEntries(words.map(w=>[w,profile(w).cells]))
console.log(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Holding topology · A change of dwell</title>
<style>
*{box-sizing:border-box}
body{margin:auto;padding:clamp(16px,4vw,48px);max-width:980px;color:#192f34;background:#f7f5ee;font:17px/1.45 system-ui,sans-serif}
h1,h2,p{margin:0 0 .55em}h1{font:500 clamp(32px,5vw,56px)/1.08 Georgia,serif;letter-spacing:-.03em}
header{margin-bottom:20px} header strong{color:#246059;display:block;margin-bottom:.6em;letter-spacing:.13em;font-size:13px}
label,output{font-weight:650}output{float:right;font-variant-numeric:tabular-nums}
input[type=range],select,button{accent-color:#136156;font:inherit;width:100%;min-height:44px;margin:0}
select,button{border:1px solid #99aba7;border-radius:8px;padding:7px;background:white;color:inherit}
button{cursor:pointer}button[aria-pressed=true]{background:#193f42;color:white}
input[type=checkbox]{accent-color:#136156;height:20px;width:20px;vertical-align:middle}
#separate label{display:inline-block;line-height:44px;cursor:pointer}
nav,main,.track,.stats{display:flex;gap:8px}
.settings{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:20px 0}
select{margin-top:5px}main{gap:16px}
article{flex:1;background:white;border-radius:15px;border:1px solid #ced5cb;padding:clamp(14px,2vw,22px)}
h2{font-size:23px;font-variant-numeric:tabular-nums}
.track{gap:3px}.beat{flex:1;text-align:center;font-size:14px}.bar{display:flex;margin:6px 0 15px}
.bar b{line-height:64px;overflow:hidden;font-size:20px;color:white}
.q0{background:#ffcf66;color:#362500!important}.q1{background:#258078}.q2{background:#115452}.q3{background:#6b429b}
.stats{justify-content:space-between;font-size:14px}.stats b{font-size:21px;display:block;font-variant-numeric:tabular-nums}
#result{font-weight:650;margin:20px 0 10px}small{display:block;color:#415a5f}
@media(max-width:710px){.settings{grid-template-columns:1fr;gap:10px}main{flex-direction:column}.bar b{line-height:44px}h2{font-size:20px}.settings{margin:12px 0}}
</style>
<header><strong>HOLDING TOPOLOGY / THREE OBJECTS</strong><h1>A change of dwell</h1>
<p>How many balls are held at once? Move the catch earlier while keeping each release on its beat.</p></header>
<div class="settings">
<div><label for="pair">Compare</label><select id="pair">
<option>423 vs [43]20 · two throws together</option>
<option>423 vs lesson 5 goal</option>
<option>42 vs lesson 5 goal</option></select>
<div id="separate"><label><input id="split" type="checkbox"> Set dwell for the 3 separately</label>
<div id="other" hidden><label for="three">Dwell for the 3</label><output for="three" id="third"></output>
<input id="three" type="range" min="0" max="2" step="0.05" value="0.25"></div></div></div>
<div><label for="d" id="name">Dwell in beats</label><output for="d" id="value"></output>
<input id="d" type="range" min="0" max="2" step="0.05" value="1.5">
<nav aria-label="Dwell presets"><button>0.5</button><button>1</button><button>1.5</button></nav></div></div>
<p>Each strip spans three beats. Gold means none held (α), green means one or two (ακ), violet means all three (κ).</p>
<main></main><p id="result" role="status"></p>
<small>Each number counts held balls. The width shows duration. Mean counts use a full cycle. Straight twos stay in hand. Dwell zero is the instantaneous catch limit. These are ideal schedules, without hand capacity or measured motion.</small>
<script>
${dwellTicks.toString()}
${pairTicks.toString()}
const cells=${JSON.stringify(cells)}
const pairs=[['423','[43]20'],['423','(4,2)(4x,2)*'],['42','(4,2)(4x,2)*']]
const byId=id=>document.getElementById(id)
const slider=byId('d'), choice=byId('pair')
function strip(values,i){
  const start=i*20%values.length
  const row=values.slice(start,start+20)
  const parts=[]
  for(const q of row){
    if(parts.at(-1)?.q===q)parts.at(-1).length++
    else parts.push({q,length:1})
  }
  const spans=parts.map(({q,length})=>{
    const text=q+' held for '+length/20+' beats'
    return '<b class="q'+q+'" style="width:'+5*length+'%" title="'+text+'" aria-label="'+text+'">'+(length>=5?q:'')+'</b>'
  })
  return '<div class="beat">Beat '+(i+1)+'<div class="bar">'+spans.join('')+'</div></div>'
}
function draw(){
  const units=Math.round(Number(slider.value)*20)
  byId('value').value=(units/20).toFixed(2)
  document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',Number(b.textContent)===units/20))
  const pair=choice.selectedIndex
  const split=!pair&&byId('split').checked
  byId('separate').hidden=pair!==0
  byId('other').hidden=!split
  byId('name').textContent=split?'Dwell for the 4':'Dwell in beats'
  const three=split?Math.round(Number(byId('three').value)*20):units
  byId('third').value=(three/20).toFixed(2)
  document.querySelector('main').innerHTML=pairs[pair].map(word=>{
    const q=split?pairTicks(word!=='423',units,three):dwellTicks(cells[word],units)
    const share=k=>(100*q.filter(v=>v===k).length/q.length).toFixed(1)+'%'
    const mean=(q.reduce((a,b)=>a+b)/q.length).toFixed(2)
    const stats='<div class="stats"><div>None held<b>'+share(0)+'</b></div><div>All held<b>'+share(3)+'</b></div><div>Mean held<b>'+mean+'</b></div></div>'
    const track=start=>'<div class="track">'+[0,1,2].map(i=>strip(q,i+start)).join('')+'</div>'
    return '<article><h2>'+word+'</h2>'+track(0)+(pair?track(3):'')+stats+'</article>'
  }).join('')
  byId('result').textContent=pair===2?'The counts agree. Only 42 keeps the same ball held throughout.':
    pair===1?(units<20?'Only the written 423 visits zero held.':units===40?'Both have two held throughout.':'Both stay mixed. Their counts still differ.'):
    split?'Before the double release, all three are held for '+(Math.max(0,Math.min(units-20,three))/20).toFixed(2)+' beats. Both means still agree.':
    units===0?'Without advance catches, the counts coincide.':units<20?'The signs and time shares agree. Watch when the second ball enters a hand.':
    units===20?'The same counts recur one beat out of phase.':'Only the double release pattern reaches three held. The means still agree.'
}
slider.oninput=choice.onchange=byId('three').oninput=byId('split').onchange=draw
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{slider.value=b.textContent;draw()})
draw()
</script></html>`)
