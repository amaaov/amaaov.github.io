// Each band is proportional to the time spent in a sign. Mark the centre
// of each sampled tick so a release on the boundary reads on the new side.
export function strip(canvas,signs,step,phase){
  const ctx=canvas.getContext('2d')
  const width=canvas.width=2*canvas.clientWidth
  const dx=width/signs.length
  const palette={'α':'#264957','ακ':'#21947c','κ':'#f37d48'}
  let start=0
  for(let t=1;t<=signs.length;t++) {
    if(signs[t]===signs[start]) continue
    ctx.fillStyle=palette[signs[start]]
    ctx.fillRect(Math.floor(start*dx),20,Math.ceil((t-start)*dx),40)
    start=t
  }
  ctx.fillStyle='#192832'
  for(let i=phase;i<signs.length;i+=step){
    ctx.fillRect((i+.5)*dx-1,0,2,16)
  }
}
