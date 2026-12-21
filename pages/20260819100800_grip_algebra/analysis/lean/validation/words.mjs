// Positive-ball decimal words. The occupancy formulas in analyse assume no ones.
export function* enumerate(maxLength, maximum, includeOnes = false) {
  function* extend(word, occupied, length) {
    if (word.length === length) {
      if (Number(word)) yield word;
      return;
    }
    for (let height = 0; height <= maximum; height++) {
      if (!includeOnes && height === 1) continue;
      const slot = 1 << ((word.length + height) % length);
      if (!(occupied & slot)) yield* extend(word + height, occupied | slot, length);
    }
  }
  for (let length = 1; length <= maxLength; length++) yield* extend("", 0, length);
}

export function isRepresentative(word) {
  const doubled = word + word;
  for (let offset = 1; offset < word.length; offset++) {
    if (doubled.slice(offset, offset + word.length) <= word) return false;
  }
  return true;
}

function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

export function analyse(word) {
  if (word.includes("1")) throw new RangeError("Choose a timing rule for ones");
  const size = word.length;
  const counts = [[], [], []];
  let exchanges = 0, releases = 0;
  let even = true, odd = true;
  for (let i = 0; i < size; i++) {
    const previous = word[(i + size - 1) % size];
    const next = word[(i + 1) % size];
    const second = word[(i + 2) % size];
    const hold = Number(word[i] === "2");
    counts[0].push(hold + Number(previous === "2"));
    counts[1].push(1 + hold - Number(next === "0"));
    counts[2].push(2 - Number(next === "0") - Number(second === "0"));
    if (word[i] > "2") {
      releases++;
      if (previous !== "2" && next !== "0") exchanges++;
    }
    if (!hold) {
      if (size % 2 || i % 2) odd = false;
      if (size % 2 || !(i % 2)) even = false;
    }
  }
  const fixed = Number(even) + Number(odd);
  return { counts, releases, exchanges, fixed, ...routeCycles(word) };
}

export function routeCycles(word) {
  const size = word.length;
  let period = 2, seen = 0, fixedByOrbit = 0;
  const orbits = [];
  for (let start = 0; start < size; start++) {
    let i = start, sum = 0, allHeld = true;
    while (!(seen & (1 << i))) {
      seen |= 1 << i;
      const height = Number(word[i]);
      sum += height;
      if (height !== 2) allHeld = false;
      i = (i + height) % size;
    }
    if (!sum) continue;
    if (allHeld) fixedByOrbit += sum / size;
    orbits.push(sum / size);
    period = period / gcd(period, sum) * sum;
  }
  return { fixedByOrbit, period, orbits };
}
