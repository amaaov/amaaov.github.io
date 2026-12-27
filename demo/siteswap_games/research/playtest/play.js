const $=id=>document.getElementById(id)
const put=(id,t)=>$(id).textContent=t
const count=(n,label)=>n+' '+label+(n===1?'':'s')
const nav=[...document.querySelectorAll('nav button')]
nav.forEach((b,i)=>b.onclick=()=>{
  nav.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)))
  document.querySelectorAll('section').forEach((section,j)=>section.hidden=j!==i)
})
let variant=0,secret
function deal(){
  const game=data.queues[variant]
  const {words,queues,probes,digits}=game
  const options=words.filter(w=>w!==secret)
  secret=options[Math.floor(Math.random()*options.length)]
  const index=words.indexOf(secret)
  const asked=[]
  let left=words.slice()
  put('setup','All loops have the same grip trace. The number held alternates between zero and one. Aim for at most '+digits.adaptive.cost+' digits.')
  put('switch',variant?'Try six loops':'Try four loops')
  function refresh(){
    $('choices').innerHTML=words.map((w,i)=>{
      const tag=left.includes(w)?'span':'del'
      return '<'+tag+'>'+w+'<small>'+queues[i]+'</small></'+tag+'>'
    }).join('')
    const used=asked.join('').length,done=left.length===1
    put('history',asked.map(t=>t+(probes[t][index]==='1'?' yes':' no')).join(' · '))
    const outcome=done?'Found '+secret+'. ':left.length+' loops remain. '
    put('answer',outcome+count(asked.length,'question')+' · '+count(used,'digit')+
      (done&&used<=digits.adaptive.cost?' · Within budget!':''))
    for(const button of $('probes').children)button.disabled=done||asked.includes(button.textContent)
  }
  $('probes').replaceChildren()
  for(const [t,bits] of Object.entries(probes)){
    const b=document.createElement('button')
    b.textContent=t
    b.onclick=()=>{
      asked.push(t)
      left=left.filter(w=>bits[words.indexOf(w)]===bits[index])
      refresh()
    }
    $('probes').append(b)
  }
  refresh()
}
$('new').onclick=deal
$('switch').onclick=()=>{variant=1-variant;deal()}
deal()

const letters=s=>s.replace(/[012]/g,d=>'ABC'[d])
let order,swaps
function passing(){
  const {next,beats}=data.homecoming.remix.find(r=>r.code===order.join('.'))
  $('routes').innerHTML=order.map((col,i)=>'<div><small>Beat '+(i+1)+'</small>'+letters(col)+'</div>').join('')
  const outcome=beats===12?(swaps===1?'Solved in one swap! ':'Home! '):'Keep looking. '
  put('return',outcome+'Return after '+beats+' beats · '+count(swaps,'swap'))
  put('mapping','After 12 beats, the three groups from ABC are at '+next.map(letters).join(', ')+'.')
}
for(let i=0;i<3;i++){
  const b=document.createElement('button')
  b.textContent='Swap '+(i+1)+'–'+(i+2)
  b.onclick=()=>{
    order.splice(i,2,order[i+1],order[i])
    swaps++
    passing()
  }
  $('swaps').append(b)
}
$('restart').onclick=()=>{order='012.021.120.102'.split('.');swaps=0;passing()}
$('restart').click()

let size=0,boards
function draw(note=''){
  const board=boards.at(-1),n=board.length,w=Math.sqrt(n)
  const round=data.slide.rounds[size],word=heights(board),moves=slides(board)
  const won=word===String(round.balls).repeat(n)
  put('size',size?'Try 3 × 3':'Try 4 × 4')
  put('target','Keep '+round.balls+' balls. Aim for all '+round.balls+'s in six slides. Beats run from 0 to '+(n-1)+' in reading order.'+(size?' A–F stand for 10–15.':''))
  $('undo').disabled=boards.length<2
  $('tiles').style.gridTemplateColumns='repeat('+w+',1fr)'
  $('tiles').replaceChildren()
  for(const [i,tile] of [...board].entries()){
    const b=document.createElement('button')
    b.className=(tile==='0'?'gap ':'')+(word[i]==='2'?'held':'')
    const label=tile==='0'?'Gap':tile
    b.innerHTML=(tile==='0'?'·':tile)+'<small>↑ '+parseInt(word[i],16)+'</small>'
    b.setAttribute('aria-label',label+', beat '+i+', height '+parseInt(word[i],16))
    b.disabled=won||tile==='0'
    b.onclick=()=>{
      if(moves.has(tile)){
        boards.push(moves.get(tile))
        draw()
        const pos=boards.at(-1).indexOf(tile)
        $('tiles').children[pos].focus({preventScroll:true})
      }else{
        const hole=board.indexOf('0')
        const adjacent=Math.abs(i%w-hole%w)+Math.abs(Math.floor(i/w)-Math.floor(hole/w))===1
        put('status',adjacent?'Moving '+tile+' changes the number of balls. Try another neighbour.':'Choose a tile sharing an edge with the gap.')
      }
    }
    $('tiles').append(b)
  }
  put('word',word.toUpperCase())
  const held=heldCounts(word)
  $('timeline').innerHTML=held.map(k=>'<span class="'+['','some','two'][k]+'">'+k+'</span>').join('')
  put('status',(won?'All throws match! ':note)+round.balls+' balls · '+count(boards.length-1,'slide'))
}
$('reset').onclick=()=>{boards=[data.slide.rounds[size].start];draw()}
$('size').onclick=()=>{size=1-size;$('reset').click()}
$('undo').onclick=()=>{boards.pop();draw('Undone. ')}
$('reset').click()
