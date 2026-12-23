// The interpolated winding changes the curvature, leaving the slot endpoints fixed.
// No path in this polar drawing is a simulated ballistic flight.
function rose(s, mini=false, standalone=false) {
  const r=159, n=s.length, tau=2*Math.PI
  const p=(angle,rad)=>[Math.sin(angle)*rad,-Math.cos(angle)*rad]
  const xy=([x,y])=>x.toFixed(2)+' '+y.toFixed(2)
  const id=`ink-${s}-${mini?'m':'f'}`
  const palettes=[
    ['#ffcc6c','#ff8465','#ff549d','#cc7cff','#9276ff','#80b8ff'],
    ['#8df1ec','#67d1ff','#789bff','#bb7fff','#ed93ff'],
    ['#ffca73','#ff916e','#f568b1','#cf87ff','#ad94ff'],
    ['#c5bbff','#ae7aff','#818fff','#5bdeea','#78efc4']
  ]
  const inks=palettes[s==='72227'?0:(s.length+Number(s[0])+Number(s.at(-1))+Number(s[1]||0))%4]
  const grad=`<defs><linearGradient gradientUnits="userSpaceOnUse" id="${id}" x1="88" x2="-95" y1="-148" y2="155">${inks.map((ink,i)=>`<stop offset="${i/(inks.length-1)}" stop-color="${ink}"/>`).join('')}</linearGradient></defs>`
  let paths='', nodes='', ring=''
  for(let i=0;i<n;i++) {
    const h=Number(s[i]), a=tau*i/n, d=tau*(h%n)/n
    const bands=mini?8:n>9?15:24
    let path=''
    if(h) for(let j=0;j<bands;j++) {
      const t=j/(bands-1), steps=mini?34:88
      // An extra turn around the clock produces a broader ribbon.
      const u=(d===0?.37:.56)+(.117+.016*h)*t
      path+='M'+xy(p(a,r))
      for(let l=1;l<=steps;l++){
        const z=l/steps, f=a+d*z
        const [x,y]=p(f,r*(1-u)),[x2,y2]=p(f-tau*z,r*u)
        path+='L'+xy([x+x2,y+y2])
      }
    }
    if(path)paths+=`<path class="ribbon" data-beat="${i}" d="${path}"/>`
    if(!mini) {
      const [x,y]=p(a,r+32),[x2,y2]=p(a,r)
      nodes+=`<g transform="translate(${x2} ${y2})" data-tick="${i}"><circle class="pulse" opacity="0" r="13" stroke="white" fill="#ffffff38"/><circle r="5" stroke="#15151f" stroke-width="1.7" fill="${h?'#fff':'#686779'}"/><text x="${x-x2}" y="${y-y2+6.6}" fill="#f3edff" text-anchor="middle" font-family="sans-serif" font-size="20">${h}</text></g>`
    }
  }
  if(!mini) {
    for(const rr of [52,105,159])ring+=`<circle r="${rr}" stroke="#494557" stroke-width=".75" ${rr<159?'stroke-dasharray="2 5"':''} fill="none"/>`
    for(let i=0;i<120;i++) {
      ring+=`<path d="M${xy(p(i*tau/120,167))}L${xy(p(i*tau/120,i%5?170:174))}" stroke="${i%5?'#444251':'#777285'}" stroke-width="1"/>`
    }
    ring+='<path d="M-5 0H5M0 -5V5" stroke="#827899" stroke-width="1.2"/>'
  }
  const box=mini?'-175 -175 350 350':standalone?'-245 -242 490 525':'-207 -207 414 414'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${mini?'aria-hidden="true"':`role="img" aria-label="Landing diagram for ${s}, read clockwise from the top"`}>
    ${standalone?`<rect x="-245" y="-242" width="490" height="525" fill="#121118"/><text x="0" y="235" fill="#f7f4ff" text-anchor="middle" font-family="sans-serif" font-size="25">${s}</text><text x="0" y="260" fill="#bcb3cb" text-anchor="middle" font-family="sans-serif" font-size="13">Holding Numerology</text>`:''}
    ${grad}${ring}<g stroke="url(#${id})" stroke-width="${mini?3.5:1}" fill="none" stroke-opacity="${mini?.95:.85}" stroke-linejoin="round">${paths}</g><g class="ticks">${nodes}</g></svg>`
}
