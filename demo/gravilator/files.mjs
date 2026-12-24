import {readScore,scoreFile} from './native.mjs'
import {compile} from './compiler.mjs'

const $=id=>document.getElementById(id)
const extension={ruby:'.rb',elixir:'.exs',json:'.json'}

function download(code,format){
  const type=format==='json'?'application/json':'text/plain'
  const blob=new Blob([scoreFile(code,format)],{type})
  const link=document.createElement('a')
  link.download='gravilator'+extension[format]
  link.href=URL.createObjectURL(blob)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  $('status').textContent='Download requested for '+link.download+'.'
}

export function scoreMenus(code,add,view){
  const menu=$('fileMenu'),items=[...menu.children],input=$('import')
  let trigger,format
  function close(restore=false){
    if(!trigger) return
    menu.hidden=true
    trigger.setAttribute('aria-expanded','false')
    if(restore) trigger.focus({preventScroll:true})
    trigger=null
  }
  function show(button,index){
    close()
    trigger=button
    button.setAttribute('aria-expanded','true')
    menu.setAttribute('aria-labelledby',button.id)
    const views=button===$('view')
    for(const item of items){
      item.setAttribute('role',views?'menuitemradio':'menuitem')
      const key=item.dataset.format
      if(views) item.setAttribute('aria-checked',String(key===$('language').textContent.toLowerCase()))
      else item.removeAttribute('aria-checked')
      item.lastElementChild.textContent=views?(key==='json'?'Read only':''):extension[key]
    }
    menu.hidden=false
    const box=button.getBoundingClientRect()
    const above=box.bottom+menu.offsetHeight+6>innerHeight && box.top>menu.offsetHeight+6
    menu.style.top=button.offsetTop+(above?-menu.offsetHeight-6:button.offsetHeight+6)+'px'
    menu.style.left=Math.min(button.offsetLeft,menu.parentElement.clientWidth-menu.offsetWidth)+'px'
    items.at(index).focus()
  }
  for(const button of [$('open'),$('save'),$('view')]){
    button.onclick=()=>trigger===button?close(true):show(button,0)
    button.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key)) return
      e.preventDefault()
      show(button,e.key==='ArrowDown'?0:-1)
    }
  }
  menu.onkeydown=e=>{
    if(e.key==='Escape'||e.key==='Tab'){
      if(e.key==='Escape') e.preventDefault()
      close(true)
      return
    }
    const i=items.indexOf(document.activeElement)
    const next={ArrowDown:(i+1)%items.length,ArrowUp:i-1,Home:0,End:-1}[e.key]
    if(next===undefined) return
    e.preventDefault()
    items.at(next).focus()
  }
  function dismiss(e){
    if(trigger&&!trigger.contains(e.target)&&!menu.contains(e.target)) close()
  }
  document.addEventListener('pointerdown',dismiss)
  document.addEventListener('focusin',dismiss)
  for(const item of items) item.onclick=()=>{
    const action=trigger.id
    format=item.dataset.format
    close(true)
    if(action==='view') return view(format)
    if(action==='open'){
      input.accept=extension[format]+(format==='json'?',application/json':'')
      input.click()
    }else{
      try{download(code.value,format)}
      catch(error){$('status').textContent='Save failed. '+error.message}
    }
  }
  input.onchange=async()=>{
    const file=input.files[0],selected=format
    if(!file) return
    input.value=''
    try{
      if(file.size>500000) throw new Error('Choose a file up to 500 kB.')
      const source=readScore(await file.text(),selected)
      compile(source)
      add(source,file.name)
      $('status').textContent='Opened '+file.name+' as a new draft.'
    }catch(error){
      $('status').textContent='Open failed. '+error.message
    }
  }
}
