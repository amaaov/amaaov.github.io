const experiment = document.querySelector('#experiment')
const dwell = experiment.querySelector('select')
const limit = experiment.querySelector('input')
const strips = [...experiment.querySelectorAll('.strip')]
const output = experiment.querySelector('output')
const holes = [12, 12]

function draw(strip, hole, take) {
  strip.querySelectorAll('button').forEach(button => {
    const i = Number(button.value)
    const held = (take.masks[Math.floor(i/3)] & (4 >> (i%3))) !== 0
    const state = i === hole ? 'unknown' : held ? 'held' : 'free'
    button.textContent = {unknown:'?', held:'●', free:'·'}[state]
    button.dataset.state = state
    button.setAttribute('aria-pressed', String(i === hole))
    button.setAttribute('aria-description', state)
  })
  strip.querySelectorAll('.sound span').forEach((cell,j) => {
    const values = take.signs.map(v => v[j])
    const certain = values.every(v => v === values[0])
    cell.textContent = certain ? (values[0] ? '━' : '·') : '?'
    cell.setAttribute('aria-label', certain ? (values[0] ? 'Mixed' : 'Rest') : 'Unknown')
  })
}

function update() {
  const traces = strips.map((strip,i) => {
    const take = observe(strip.dataset.word, Number(dwell.value), holes[i], limit.checked ? 2 : 3)
    draw(strip, holes[i], take)
    return take
  })
  const {ordered,sequence,channels} = compare(...traces)
  const totals = traces.map(t => t.min === t.max ? t.min : t.min+'–'+t.max)
  output.textContent = 'Mixed half-beats, '+totals.join(' and ')+'. ' +
    (ordered ? 'The first is shorter. ' : 'The totals can coincide. ') +
    (sequence ? 'Different rhythms. ' : 'Rhythms could match. ') +
    (channels ? 'Ball histories differ.' : 'Ball histories could match.')
}

for(const [i,strip] of strips.entries()){
  for(const [j,label] of ['','A','B','C','Mix'].entries()){
    const line = document.createElement('div')
    if(j === 4) line.className = 'sound'
    line.append(document.createElement('b'))
    line.firstChild.textContent = label
    for(let k=0;k<10;k++){
      if(j === 0 || j === 4){
        const cell = document.createElement('span')
        if(!j) cell.textContent = k+1
        line.append(cell)
        continue
      }
      const button = document.createElement('button')
      button.type = 'button'
      button.value = 3*k+j-1
      button.setAttribute('aria-label', strip.dataset.word+', '+label+', half-beat '+(k+1))
      button.onclick = () => {
        holes[i] = Number(button.value)
        update()
      }
      line.append(button)
    }
    strip.append(line)
  }
}
dwell.onchange = limit.onchange = update
experiment.querySelector('#reset').onclick = () => {
  dwell.value = '3'
  limit.checked = false
  holes.fill(12)
  update()
}
update()
experiment.hidden = false
