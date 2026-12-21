// Inputs are valid decimal siteswaps. A one is in flight for half a beat.
export function boundaries(word) {
  let exchanges = 0, pairs = 0;
  const n = word.length;
  for (let j = 0; j < n; j++) {
    const next = word[(j + 1) % n];
    if (word[j] > "2" && word[(j + n - 1) % n] !== "2" && next !== "0") exchanges++;
    if (word[j] === "1" && next !== "1" && word[(j + 2) % n] !== "0") pairs++;
  }
  return [exchanges, pairs];
}

export function eventCounts(word, dwellQuarters) {
  const events = new Set();
  for (let j = 0; j < word.length; j++) {
    const height = Number(word[j]);
    if (height === 0 || height === 2) continue;
    const dwell = height === 1 ? 20 : Math.round(10 * dwellQuarters);
    events.add(40 * j);
    events.add((40 * (j + height) - dwell) % (40 * word.length));
  }
  return events.size;
}

export function reverseTime(word) {
  const n = word.length;
  const reversed = Array(n);
  for (let j = 0; j < n; j++) {
    const landing = (j + Number(word[j])) % n;
    reversed[(n - landing) % n] = word[j];
  }
  return reversed.join("");
}

// D = 1.6. Compare unwrapped flight length to the next cyclic event gap,
// since the same written slot can carry a different ball on the next pass.
export function immediateReturns(word, early) {
  const flights = [];
  for (let j = 0; j < word.length; j++) {
    const height = Number(word[j]);
    if (height === 0 || height === 2) continue;
    const release = 10 * j - (early && height === 1 ? 9 : 0);
    const capture = 10 * (j + height) - (!early && height === 1 ? 5 : 16);
    flights.push([release, capture]);
  }
  const cycle = 10 * word.length;
  const phase = t => (t + cycle) % cycle;
  const events = flights.flat().map(phase).sort((a, b) => a - b);
  return flights.filter(([release, capture]) => {
    const i = events.indexOf(phase(release));
    const next = events[i + 1] ?? events[0] + cycle;
    return capture - release === next - events[i];
  }).length;
}
