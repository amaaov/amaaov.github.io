// Q91 and Q92. Each run takes the first available catch after recovery.
// All histories use the same absolute origin. Even a gap consumes one tick.
function available(mode, t) {
  if (mode === 'cycle') return t % 31 !== 30
  return mode !== 'skip' || t !== 0
}

function compare(spacing, residual, mode) {
  if (!Number.isInteger(spacing) || spacing < 1 || spacing > 32 ||
      !Number.isInteger(residual) || residual < 0 || residual >= spacing ||
      !['open', 'skip', 'cycle'].includes(mode)) throw new RangeError('Invalid restart settings')

  // Open ticks permute the states. After a single skipped tick the
  // remaining states therefore persist. Periodic gaps use the Q92 bound.
  const deadline = mode === 'cycle' ? 31 * (spacing - 1) : 1
  const states = Array.from({length: spacing}, (_, i) => i)
  const ticks = []
  const recovery = [[], []]
  let merge = null
  let calendars
  for (let t = 0; t < deadline + 64; t++) {
    if (t === deadline) calendars = new Set(states).size
    if (merge === null && states[0] === states[residual]) merge = t
    recovery[0].push(states[0])
    recovery[1].push(states[residual])
    const open = available(mode, t)
    // Bits 1 and 2 mark catches in the fresh and carried runs.
    ticks.push(open ? Number(states[0] === 0) + 2 * Number(states[residual] === 0) : 0)
    for (let i = 0; i < spacing; i++) {
      if (states[i]) states[i]--
      else if (open) states[i] = spacing - 1
    }
  }
  return {ticks, merge, calendars, recovery}
}

if (typeof module !== 'undefined') module.exports = {compare, available}
