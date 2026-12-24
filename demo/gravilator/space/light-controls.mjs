import {lampDefaults,validateFields} from './properties.mjs'
import {basis,add} from './camera.mjs'

const $=id=>document.getElementById(id)

// Place the lamp in the current camera frame and aim it at the orbit centre.
export function newLamp(v,i){
  const {right,up,back}=basis(v),size=Math.min(8,v.distance*6/v.lens)
  const coord=n=>Number(n.toFixed(3))
  const offset=add(add(back,right,i%2?0.8:-0.8),up,0.55)
  return {type:'point',position:add(v.target,offset,size).map(coord),direction:offset.map(n=>coord(-n)),
    intensity:coord(Math.max(0.1,2*size*size)),color:i%2?'ffb578':'80d8ff'}
}

export function lightControls(scene,read,select,addLamp,render){
  let draft
  function clearPreview(){
    draft=null
    $('discardLight').hidden=true
    $('export3d').disabled=false
  }
  $('discardLight').onclick=()=>{select();render()}
  $('fields').oninput=e=>{
    const [kind,id,options]=read()
    const field=e.target.closest('[data-field]')?.dataset.field
    if(kind!=='light'&&!(kind==='scene'&&['light','ambient','power','shadows','key_color','ambient_color'].includes(field))) return
    try{validateFields(kind,options,1)}catch{return}
    const s=scene()
    draft=kind==='scene'?{...s,options}:{...s,lights:s.lights.map(l=>l.id===id?{id,...lampDefaults,...options}:l)}
    $('discardLight').hidden=false
    $('export3d').disabled=true
    $('sceneStatus').textContent='Preview only. Apply changes to keep this lighting.'
    render()
  }
  function mark(index){
    clearPreview()
    for(const button of $('lightList').querySelectorAll('[data-row]'))
      button.setAttribute('aria-pressed',Number(button.dataset.row)===index)
  }
  function list(rows){
    const lights=$('lightList')
    lights.replaceChildren()
    rows.forEach(([kind,id,o],i)=>{
      if(i&&kind!=='light') return
      const btn=document.createElement('button')
      btn.dataset.row=i
      btn.textContent=i?id:'Lighting'
      btn.style.setProperty('--swatch','#'+((i?o.color:o.key_color)??'ffffff'))
      btn.onclick=()=>{select(i);render()}
      lights.append(btn)
    })
    const more=document.createElement('button')
    more.textContent='+ Light'
    more.onclick=addLamp
    lights.append(more)
  }
  return {list,mark,clearPreview,get draft(){return draft}}
}
