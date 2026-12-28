import {liveScore} from './live/score.mjs'
import {examples,descriptions} from './examples.mjs'
import {convert,parse} from './language.mjs'
import {compile} from './compiler.mjs'
import {scoreFile} from './native.mjs'
import {scoreMenus} from './files.mjs'

const $=id=>document.getElementById(id)
const picker=$('example'), code=$('code'), json=$('json')
const drafts={...examples}, previews=new Map(),alternate=new Map()
let current='Cascade', lang='ruby', imported=0

let family='All',matches=[]
function filter(){
  const query=$('find').value.trim().toLowerCase()
  const exact=(family==='All'||family==='Siteswaps') && Object.values(descriptions).some(d=>d.word===query)
  picker.replaceChildren()
  const groups=new Map()
  for(const [name,{group:section,note,family:kind,mixed,word}] of Object.entries(descriptions)){
    if(family!=='All' && !(family==='Mixed'?mixed:kind===family)) continue
    const group=family==='All'&&word==='3'?'Essentials':section
    if(exact ? word!==query : ![name,group,note,kind,mixed?"mixed":""].join(' ').toLowerCase().includes(query)) continue
    if(!groups.has(group)){
      const opt=document.createElement('optgroup')
      opt.label=group
      groups.set(group,opt)
    }
    groups.get(group).append(new Option(word==='3'?'3 · Cascade':name,name))
  }
  const sections=[...groups.values()]
  if(family==='Siteswaps') sections.sort((a,b)=>a.label.localeCompare(b.label))
  picker.append(...sections)
  matches=Array.from(picker.options,option=>option.value)
  const count=matches.length
  $('matches').textContent=count ? count+(count===1?' score':' scores') : 'No matches'
  $('nextScore').disabled=!count || (count===1&&matches[0]===current)
  if(!matches.includes(current)) picker.prepend(new Option(current+' (current)',current))
  picker.value=current
}

export function editor(show,pause,seek){
  const live=liveScore(edit,seek)
  function display(format){
    code.hidden=format==='json'
    json.hidden=!code.hidden
    live.sync()
    $('language').textContent={ruby:'Ruby',elixir:'Elixir',json:'JSON'}[format]
    $('status').textContent=code.hidden?'Read only. Choose Ruby or Elixir to edit.':''
  }
  function edit(reset=false){
    if(drafts[current]!==code.value) alternate.delete(current)
    drafts[current]=code.value
    $('restore').disabled=code.value===examples[current]
    let scene
    try {
      scene=compile(code.value)
    } catch(error) {
      pause()
      $('error').textContent=error.message
      $('error').hidden=false
      code.setAttribute('aria-invalid','true')
      if(reset){
        const previous=compile(previews.get(current))
        lang=previous.lang
        show(previous,true)
      }
      display(lang)
      $('status').textContent='Showing the last valid preview.'
      $('view').disabled=$('save').disabled=true
      return
    }
    previews.set(current,code.value)
    lang=scene.lang
    code.removeAttribute('aria-invalid')
    $('error').hidden=true
    $('view').disabled=$('save').disabled=false
    display(lang)
    show(scene,reset)
  }
  function load(name){
    pause()
    current=name
    filter()
    $('note').textContent=descriptions[name].note
    code.value=drafts[name]
    edit(true)
  }
  function collection(value){
    family=value
    for(const button of document.querySelectorAll('[data-family]'))
      button.setAttribute('aria-pressed',String(button.dataset.family===family))
    $('find').value=''
    filter()
  }
  for(const button of document.querySelectorAll('[data-family]')) button.onclick=()=>{
    collection(button.dataset.family)
    if(family!=='All' && matches.length){
      const first=family==='Mixed' ? matches.find(k=>descriptions[k].family==='Extreme') : matches[0]
      load(family==='Siteswaps'?'Cascade':first??matches[0])
    }
  }
  $('nextScore').onclick=()=>load(matches[(matches.indexOf(current)+1)%matches.length])
  $('find').oninput=filter
  picker.onchange=()=>load(picker.value)
  code.oninput=()=>edit()
  $('restore').onclick=()=>{
    alternate.delete(current)
    drafts[current]=examples[current]
    load(current)
  }
  function view(target){
    if(target==='json') json.value=scoreFile(code.value,'json')
    else if(target!==lang){
      // A view change leaves the running simulation and camera untouched.
      const next=alternate.get(current)??convert(code.value,target)
      try{parse(next)}catch(error){$('status').textContent=error.message;return}
      alternate.set(current,code.value)
      drafts[current]=code.value=next
      previews.set(current,next)
      lang=target
    }
    display(target)
  }
  function add(source,note,group='Patches',kind){
    if(group==='Generated'&&lang==='elixir') source=convert(source,lang)
    const name=({Generated:'Generated',Imports:'Import',Scenes:'Scene',Patches:'Patch'})[group]+' '+(++imported)
    examples[name]=drafts[name]=source
    descriptions[name]={group,note,family:kind}
    collection(kind??'All')
    load(name)
  }
  scoreMenus(code,(source,file)=>add(source,'Opened '+file,'Imports'),view)
  load(current)
  return {add,update:live.update,resume:()=>load(current)}
}
