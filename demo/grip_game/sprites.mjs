export function sprite(w,h,paint) {
  const img = document.createElement('canvas')
  img.width=w;img.height=h
  const c=img.getContext('2d')
  const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  paint(rect)
  return img
}

function jewel(shape,palette){
  function inside(x,y){
    const a=Math.abs(x),b=Math.abs(y)
    if(shape===0)return a+b*.82<=7.3
    if(shape===1)return Math.hypot(x,y)<=6.4+2.3*Math.cos(5*Math.atan2(x,-y))
    if(shape===2)return (a-3.6)**2+(y+3)**2<19||b<8&&a+.86*y<6.9&&y>=-2
    if(shape===3)return a<=7&&b+a*.51<=8
    return a*a+b*b<=64&&a*a+b*b>9
  }
  return sprite(18,18,r=>{
    for(let i=0;i<18;i++)for(let j=0;j<18;j++){
      const x=i-8.5,y=j-8.5
      if(!inside(x,y))continue
      const shade=y<-3?5:y>3?2:x<0?4:3
      const bevel=!inside(x-1,y)||!inside(x,y-1)?6:!inside(x+1,y)||!inside(x,y+1)?1:shade
      const facet=Math.abs(x+y*.6+2)<.8&&y<1?6:bevel
      r(i,j,1,1,palette[facet])
    }
    for(let i=0;i<18;i++)for(let j=0;j<18;j++){
      const x=i-8.5,y=j-8.5
      if(!inside(x,y)&&(inside(x+1,y)||inside(x-1,y)||inside(x,y+1)||inside(x,y-1)))r(i,j,1,1,palette[0])
    }
    r(4,4,4,1,'#fff');r(5,3,1,4,'#fff')
  })
}

function platform(style,color){
  const [ink,shade,base,glow,bright,shine]=color
  return sprite(50,16,r=>{
    const twin=(x,y,w,h,c)=>{r(x,y,w,h,c);r(50-x-w,y,w,h,c)}
    if(style===0){
      for(let j=0;j<6;j++){
        twin(1+j*3,3+j*2,9,3,ink)
        twin(2+j*3,3+j*2,7,2,j%2?base:bright)
      }
    }else if(style===1){
      for(let j=0;j<5;j++){
        const x=2+j*5
        twin(x,3,5,4+j*2,ink)
        twin(x+1,4,3,3+j*2,j%2?base:glow)
        twin(x+1,5,1,3+j*2,shine)
      }
    }else if(style===2){
      twin(2,1,11,11,ink);twin(3,3,9,6,base)
      twin(5,3,4,1,shine);twin(4,9,7,2,bright)
      twin(6,11,3,4,glow);twin(7,11,1,3,shine)
      r(14,6,22,3,base);r(18,9,14,2,glow)
    }else{
      for(let j=0;j<10;j++){
        twin(1+j,2+j,6+j,2,ink)
        twin(2+j,2+j,4+j,1,j<5?bright:glow)
        twin(11+j,4+j,4,1,bright)
      }
    }
    r(4,0,42,6,ink);r(5,1,40,4,shade);r(6,1,38,2,bright)
    r(8,1,34,1,shine);twin(6,4,12,1,glow)
    for(let i=-5;i<=5;i++){
      const d=5-Math.abs(i)
      r(25-d,8+i,2*d+1,1,ink)
      if(d)r(26-d,8+i,2*d-1,1,i<0?bright:glow)
    }
    r(24,7,3,3,shine)
  })
}

function colors(hue){
  return [9,24,39,51,65,79,94].map(l=>'hsl('+hue+' 92% '+l+'%)')
}
export function design({shape,pad,hue}){
  const palettes=Array.from({length:7},(_,i)=>colors((hue+154*i)%360))
  const states=[colors(175+hue*.38),colors(43),colors(149),colors(352)]
  return {palettes,inks:palettes.map(p=>p[5]),balls:palettes.map(p=>jewel(shape,p)),
    plates:states.map(p=>platform(pad,p)),lights:states.map(p=>p[4])}
}
