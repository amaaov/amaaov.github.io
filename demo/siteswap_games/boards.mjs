import {row,column,conflicts,slot} from './sudoku.mjs'
import {trace,range,slots,advance} from './states.mjs'
import {route} from './labyrinth.mjs'

const $=id=>document.getElementById(id)
const mark=(i,state)=>$('grid').children[i].classList.add(state)
const coords=(i,n)=>'Row '+(Math.floor(i/n)+1)+', column '+(i%n+1)
const label=c=>c.number+(c.step===1?' Across':' Down')
const buttons=names=>names.map(n=>'<button data-key="'+n+'">'+n+'</button>').join('')
export function meter(count,total,unit){
  $('bar').max=total
  $('bar').value=count
  $('progress').textContent=count+' / '+total+' '+unit
}

let lastClue
function crossword(l,s){
  const c=l.clues[s.clue]
  const keepOpen=c===lastClue&&$('throws')?.open
  lastClue=c
  const done=clue=>clue.ids.every(i=>l.cells[i]===s.values[i])
  for(const i of c.ids)mark(i,'related')
  for(const clue of l.clues){
    const first=$('grid').children[clue.ids[0]]
    first.dataset.number=clue.number
    first.setAttribute('aria-label',first.getAttribute('aria-label')+', '+label(clue))
  }
  $('task').innerHTML='<div class="label"><b>'+label(c)+' · '+c.balls+(c.balls===1?' ball':' balls')+
    '</b><button aria-label="Previous clue" data-turn="-1">←</button><button aria-label="Next clue" data-turn="1">→</button></div>'+
    '<h2>'+c.title+'</h2><details id="throws"><summary>Throw hint</summary><strong></strong></details>'
  const hint=$('throws')
  hint.ontoggle=()=>{
    hint.querySelector('strong').textContent=hint.open?[...c.word].sort().join(' · '):''
  }
  if(keepOpen)hint.open=true
  $('list').innerHTML=[1,l.size].map(step=>'<div><h2>'+(step===1?'Across':'Down')+'</h2>'+
    l.clues.map((a,k)=>a.step===step?'<button data-clue="'+k+'" aria-pressed="'+(k===s.clue)+'"><b>'+a.number+
      '</b>'+a.title+'<span>'+(done(a)?'✓':a.ids.length)+'</span></button>':'').join('')+'</div>').join('')
  meter(l.clues.filter(done).length,l.clues.length,'patterns')
  return done(c)?'Pattern complete. Choose another clue.':'Tap a crossing again to switch direction.'
}

function sudoku(l,s){
  const {at,values}=s
  const lines=[row(at),column(at)]
  $('pencil').setAttribute('aria-pressed',String(!!s.pencil))
  for(const [i,n] of (s.notes??[]).entries())if(n&&!values[i]){
    const b=$('grid').children[i]
    const notes=range(10).slice(1).filter(d=>n&(1<<d)).join(' ')
    b.innerHTML='<span class="notes">'+notes+'</span>'
    b.setAttribute('aria-label',coords(i,9)+', notes '+notes)
  }
  let warning=false
  for(const [i,v] of values.entries())if(v!==null){
    if(v===values[at])mark(i,'same')
    if(conflicts(values,i).size){mark(i,'error');warning=true}
  }
  $('task').innerHTML='<div class="label">'+coords(at,9)+' · 5 balls</div><h2>Landing beats</h2>'+
    lines.map((ids,n)=>{
      const counts=Array(9).fill(0)
      ids.forEach((i,j)=>{mark(i,'related');if(values[i]!=null)counts[slot(j,values[i])]++})
      return '<div class="slots">'+(n?'Col':'Row')+counts.map((v,k)=>
        '<span class="'+(v>1?'collision':v?'taken':'')+'" aria-label="Beat '+(k+1)+', '+v+' landings">'+(k+1)+'</span>').join('')+'</div>'
    }).join('')
  meter(values.filter(v=>v!==null).length,81,'filled')
  return warning?'Repeated digit or landing beat. Check the marked cells.':'Use 1–9 once per row, column and box. Each row and column must also land once per beat.'
}

export const pending=(l,s)=>l.gates?.[s.open]?.at===s.at?l.gates[s.open]:null
export const finished=(l,s)=>l.gates?s.at===l.exit&&s.open===l.gates.length:l.cells.every((v,i)=>v===s.values[i])

function answers(gate,s){
  return '<div id="answers">'+gate.words.map((word,k)=>
    '<button data-answer="'+k+'" aria-pressed="'+(k===s.answer)+'"><small>'+(k+1)+'</small>'+
      [...word].map((v,j)=>gate.mask?.[j]==='_'?'<b>'+v+'</b>':v).join('')+'</button>').join('')+'</div>'
}

