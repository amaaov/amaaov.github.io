const paths = {
  dice:'M3 1h10v1h2v12h-2v1H3v-1H1V2h2zm1 3v2h2V4zm6 0v2h2V4zM7 7v2h2V7zm-3 3v2h2v-2zm6 0v2h2v-2z',
  music:'M5 3h4V2h4V1h3v11h-1v1h-1v1h-3v-1h-1v-3h1V9h3V5h-3v1H7v7H6v1H5v1H1v-1H0v-3h1v-1h4z',
  mix:'M2 1h2v3H2zM0 5h6v3H0zM2 9h2v6H2zM7 1h2v7H7zM5 9h6v3H5zM7 13h2v2H7zM12 1h2v1h-2zM10 3h6v3h-6zM12 7h2v8h-2z',
  sound:'M0 6h3V5h2V3h2V2h2v12H7v-1H5v-2H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h2v2h1v2h1v4h-1v2h-1v2h-2v-2h1v-2h1V6h-1V4h-1z',
  mute:'M0 6h3V5h2V3h2V2h2v12H7v-1H5v-2H3v-1H0zM10 5h2v1h2V5h2v2h-2v2h2v2h-2v-1h-2v1h-2V9h2V7h-2z',
  tour:'M0 0h6v2h4V0h6v6h-2v4h2v6h-6v-2H6v2H0v-6h2V6H0zM2 2v2h2V2zm10 0v2h2V2zM6 4v2H4v4h2v2h4v-2h2V6h-2V4zM2 12v2h2v-2zm10 0v2h2v-2z',
  gear:'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  expand:'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
  shrink:'M1 5h4V1h2v6H1zm8-4h2v4h4v2H9zM1 9h6v6H5v-4H1zm8 0h6v2h-4v4H9z',
  pause:'M3 2h4v12H3zm6 0h4v12H9z',
  play:'M3 1h2v1h2v2h2v1h2v1h2v1h1v2h-1v1h-2v1H9v1H7v2H5v1H3z',
  next:'M5 2h3v2h2v2h2v4h-2v2H8v2H5v-3h2V9h2V7H7V5H5z',
  prev:'M11 2H8v2H6v2H4v4h2v2h2v2h3v-3H9V9H7V7h2V5h2z',
  close:'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
  tempo:'M5 1h4v2H7v2H6v3H5v3H4v2h8v-2h-1V8h2v3h1v2h1v2H1v-2h1v-3h1V7h1V4h1zM7 10V8h2V6h1V4h1V2h2v2h-1v2h-1v2h-1v2H9v1H7zM13 1h2v3h-2z',
  help:'M4 0h8v1h2v1h1v2h1v8h-1v2h-1v1h-2v1H4v-1H2v-1H1v-2H0V4h1V2h1V1h2zm1 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2zM6 4h4v1h1v3h-1v1H9v1H7V8h1V7h1V6H7v1H5V5h1zm1 7h2v2H7z',
  lab:'M1 8h2v7H1zm4-5h2v12H5zm4 3h2v9H9zm4-5h2v14h-2z',
  check:'M0 7h3v2h2v2h1V9h2V7h2V5h2V3h3v3h-2v2h-2v2H9v2H7v2H4v-2H2v-2H0z',
  star:'M7 0h2v2h1v3h6v2h-2v2h-2v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H2V7H0V5h6V2h1z',
  sparkle:'M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z',
  down:'M2 5h12v2h-2v2h-2v2H6V9H4V7H2z'
}
export function icon(name){
  return '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="'+paths[name]+'"/></svg>'
}
export function heart(on){
  return `<svg aria-hidden="true" viewBox="0 0 15 14" class="heart${on?'':' gone'}" shape-rendering="crispEdges">
  <path fill="#080d27" d="M2 0h4v1h1v1h1V1h1V0h4v1h1v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V7H0V2h1V1h1z"/>
  <path fill="${on?'#b11c42':'#395277'}" d="M2 1h4v1h1v1h1V2h1V1h4v1h1v5h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v-1H6v-1H5v-1H4V9H3V8H2V7H1V2h1z"/>
  ${on?'<path fill="#ff4356" d="M2 1h4v1h1v1h1V2h1V1h4v5h-1v1h-1v1h-1v1H9v1H8v1H6v-1H5V9H4V8H3V7H2V6H1V2h1z"/><path fill="#ff9b94" d="M2 1h4v1H3v1H2v2H1V2h1zM9 1h4v1H9z"/><path fill="#fff3cd" d="M3 2h2v1H4v1H2V3h1z"/>':''}
  </svg>`
}

// A hand-lettered game mark on a nine-pixel cap height.
const face = {
 G:["0111110","1111111","1100011","1100000","1101111","1100111","1100011","1111111","0111110"],
 R:["1111110","1111111","1100011","1100011","1111110","1111100","1101110","1100111","1100011"],
 I:["1111","1111","0110","0110","0110","0110","0110","1111","1111"],
 P:["1111110","1111111","1100011","1100011","1111111","1111110","1100000","1100000","1100000"],
 A:["0011100","0111110","1110111","1100011","1100011","1111111","1111111","1100011","1100011"],
 L:["110000","110000","110000","110000","110000","110000","110000","111111","111111"],
 E:["111111","111111","110000","110000","111110","111110","110000","111111","111111"],
 B:["1111110","1111111","1100011","1100011","1111110","1100111","1100011","1111111","1111110"]
}
export function logo(){
  let x=1
  const ds=['','']
  for(const [i,c] of [...'GRIP ALGEBRA'].entries()) {
    if(c===' '){x+=2.6;continue}
    face[c].forEach((row,y)=>{
      for(const run of row.matchAll(/1+/g)) ds[+(i>4)]+='M'+(x+run.index)+' '+(y+1)+'h'+run[0].length+'v1h-'+run[0].length+'z'
    })
    x+=face[c][0].length+1
  }
  const layers=ds.map((d,i)=>`<path d="${d}" fill="${i?'#943e1b':'#284686'}" transform="translate(0 1.5)"/><path d="${d}" fill="${i?'#ea7520':'#71a3d8'}" transform="translate(0 .8)"/><path d="${d}" fill="url(#ink${i})"/>`).join('')
  return `<svg aria-hidden="true" class="logo" viewBox="0 0 ${x} 12.5" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="ink0" x2="0%" y2="100%" gradientUnits="userSpaceOnUse"><stop stop-color="#fffef0"/><stop offset="50%" stop-color="#fffef0"/><stop offset="50%" stop-color="#e4f6ff"/><stop offset="95%" stop-color="#bddcf6"/></linearGradient>
  <linearGradient id="ink1" x2="0%" y2="100%" gradientUnits="userSpaceOnUse"><stop stop-color="#fff5a9"/><stop offset="27%" stop-color="#ffdf61"/><stop offset="49%" stop-color="#ffd850"/><stop offset="49%" stop-color="#ffc335"/><stop offset="93%" stop-color="#ffa229"/></linearGradient>
  </defs><g stroke="#040c25" fill="#040c25" stroke-width="1.25"><path d="${ds.join('')}"/><path d="${ds.join('')}" transform="translate(0 1.5)"/></g>${layers}</svg>
  <i class="flare f1">${icon('sparkle')}</i><i class="flare f2">${icon('sparkle')}</i><i class="flare f3">${icon('sparkle')}</i><i class="flare f4">${icon('sparkle')}</i>`
}
