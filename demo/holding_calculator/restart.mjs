// Q89 and Q91. The opportunity clock has a gap at tick zero of each period.
// A repeated ready phase determines every subsequent decision.
export function calendar(period, spacing, residual) {
  if (![period, spacing, residual].every(Number.isSafeInteger) || period < 2 || spacing < 1 || residual < 0 || residual >= spacing) {
    throw new RangeError("Expected a period of at least two ticks and a residual below the positive catch spacing.");
  }
  const seen = new Map();
  const waits = [];
  const catches = [];
  let tick = residual;
  while (!seen.has(tick % period)) {
    const phase = tick % period;
    seen.set(phase, { tick, caught: catches.length, waited: waits.length });
    if (phase === 0) {
      waits.push(tick++);
    } else {
      catches.push(tick);
      tick += spacing;
    }
  }
  const start = seen.get(tick % period);
  const duration = tick - start.tick;
  const count = catches.length - start.caught;
  const cycle = catches.slice(start.caught);
  // Extend a short cycle for the side-by-side preview.
  for (let i = 0; catches.length < 6; i++) {
    catches.push(cycle[i % count] + duration * (1 + Math.floor(i / count)));
  }
  return {
    first: catches.slice(0, 6), wait: waits[0], repeats: waits.length > start.waited,
    count, duration,
  };
}
