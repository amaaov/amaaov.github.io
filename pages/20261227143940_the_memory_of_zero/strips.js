'use strict'

const panel = document.querySelector('#experiment')
const $ = id => document.getElementById(id)
const controls = $('controls')
controls.replaceWith(controls.content)
const spacing = $('spacing')
const residual = $('residual')
const length = 10
let mode, result, start, difference

function row(title, cells) {
  const tr = document.createElement('tr')
  const heading = document.createElement('th')
  heading.scope = 'row'
  heading.textContent = title
  tr.append(heading)
  for (const cell of cells) tr.append(cell)
  return tr
}

function draw(at) {
  const {ticks, merge} = result
  start = Math.max(0, Math.min(at, ticks.length-length))
  const times = Array.from({length}, (_,i) => start+i)
  const labels = times.map(t => {
    const th = document.createElement('th')
    th.scope = 'col'
    th.textContent = t
    return th
  })
  const rows = [row('Tick', labels)]
  for (const [bit, title] of [[1,'Ready'],[2,'Carried']]) {
    const cells = times.map(t => {
      const td = document.createElement('td')
      const mark = document.createElement('span')
      const caught = ticks[t] & bit
      const gap = !available(mode, t)
      mark.className = caught ? 'catch' : gap ? 'gap' : 'rest'
      mark.textContent = caught ? 'Catch' : gap ? 'Closed' : 'Recovering'
      td.setAttribute('aria-label', mark.textContent)
      td.append(mark)
      if (t === merge) td.className = 'join'
      return td
    })
    rows.push(row(title, cells))
  }
  if ($('show-left').checked) {
    for (const [i, title] of ['Ready left', 'Carried left'].entries()) {
      rows.push(row(title, times.map(t => {
        const td = document.createElement('td')
        td.textContent = result.recovery[i][t]
        return td
      })))
    }
  }
  $('marks').replaceChildren(...rows)
  const counts = [1,2].map(bit=>ticks.slice(0,start+length).filter(value=>value & bit).length)
  $('counts').textContent = 'Catches through tick ' + times.at(-1) + ' · Ready ' + counts[0] + ' · Carried ' + counts[1]
  $('earlier').disabled = start === 0
  $('later').disabled = start + length === ticks.length
}

function update() {
  const s = spacing.valueAsNumber
  residual.max = s-1
  residual.disabled = s===1
  const r = residual.valueAsNumber
  $('distance').textContent = s
  $('left').textContent = r
  result = compare(s, r, mode)
  const {merge, calendars, ticks} = result
  difference = merge===null ? -1 : ticks.findLastIndex(t => t===1 || t===2)
  $('meeting').disabled = merge===null || merge===0
  $('difference').disabled = difference<0
  $('verdict').textContent = merge===null ? 'The clocks stay apart.' :
    merge===0 ? 'The clocks start together.' : 'The clocks meet at tick ' + merge + '.'
  $('tails').textContent = s===1 ? 'Only one starting state is possible.' : 'Across all ' + s + ' possible starts, ' +
    (calendars===1 ? 'one rhythm survives.' : calendars+' distinct rhythms survive.')
  $('schedule').textContent = mode==='cycle' ? 'Thirty open ticks, then one closed tick. Repeat.' :
    mode==='skip' ? 'Only tick 0 is closed.' : 'Every tick is open.'
  draw(0)
}

const examples = panel.querySelectorAll('[data-mode]')
function preset(button) {
  mode = button.dataset.mode
  for (const other of examples) other.setAttribute('aria-pressed', other===button)
  spacing.value = mode==='cycle' ? 30 : 2
  residual.max = spacing.valueAsNumber-1
  residual.value = residual.max
  update()
}
for (const button of examples) button.onclick = () => preset(button)
spacing.oninput = residual.oninput = update
$('show-left').onchange = () => draw(start)
$('earlier').onclick = () => draw(start-length)
$('later').onclick = () => draw(start+length)
$('difference').onclick = () => draw(difference-4)
$('meeting').onclick = () => draw(result.merge-4)
function followExample() {
  if (location.hash === '#long-example') {
    preset(examples[2])
    $('show-left').checked = true
    draw(difference-4)
  } else if (location.hash === '#experiment') preset(examples[0])
}
preset(examples[0])
followExample()
window.addEventListener('hashchange', followExample)
