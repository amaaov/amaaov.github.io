// One bit per held ball, in release order A, B, C. The selected bit is
// cleared before either completion is considered.
function observe(word, ticks, hole, capacity) {
  const releases = Array.from(word, (h, i) => h === '5' ? 2 * i : -1).filter(t => t >= 0)
  const slot = Math.floor(hole / 3)
  const bit = 4 >> (hole % 3)
  const masks = Array.from({length: 10}, (_, i) =>
    releases.reduce((mask, release, j) => {
      const remaining = (release - i + 10) % 10
      return remaining && remaining <= ticks ? mask | (4 >> j) : mask
    }, 0))
  masks[slot] &= ~bit
  const variants = [masks]
  if (capacity === 3 || (masks[slot] | bit) !== 7) {
    variants.push(masks.with(slot, masks[slot] | bit))
  }
  const signs = variants.map(v => v.map(m => m !== 0 && m !== 7))
  const totals = signs.map(v => v.filter(Boolean).length)
  return {masks, variants, signs, min: Math.min(...totals), max: Math.max(...totals)}
}

function compare(a, b) {
  const rotationsMatch = (x, y) => y.some((_, k) => x.every((v, i) => v === y[(i + k) % y.length]))
  const sequence = !a.signs.some(x => b.signs.some(y => rotationsMatch(x, y)))
  const permutations = [[1,2,4],[1,4,2],[2,1,4],[2,4,1],[4,1,2],[4,2,1]]
  const channels = sequence || !b.variants.some(y => permutations.some(([c, d, e]) => {
    const renamed = y.map(v => (v & 1 ? c : 0) | (v & 2 ? d : 0) | (v & 4 ? e : 0))
    return a.variants.some(x => rotationsMatch(x, renamed))
  }))
  return {ordered: a.max < b.min, sequence, channels}
}

if (typeof module !== 'undefined') module.exports = {observe, compare}