function maze(l,s){
  const path=route(l.cells,l.start,s.at),gate=pending(l,s)
  const directions=[-l.size,1,l.size,-1]
  for(const [i,links] of l.cells.entries()){
    const b=$('grid').children[i],k=l.gates.findIndex(g=>g.at===i)
    const here=s.at===i
    b.style.borderWidth=directions.map(d=>links.includes(i+d)?'0':'1.5px').join(' ')
    const tag=i===l.exit?'Exit':k>=0?'Gate '+(k+1)+(k<s.open?', open':', locked'):i===l.start?'Start':''
    b.setAttribute('aria-label',[coords(i,l.size),here?'You are here':'',tag,...links.map(j=>['up','right','down','left'][directions.indexOf(j-i)])].filter(Boolean).join(', '))
    if(path.includes(i))mark(i,'trail')
    if(!gate&&l.cells[s.at].includes(i))mark(i,'next')
    if(i===l.exit)mark(i,'exit')
    if(k>=0)mark(i,k<s.open?'passed':'gate')
    b.textContent=here?'●':i===l.exit?'⚑':k>=0?k<s.open?'✓':k+1:i===l.start?'S':''
    b.tabIndex=here?0:-1
  }
  meter(s.open,l.gates.length,'gates · '+s.steps+' steps')
  if(!gate){
    $('task').innerHTML='<div class="label">Gate '+s.open+' / '+l.gates.length+'</div><h2>Find the flag</h2><p>Follow the open passages. Solve four gates on the way to the exit.</p>'
    $('keys').innerHTML=[[-l.size,'↑','Up'],[-1,'←','Left'],[l.size,'↓','Down'],[1,'→','Right']].map(([d,text,title])=>
      '<button data-walk="'+d+'" aria-label="'+title+'" '+(l.cells[s.at].includes(s.at+d)?'':'disabled')+'>'+text+'</button>').join('')
    return 'Tap a neighbouring tile or use the arrow keys.'
  }
  $('keys').replaceChildren()
  if(gate.target!=null){
    const show=n=>slots(n,gate.width)
    $('task').innerHTML='<div class="label">Bridge gate '+(s.open+1)+' · 3 balls</div>'+
      '<h2>'+show(gate.start)+' → '+show(gate.target)+'</h2><p>Which sequence reaches the target? 1 means booked, starting now. Shift left after each throw.</p>'+answers(gate,s)
    if(s.answer===null)return 'All three sequences are legal. Each ends in a different state.'
    const end=[...gate.words[s.answer]].reduce((n,d)=>advance(n,Number(d)),gate.start)
    return 'That reaches '+show(end)+'. Compare it with '+show(gate.target)+'.'
  }
  if(gate.state!=null){
    const queue=slots(gate.state,gate.width).split('').join(' ')
    $('task').innerHTML='<div class="label">Phase gate '+(s.open+1)+' · '+gate.balls+' balls</div>'+
      '<h2>'+queue+'</h2><p>Which rotation fits? Read from now. A 1 marks a booked landing. Shift left after every throw.</p>'+
      answers(gate,s)
    return s.answer===null?'A throw of height 3 needs a free slot three places after now.':trace(gate.state,gate.words[s.answer])
  }
  $('task').innerHTML='<div class="label">Gate '+(s.open+1)+' · '+gate.balls+(gate.balls===1?' ball':' balls')+'</div>'+
    '<h2>'+[...gate.mask].join(' ')+'</h2><p>Which pattern lands once per beat?</p>' +answers(gate,s)
  if(s.answer===null)return 'Choose a pattern or press 1, 2 or 3.'
  const word=gate.words[s.answer],seen=new Map()
  for(let i=0;i<word.length;i++){
    const beat=(i+Number(word[i]))%word.length
    if(seen.has(beat))return 'Throws '+seen.get(beat)+' and '+(i+1)+' both land on beat '+(beat+1)+'. Try again.'
    seen.set(beat,i+1)
  }
}

export function paint(l,s){
  const grid=$('grid')
  grid.style.setProperty('--size',l.size)
  grid.innerHTML=l.cells.map((v,i)=>{
    if(v===null)return '<span aria-hidden="true"></span>'
    const digit=s.values?.[i]??'',given=l.givens?.includes(i)
    return '<button data-i="'+i+'" tabindex="'+(s.at===i?0:-1)+'" class="'+(given?'given':'')+'" aria-label="'+
      coords(i,l.size)+', '+(digit===''?'empty':digit)+(given?', fixed':'')+'">'+digit+'</button>'
  }).join('')
  mark(s.at,'active')
  grid.children[s.at].setAttribute('aria-current','true')
  $('check').hidden=!!l.gates
  $('list').replaceChildren()
  if(l.gates)return maze(l,s)
  $('keys').innerHTML=buttons(l.clues?'1234567890'.split(''):'123456789'.split(''))+
    '<button data-key="clear" aria-label="Erase digit">⌫</button>'
  const help=l.clues?crossword(l,s):sudoku(l,s)
  if(!s.checked)return help
  const wrong=s.values.flatMap((v,i)=>v!==null&&v!==l.cells[i]?[i]:[])
  for(const i of wrong)mark(i,'error')
  return wrong.length?'Check the '+wrong.length+' marked '+(wrong.length===1?'throw.':'throws.'):'All entries so far are correct.'
}
