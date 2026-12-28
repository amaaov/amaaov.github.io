export const templates=["Rectangle","Hat","Shirt","Jacket","Hoodie","Pants","Socks"];

// A one-cell border keeps the silhouette legible against patterned fabric.
// The normalized half-width x mirrors sleeves, legs and the two socks.
function region(name,x,y) {
  if(y<0 || y>1 || x>1) return 0;
  if(name==="Hat") {
    if(y<.24) return Math.hypot(x,(y-.13)*1.6)<.2?2:0;
    if(y<.77) return (x/.84)**2+((y-.77)/.54)**2<1?1:0;
    return x<.93?2:0;
  }
  if(name==="Socks") {
    const toe=Math.hypot((x-.69)/.29,(y-.85)/.15);
    if(x<.11 || (y<.69 && x>.56) || (x>.69 && toe>1)) return 0;
    if(y<.13 || x>.72 || (y>.8 && x<.3)) return 2;
    return 1;
  }
  if(name==="Pants") {
    if(x>.72+.14*y || (y>.34 && x<.05+.26*(y-.34))) return 0;
    return y<.1 || y>.93?2:1;
  }
  const hood=name==="Hoodie",short=name==="Shirt";
  if(hood && y<.24) {
    const r=Math.hypot(x/.37,(y-.21)/.21);
    return r>1?0:r<.68?2:1;
  }
  if(hood) y=(y-.24)/.76;
  const neck=Math.hypot(x/.25,y/.155);
  if(!hood && neck<1) return 0;
  if(y<.2*Math.max(0,x-.25)) return 0;
  if(x>.57) {
    const end=short?.44:.91;
    if(y>end || x>.77+(short?.64:.29)*(y-.1) || (y>.33 && x<.57+.32*(y-.33))) return 0;
    return y>end-.07?2:1;
  }
  if(y>.92 || (!hood && neck<1.32)) return 2;
  if(name==="Jacket" && (x<.045 || (y>.55 && y<.74 && Math.abs(x-.42+(y-.55)*.7)<.04))) return 2;
  if(hood && ((x<.33 && y>.56 && y<.8 && x<.15+(y-.56)) || (y<.27 && Math.abs(x-.12)<.025))) return 2;
  return 1;
}

// 0 leaves the lower layer visible, 1 takes the pattern, 2 takes the trim.
export function garmentMask(name,w,h) {
  if(!name || name==="Rectangle") return;
  const mask=new Uint8Array(w*h);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++)
    mask[j*w+i]=region(name,Math.abs((2*i+1)/w-1),(j+.5)/h);
  for(let i=0;i<mask.length;i++) {
    if(mask[i] && (!(i%w) || (i+1)%w===0 || !mask[i-1] || !mask[i+1] || !mask[i-w] || !mask[i+w]))
      mask[i]=2;
  }
  return mask;
}
