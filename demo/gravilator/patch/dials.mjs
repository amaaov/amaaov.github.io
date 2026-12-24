// Treat a range drag or a vertical scrub as a single history edit.
export function dial(label,input,f,commit){
  const name=label.textContent
  const readout=document.createElement('span')
  readout.textContent=name
  label.replaceChildren(readout)
  if(input.type==='range'){
    let gesture
    const value=document.createElement('output')
    value.value=input.value
    input.setAttribute('aria-label',name)
    input.onpointerdown=()=>gesture={}
    input.onlostpointercapture=()=>gesture=null
    input.oninput=()=>{
      value.value=input.value
      commit(input.valueAsNumber,gesture)
    }
    label.append(input,value)
    return
  }
  readout.className='scrub'
  readout.title='Drag up or down. Hold Shift for fine adjustment.'
  readout.onpointerdown=e=>{
    if(e.button||!Number.isFinite(input.valueAsNumber))return
    e.preventDefault()
    const initial=input.valueAsNumber,gesture={}
    readout.setPointerCapture(e.pointerId)
    readout.onpointermove=t=>{
      const steps=Math.round((e.clientY-t.clientY)/(t.shiftKey?16:4))
      const next=Number(Math.max(f.min,Math.min(f.max,initial+steps*f.step)).toFixed(4))
      if(input.valueAsNumber===next)return
      input.value=next
      commit(next,gesture)
    }
    readout.onlostpointercapture=()=>{readout.onpointermove=null}
  }
  input.onchange=()=>commit(input.valueAsNumber)
  label.append(input)
}

export function scopeTime(canvas,end,seek){
  canvas.tabIndex=0
  canvas.setAttribute('role','slider')
  canvas.setAttribute('aria-label','Scope time')
  canvas.setAttribute('aria-valuemin',0)
  canvas.setAttribute('aria-valuemax',end)
  const jump=value=>seek(Math.max(0,Math.min(end,value)))
  canvas.onpointerdown=e=>{
    if(e.button)return
    const box=canvas.getBoundingClientRect()
    canvas.setPointerCapture(e.pointerId)
    const scrub=t=>jump(Math.round((t.clientX-box.left)*end/box.width))
    canvas.onpointermove=scrub
    canvas.onlostpointercapture=()=>{canvas.onpointermove=null}
    scrub(e)
  }
  canvas.onkeydown=e=>{
    const v=Number(canvas.getAttribute('aria-valuenow'))
    const next={ArrowLeft:v-1,ArrowRight:v+1,ArrowUp:v+1,ArrowDown:v-1,
      PageDown:v-10,PageUp:v+10,Home:0,End:end}[e.key]
    if(next===undefined)return
    e.preventDefault()
    jump(next)
  }
}
