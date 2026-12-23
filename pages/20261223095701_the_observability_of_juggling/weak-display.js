const experiment = document.querySelector('#trials')
const record = JSON.parse(document.querySelector('#trials-data').textContent)
const condition = experiment.querySelector('#condition')
const cycles = experiment.querySelector('#cycles')
const answers = experiment.querySelector('output')
const format = value => value.toLocaleString('en-US')
const methods = {lags:'Two delays', template:'Fixed template', search:'Phase search'}

function compareTrials() {
  const key = condition.value
  const trials = record.results.filter(row => row.cycles === Number(cycles.value))
  const blocks = trials.map(row => {
    const counts = row.decisions[key]
    const [a,open,b] = counts
    const block = document.createElement('span')
    const label = document.createElement('strong')
    const bar = document.createElement('span')
    const description = document.createElement('span')
    label.textContent = methods[row.method]
    bar.className = 'distribution'
    bar.setAttribute('aria-hidden','true')
    for (const n of counts) {
      const part = document.createElement('i')
      part.style.width = (100*n/record.trialsPerCondition)+'%'
      bar.append(part)
    }
    const result = key.startsWith('blank') ? format(a+b)+' false calls'
      : format(key.startsWith('55500') ? a : b)+' correct'
    description.textContent = '55500 × '+format(a)+' · Open × '+format(open)+' · 50505 × '+format(b)
    block.append(label,' · '+result,bar,description)
    return block
  })
  answers.replaceChildren(...blocks)
}
condition.onchange = cycles.onchange = compareTrials
compareTrials()
experiment.hidden = false
