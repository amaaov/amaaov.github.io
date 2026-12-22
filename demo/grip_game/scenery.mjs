import {seededRandom} from '../../pages/20260819100800_grip_algebra/siteswap_generator.js'

// Sky, horizon, moonlight and three planes of distant terrain.
const skies=[
  ['#201447','#88398a','#ff9199','#ffe0ac','#843976','#411b65','#180f3d'],
  ['#251433','#9a3e62','#ff983d','#fff3ad','#ba4a41','#762c42','#35142e'],
  ['#031434','#146587','#58edde','#defff9','#267997','#154869','#0b2346'],
  ['#241344','#6d3999','#ff9eae','#fff0e3','#964781','#532665','#251641']
]
export function landscape(seed,land,width,height){
  const random=seededRandom(seed+241)
  const pick=n=>Math.floor(random()*n)
  const canvas=document.createElement('canvas')
  const h=canvas.height=256,w=canvas.width=Math.max(1,Math.round(h*width/height))
  const g=canvas.getContext('2d')
  const [night,sky,light,moon,far,mid,near]=skies[land]
  const horizon=width<height*.88?163:178
  function rect(x,y,a,b,color){
    g.fillStyle=color
    g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))
  }
  function gradient(top,bottom,...colors){
    const fill=g.createLinearGradient(0,top,0,bottom)
    colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
    rect(0,top,w,bottom-top,fill)
  }
  gradient(0,horizon,night,night,sky,light)
  for(let i=0;i<w;i++)rect(pick(w),pick(128),1,1,random()<.3?moon+'ac':'#ffffff41')
  const cx=Math.round(w*(random()<.5?.15:.85)),cy=76+pick(17)
  const radius=Math.min(Math.round(w*.103),18+pick(11))
  const glow=g.createRadialGradient(cx,cy,0,cx,cy,radius*2.7)
  glow.addColorStop(0,light+'bb');glow.addColorStop(1,light+'00')
  rect(0,0,w,horizon,glow)
  for(let y=-radius;y<=radius;y++){
    const dx=Math.round(Math.sqrt(radius*radius-y*y))
    if(land===0&&y>0&&y%4<2)continue
    rect(cx-dx,cy+y,dx*2,1,y>radius*.6?light:moon)
    if(land===2&&y>-radius*.8&&y<radius*.5)rect(cx-dx,cy+y,dx*2,1,'#44e9fe55')
  }
  if(land===2)for(let x=-radius*1.7;x<=radius*1.7;x++){
    const y=5*Math.sqrt(Math.max(0,1-(x/radius/1.7)**2))
    rect(cx+x,cy+y-x*.32,1,2,moon)
    if(Math.abs(x)>radius)rect(cx+x,cy-y-x*.32,1,1,moon+'ab')
  }
  for(let i=0;i<w/4;i++){
    const x=pick(w),y=78+pick(64)
    rect(x,y,5+pick(36),1+pick(2),random()<.4?light+'38':night+'22')
  }
  function ridge(base,depth,color){
    const phase=random()*12
    for(let x=0;x<w;x++){
      const y=base-depth*(.5+.25*Math.sin(x*.048+phase)+.2*Math.sin(x*.097)+.11*Math.sin(x*.26+phase))
      rect(x,y,1,horizon-y,color)
      if(land===2&&y<base-depth*.62)rect(x,y,1,1+pick(3),moon+'57')
    }
  }
  function tower(x,y,b,color){
    rect(x,y,b,horizon-y,color)
    rect(x+2,y-3,b-4,4,color)
    rect(x+3,y-10,1,8,color)
    rect(x+3,y-11,1,1,light)
    rect(x,y,1,horizon-y,light+'66')
    for(let j=y+2;j<horizon-2;j+=3)for(let k=2;k<b-1;k+=3)
      if(random()<.43)rect(x+k,j,2,1,random()<.48?moon+'bb':'#83dfff8c')
  }
  function mesa(x,y,b,color){
    for(let j=y;j<horizon;j++){
      const edge=Math.floor((j-y)/9)+Math.max(0,j-horizon+12)
      rect(x-edge,j,b+2*edge,1,color)
      rect(x-edge,j,2+pick(3),1,light+'55')
      if(j%9===2)rect(x-edge,j,b+2*edge,1,night+'38')
    }
  }
  function tree(x,y,b,color){
    rect(x,y,b*.12,horizon-y,color)
    if(land===2){
      for(let j=0;j<b*2;j++){
        const d=Math.floor(j*.18+(j%8)*.5)
        rect(x-d,y+j,2*d+1,1,color)
        if(j%8===7)rect(x-d,y+j,d,1,light+'66')
      }
    }else{
      for(let i=0;i<36;i++){
        const a=pick(b*2)-b
        const top=y+pick(b*.6)+Math.abs(a)*.32
        rect(x+a,top,2+pick(6),4+pick(4),random()<.5?color:far)
        rect(x+a,top,3,1,light+'aa')
      }
    }
  }
  ridge(149,41,far)
  ridge(160,34,mid)
  for(const [level,color] of [mid,near].entries()){
    for(let x=-5;x<w;){
      const size=7+pick(13),edge=Math.abs(2*x/w-1)
      const y=horizon-10-pick(22)-Math.floor(edge**3*43)+level*9
      if(land===0)tower(x,y,size,color)
      if(land===1&&random()<.54)mesa(x,y,size,color)
      if(land>=2)tree(x,y,Math.min(size,(horizon-y)/2),color)
      x+=land===2?3+pick(6):size+pick(9)
    }
  }
  ridge(horizon,14,near)
  // Mirror the skyline one scanline at a time, breaking it into ripples.
  gradient(horizon,h,sky,night,'#04071e')
  for(let y=1;y<h-horizon;y++){
    g.globalAlpha=.6*(1-y/(h-horizon))
    g.drawImage(canvas,0,horizon-1-y,w,1,pick(2+y*.18)-Math.floor(1+y*.09),horizon+y,w,1)
    g.globalAlpha=1
    rect(pick(w),horizon+y,1+pick(13),1,light+'36')
    rect(cx+pick(24)-14,horizon+y,1+pick(13),1,moon+'58')
  }
  gradient(0,h,'#04052336','#05032605','#080a2b36','#03051a90')
  return canvas
}
