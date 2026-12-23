
const paths={
  save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
  book:'<path d="M12 5Q8 2 2 4v15q5-2 10 1 5-3 10-1V4Q16 2 12 5v15"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2.3 8"/>',
  shuffle:'<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2.5 0 4.5-3m5-6Q16 6 18 6h3m-3-3 3 3-3 3"/>',
  sliders:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.3"/><circle cx="16" cy="17" r="2.3"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  prev:'<path d="m6 9 6 6 6-6"/>',
  play:'<path d="m6 4 14 8-14 8Z" fill="currentColor"/>',
  pause:'<path d="M7 5v14m10-14v14" stroke-width="4"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2.3"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4q0 1 1 1h14q1 0 1-1v-4"/>',
  math:'<path d="M20 6V3H4l9 9-9 9h16v-3"/>',
  x:'<path d="m5 5 14 14m0-14L5 19"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>'
}
function svg(key) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`
}
function icon(key){return `<i data-icon="${key}">${svg(key)}</i>`}
function drawIcons(){
  document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon))
  $('logo').innerHTML=Array.from({length:6},(_,i)=>`<ellipse rx="8.3" ry="19.6" transform="rotate(${i*30})" fill="none" stroke="${['#cfb0ff','#bfa1ff','#b092ff','#beabff','#d7bdff','#c298ff'][i]}" stroke-width="1.55"/>`).join('')
}

