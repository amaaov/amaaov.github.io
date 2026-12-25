// One character per half-open tick, one nonempty row per labelled prop.
const range = n => Array.from({length:n}, (_,i) => i)

export const paired = [
  ['01000000','11110000','00011110','11111011'],
  ['00000010','11110000','01111000','11011111']
]

export function arcs(period, starts, duration) {
  return starts.map(start => range(period).map(t =>
    Number((t-start+period)%period < duration)).join(''))
}

export function counts(rows) {
  return range(rows[0].length).map(t => rows.reduce((q,row) => q+Number(row[t]), 0))
}

export function windows(rows, label, k=1) {
  return counts(rows).map((q,t) => {
    const other = q-Number(rows[label][t])
    return k<=other && other<rows.length-k
  })
}

// At spread d, translations can sample ticks i through i+d inclusive.
// Integer boundaries make this a test of every intermediate real spread too.
export function radius(rows, k=1) {
  const period = rows[0].length
  let best = Infinity
  for (let i=0; i<period; i++) {
    const fixed = rows.map(row => row[i])
    for (let d=0; d<period; d++) {
      let held=0, free=0
      rows.forEach((row,j) => {
        if (row[(i+d)%period]!==fixed[j]) fixed[j]=null
        if (fixed[j]==='1') held++
        if (fixed[j]==='0') free++
      })
      if (Math.min(held,free)<k) {
        if (!d) return null
        // To touch both extreme ticks the spread must strictly exceed d-1.
        best = Math.min(best, (d-1)/2)
        break
      }
    }
  }
  return best
}

// Sorted starts, one arc per label, 0 < duration < period.
export function gapRadius(period, starts, duration, k=1) {
  const cycle = starts.concat(starts.map(s => s+period))
  const gap = Math.max(...starts.map((s,i) => cycle[i+k]-s))
  const slack = Math.min(duration,period-duration)-gap
  return slack<0 ? null : slack/2
}

function gaps(row) {
  const events = range(row.length).filter(i => row[i]!==row.at(i-1))
  return events.map((t,i) => t-events.at(i-1)+(i===0 ? row.length : 0))
}

// Only for isolated changes confined to two adjacent central counts.
// Forget the phase of each row before comparing its gaps with the count gaps.
export function recoveredRadius(rows) {
  const excess = Array(rows[0].length+1).fill(0)
  for (const gap of gaps(counts(rows))) excess[gap]++
  for (const row of rows) for (const gap of gaps(row)) excess[gap]--
  const first = excess.findIndex(x => x>0)
  return first<0 ? Infinity : first/2
}
