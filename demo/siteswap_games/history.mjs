import {validMoves} from './play.mjs'
import {generate,modes} from './levels.mjs'

const limit=120
function initial(level){
  if(level.kind)return {moves:[]}
  if(level.gates)return {at:level.start,open:0,steps:0,answer:null}
  const {cells,givens=[],clues}=level
  const clue=clues?.findIndex(c=>c.ids.some(i=>!givens.includes(i)))??0
  const at=clues?clues[clue].ids.find(i=>!givens.includes(i)):cells.findIndex((_,i)=>!givens.includes(i))
  return {at,clue,
    values:cells.map((v,i)=>givens.includes(i)?v:null),checked:false}
}

function valid(level,s){
  if(level.kind)return validMoves(level,s?.moves)
  if(s?.notes!=null&&(!Array.isArray(s.notes)||s.notes.length!==81||
    !s.notes.every(v=>Number.isInteger(v)&&v>=0&&v<1024)))return false
  if(!s||!Number.isInteger(s.at)||level.cells[s.at]==null)return false
  if(level.gates)return Number.isSafeInteger(s.steps)&&s.steps>=0&&Number.isInteger(s.open)&&
    s.open>=0&&s.open<=level.gates.length&&[null,0,1,2].includes(s.answer)
  return Array.isArray(s.values)&&s.values.length===level.cells.length&&
    s.values.every((v,i)=>level.givens?.includes(i)?v===level.cells[i]:
      v===null||level.cells[i]!==null&&Number.isInteger(v)&&v>=(level.clues?0:1)&&v<=9)&&
    (!level.clues||Number.isInteger(s.clue)&&level.clues[s.clue]?.ids.includes(s.at))
}

export function library(game,warn){
  const key='siteswap-games.v1.'+game
  let levels=[],record,level
  const unavailable=()=>warn('Saving is unavailable. Progress stays in this tab until reload.')
  function save(){
    try{localStorage.setItem(key,JSON.stringify({seed:record.seed,levels}))}
    catch{unavailable()}
  }
  function select(seed,mode){
    record=levels.find(r=>r.seed===seed)
    mode=record?record.mode:mode
    if(!Object.hasOwn(modes[game]??{},mode))mode=Object.keys(modes[game]??{})[0]
    level=generate(game,seed,mode)
    if(!record){
      record={seed,past:[],now:initial(level),future:[]}
      levels.unshift(record)
      levels.length=Math.min(10,levels.length)
    }else if(!valid(level,record.now)||![record.past,record.future].every(list=>
      Array.isArray(list)&&list.length<=limit&&list.every(s=>valid(level,s)))){
      Object.assign(record,{past:[],now:initial(level),future:[]})
      warn('The saved moves were unreadable. This level has been restored from its seed.')
    }
    if(mode)record.mode=mode
    save()
  }
  function fresh(mode=record?.mode){
    let seed=Math.floor(Math.random()*1e9)
    // Small pools (especially two players) can repeat a puzzle across seeds.
    while(levels.some(r=>r.seed===seed)||
      level?.kind&&JSON.stringify(generate(game,seed,mode))===JSON.stringify(level)){
      seed=(seed+1)%1e9
    }
    select(seed,mode)
  }
  let raw
  try{raw=localStorage.getItem(key)}catch{unavailable()}
  if(raw){
    try{
      const data=JSON.parse(raw)
      levels=data.levels.slice(0,10).filter(r=>Number.isSafeInteger(r?.seed)&&r.seed>=0&&r.seed<1e9)
      if(levels.length)select(levels.find(r=>r.seed===data.seed)?.seed??levels[0].seed)
    }catch{warn('The saved history could not be read. Starting a new level.')}
  }
  if(!record)fresh()

  function edit(change){
    const copy=structuredClone(record.now)
    change(copy)
    if(JSON.stringify(record.now)===JSON.stringify(copy))return
    record.past.push(record.now)
    if(record.past.length>limit)record.past.shift()
    record.now=copy
    record.future=[]
    save()
  }
  function step(redo){
    const {past,future}=record
    const [from,to]=redo?[future,past]:[past,future]
    if(from.length){
      to.push(record.now)
      record.now=from.pop()
      save()
    }
  }
  return {levels,select,fresh,save,edit,step,get record(){return record},get level(){return level}}
}
