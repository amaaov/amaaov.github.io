export const shape={basis:"Circle",detail:100,coverage:55,repeat:1,grain:100,mask:false};
export const primitives=["Circle","Square","Triangle","Stripe","Diamond","Solid"];

// Positive inside the base shape. Moving the contour also works on binary charts.
export function margin(name,x,y,width) {
  switch(name) {
    case "Circle":return width-Math.hypot(x,y);
    case "Square":return width-Math.max(Math.abs(x),Math.abs(y));
    case "Triangle":return Math.min(width-y,(y+width)/2-Math.abs(x));
    case "Stripe":return width-Math.abs(y);
    case "Diamond":return width-Math.abs(x)-Math.abs(y);
    case "Solid":return 1;
  }
}
const mod=x=>x-Math.floor(x);
const dist=x=>Math.abs(mod(x)-.5);
const parity=(x,y)=>(Math.floor(x)+Math.floor(y))&1;

function snow(x,y,w) {
  const a=Math.abs(Math.floor(mod(x)*12)-5.5),b=Math.abs(Math.floor(mod(y)*12)-5.5);
  const u=Math.min(a,b),v=Math.max(a,b);
  return Number((u===.5 && v<5)||(u===v && v<3+2*w)||(u===1.5 && v===3.5)||(u===4.5 && v===4.5));
}

export const repeats={
  "Snow stars":snow,
  "Honeycomb":(x,y,w)=>{
    const v=y/Math.sqrt(3);
    const hex=(a,b)=>Math.max(a/0.5,a+3*b);
    return Number(Math.min(hex(dist(x),dist(v)),hex(dist(x+.5),dist(v+.5)))>1-w*.32);
  },
  "Truchet paths":(x,y,w)=>{
    const a=mod(x),b=parity(x,y)?mod(y):1-mod(y);
    return Number(Math.abs(Math.min(Math.hypot(a,b),Math.hypot(1-a,1-b))-.5)<w*.23);
  },
  "Pine forest":(x,y,w)=>{
    const a=dist(x+Math.floor(y)*.5),b=mod(y);
    return Number(b>.08 && (b<.8?a<(b-.08)*w*(1-.38*mod(4*b)):a<.1*w && b<.94));
  },
  "Fish scales":(x,y,w)=>{
    const row=Math.floor(2*y);
    for(const i of [row,row-1]) {
      const r=Math.hypot(dist(x+.5*i),y-.5*i);
      if(Math.abs(r-.5)<.1*w) return 1;
    }
    return 0;
  },
  "Pinwheels":(x,y,w)=>{
    const a=mod(x)-.5,b=mod(y)-.5;
    return Number(a*b>0?Math.abs(a)<Math.abs(b)*w*2:Math.abs(b)<Math.abs(a)*w*2);
  },
  "Polka dots":(x,y,w)=>Number(Math.hypot(dist(x+.5*Math.floor(y)),dist(y))<w*.48),
  "Herringbone":(x,y,w)=>Number(mod(3*y+dist(x)*2)<w)
};
