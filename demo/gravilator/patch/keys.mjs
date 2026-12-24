import {link} from './graph.mjs'

const $=id=>document.getElementById(id)

// Ask the same graph validator used by pointer wiring. This excludes
// incompatible signal families and feedback loops.
function cycle(p,armed,delta){
  const output=armed.dir==='out'
  const ports=[...$('board').querySelectorAll(output?'.in':'.out')].filter(el=>{
    const port=el.dataset.port
    try{
      link({...p},output?armed.port:port,output?port:armed.port)
      return true
    }catch{return false}
  })
  const at=ports.indexOf(document.activeElement)
  ports[(at<0?(delta>0?0:ports.length-1):at+delta+ports.length)%ports.length]?.focus()
}

export function keys(panel,current,armed,clear,cut){
  document.addEventListener('keydown',e=>{
    if(!document.body.classList.contains('patching')||e.defaultPrevented||e.isComposing)return
    const target=e.target,key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
    if(key==='escape'){
      if(!$('objectBox').hidden)$('cancelObject').click()
      else {clear();panel.select([])}
      return
    }
    if(e.altKey||target.matches('input,textarea,select')||target.isContentEditable)return
    if(!target.closest('.patch,#patchMode')&&target!==document.body)return
    const locked=panel.locked()
    const arrow={arrowup:-1,arrowdown:1,arrowleft:-1,arrowright:1}[key]
    if(armed()&&arrow&&target.dataset.port)cycle(current(),armed(),arrow)
    else if(!mod&&key==='e')$('perform').click()
    else if(!mod&&key===' '&&target.matches('h3,#viewport,body,#patchMode'))$('play').click()
    else if(!mod&&key==='.')$('nextBeat').click()
    else if(locked)return
    else if(!mod&&(key==='n'||key==='/'))panel.prompt()
    else if(key==='d'&&!$('duplicate').disabled)$('duplicate').click()
    else if(!mod&&(key==='delete'||key==='backspace')){
      if(target.matches('.in.wired'))cut(target.dataset.port)
      else if(target.matches('h3,#viewport'))panel.erase()
      else return
    }
    else if(mod&&key==='z')$(e.shiftKey?'redo':'undo').click()
    else if(mod&&key==='y')$('redo').click()
    else return
    e.preventDefault()
  })
}
