import { occupancyProfile, occupancySummary, TOLERANCE } from "../holding_calculator/occupancy.mjs";

export function median(values) {
  if (!values.length) return undefined;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const estimated = ({ source }) => ["estimated", "hand-guided", "ring-estimated", "end-estimated"].includes(source);

function sameObjectIntervals(flights, start = -Infinity, end = Infinity, observedOnly = flights.some(estimated)) {
  const previous = new Map();
  const dwell = [];
  const holds = [];
  for (const flight of flights) {
    const last = previous.get(flight.object);
    if (last !== undefined) {
      if (flight.release < last.catchTime - TOLERANCE) {
        if (flight.release < end && Math.min(last.catchTime, flight.catchTime) > start) {
          return { issue: "overlap", dwell: [], holds: [] };
        }
        if (flight.catchTime > last.catchTime) previous.set(flight.object, flight);
        continue;
      }
      const guided = observedOnly;
      const sameHand = (!guided || last.catchHand !== undefined) && last.catchHand === flight.releaseHand;
      const contactThroughRelease = !guided || (last.holdUntil !== undefined && last.holdUntil >= flight.release - 0.05);
      if (sameHand && contactThroughRelease) {
        holds.push([last.catchTime, flight.release]);
        if (last.catchTime >= start - TOLERANCE && flight.release <= end + TOLERANCE) {
          dwell.push(Math.max(0, flight.release - last.catchTime));
        }
      }
    }
    previous.set(flight.object, flight);
  }
  return { dwell, holds };
}

function coverage(flights, start, end, objects, holds) {
  const changes = new Map([[start, [0, 0]], [end, [0, 0]]]);
  function update(time, column, amount) {
    const change = changes.get(time) ?? [0, 0];
    change[column] += amount;
    changes.set(time, change);
  }
  function insert(from, to, column) {
    from = Math.max(start, from);
    to = Math.min(end, to);
    if (to <= from) return;
    update(from, column, 1);
    update(to, column, -1);
  }
  for (const { release, catchTime } of flights) insert(release, catchTime, 0);
  for (const [from, to] of holds ?? []) insert(from, to, 1);

  const durations = Array(objects + 1).fill(0);
  const segments = [];
  let unheld = 0;
  let held = 0;
  let unknown = 0;
  let unobserved = 0;
  let partialMixed = 0;
  let possibleAir = 0, possibleHeld = 0;
  let previous = start;
  for (const [time, [flightChange, holdChange]] of [...changes].sort(([left], [right]) => left - right)) {
    if (time - previous > TOLERANCE) {
      const conflict = unheld + held > objects;
      const incomplete = holds !== undefined && unheld + held < objects;
      const mixed = incomplete && held > 0 && unheld > 0;
      const confirmed = holds === undefined ? objects - unheld : held;
      if (conflict) unknown += time - previous;
      else if (mixed) partialMixed += time - previous;
      else if (incomplete) {
        unobserved += time - previous;
        if (!held) possibleAir += time - previous;
        if (!unheld) possibleHeld += time - previous;
      } else durations[unheld] += time - previous;
      const last = segments.at(-1);
      if (last?.unheld === unheld && last.held === confirmed) last.end = time;
      else segments.push({ start: previous, end: time, unheld, held: Math.max(0, confirmed),
        ...(conflict ? { conflict } : mixed ? { partialMixed: true } : incomplete ? { unobserved: true } : {}) });
    }
    unheld += flightChange;
    held += holdChange;
    previous = time;
  }
  const duration = end - start;
  const stats = occupancySummary(durations, duration);
  const a = durations[objects], k = durations[0], ak = stats.ak * duration + partialMixed;
  // Each bound is marginal. Two signs cannot both occupy the same unknown interval.
  const bounds = unobserved && !unknown ? {
    a: [a, a + possibleAir], ak: [ak, ak + (objects > 1 ? unobserved : 0)], k: [k, k + possibleHeld],
  } : undefined;
  return {
    segments, bounds, distribution: stats.distribution, issue: unknown ? "count" : undefined,
    values: {
      a, ak, k,
      ...(unknown ? { unknown } : {}),
      ...(unobserved ? { unobserved } : {}),
      ...(partialMixed ? { partialMixed } : {}),
      ...(unknown || unobserved || partialMixed ? {} : {
        average: stats.average, minimum: stats.minimum, maximum: stats.maximum,
        heldPercent: 100 * (1 - stats.average / objects),
      }),
    },
  };
}

export function summarizeFlights(flights, start, end, objects, { observedOnly = flights.some(estimated) } = {}) {
  if (!(Number.isFinite(start) && Number.isFinite(end) && end > start)) return { values: {}, segments: [] };
  const ordered = flights.filter(({ release, catchTime }) => Number.isFinite(release) && Number.isFinite(catchTime) && catchTime > release)
    .sort((left, right) => left.release - right.release);
  const window = ordered.filter(({ release, catchTime }) => release < end && catchTime > start);
  const catches = window.filter(({ catchTime }) => catchTime <= end).length;
  const complete = window.filter(({ release, catchTime }) => release >= start && catchTime <= end);
  const lengths = complete.map(({ release, catchTime }) => catchTime - release);
  const duration = end - start;
  const { dwell, holds } = sameObjectIntervals(ordered, start, end, observedOnly);
  const values = {
    duration, catches, windowCatchesPerMinute: 60 * catches / duration, dwell: median(dwell),
    ...(observedOnly && dwell.length ? { dwellSamples: dwell.length } : {}),
  };
  if (lengths.length) {
    values.shortestFlight = Math.min(...lengths);
    values.averageFlight = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
    values.longestFlight = Math.max(...lengths);
  }
  const overlap = sameObjectIntervals(window, start, end).issue;
  if (overlap || !(Number.isInteger(objects) && objects > 0 && objects <= 100)) {
    return { values, issue: overlap, segments: [] };
  }
  const evidence = observedOnly ? window.filter(flight => flight.source !== "end-estimated") : window;
  const result = coverage(evidence, start, end, objects, observedOnly ? holds : undefined);
  return { ...result, values: { ...values, objects, ...result.values } };
}

export function studyParameters(flights, objects, observedOnly = flights.some(estimated)) {
  const ordered = [...flights].sort((left, right) => left.release - right.release);
  const gaps = ordered.slice(1).map((flight, index) => flight.release - ordered[index].release);
  const beat = median(gaps);
  if (ordered.length < 6 || !beat || gaps.some((gap) => Math.abs(gap / beat - 1) > 0.22)) return {};
  const measured = sameObjectIntervals(ordered, -Infinity, Infinity, observedOnly);
  const dwell = median(measured.dwell);
  if (measured.dwell.length < 3 || measured.issue || !(dwell >= 0 && dwell <= 2 * beat)) {
    return { catchesPerMinute: 60 / beat };
  }
  const heights = ordered.map(({ release, catchTime }) => (catchTime - release + dwell) / beat);
  const rounded = heights.map(Math.round);
  const timing = { catchesPerMinute: 60 / beat, dwell, dwellPercent: 50 * dwell / beat };
  if (heights.some((height, index) => rounded[index] < 1 || rounded[index] > 9 || Math.abs(height - rounded[index]) > 0.25)) return timing;
  for (let period = 1; period <= Math.min(8, rounded.length / 2); period++) {
    if (!rounded.every((height, index) => height === rounded[index % period])) continue;
    const handsFit = ordered.every(({ releaseHand, catchHand }, index) =>
      !releaseHand || !catchHand || (releaseHand !== catchHand) === (rounded[index] % 2 === 1));
    if (!handsFit) break;
    const siteswap = rounded.slice(0, period).join("");
    try {
      const profile = occupancyProfile(siteswap, false);
      if (objects === undefined || profile.objects === objects) return { ...timing, siteswap };
    } catch {
      // A repeated sequence can still have conflicting landing slots.
    }
  }
  return timing;
}

export function compareExpected(values, expected) {
  return expected.map(({ field, value, tolerance }) => {
    const actual = values[field];
    if (actual === undefined) return { field, value, actual };
    if (typeof value === "string") return { field, value, actual, matches: value === actual };
    const difference = actual - value;
    return { field, value, actual, difference, matches: Math.abs(difference) <= tolerance + TOLERANCE };
  });
}
