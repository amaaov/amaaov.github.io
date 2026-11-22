import { cycleOffset, occupancySummary, TOLERANCE } from "./occupancy.mjs";

const STATES = ["ak", "a", "k"];

export function stateFor(unheld, objects) {
  if (unheld === 0) return "k";
  return unheld === objects ? "a" : "ak";
}

function overlap(start, end, windowStart, windowEnd) {
  return Math.max(0, Math.min(end, windowEnd) - Math.max(start, windowStart));
}

// Only the first and last overlapping repeats can be partial.
function repeatedOverlap(segment, period, start, span) {
  const epsilon = Math.min(TOLERANCE, span / 4);
  const first = Math.floor((start - segment.end + epsilon) / period) + 1;
  const last = Math.ceil((start - segment.start + span - epsilon) / period) - 1;
  const count = Math.max(0, last - first + 1);
  if (!count) return { count: 0, total: 0, longest: 0 };
  const durationAt = (cycle) => overlap(segment.start + cycle * period - start, segment.end + cycle * period - start, 0, span);
  const length = segment.end - segment.start;
  const firstLength = durationAt(first);
  const lastLength = count === 1 ? 0 : durationAt(last);
  const wholeCount = Math.max(0, count - 2);
  return {
    count,
    total: firstLength + lastLength + wholeCount * length,
    longest: Math.max(firstLength, lastLength, wholeCount ? length : 0),
  };
}

export function measureWindow(shape, start, span) {
  const durations = Array(shape.objects + 1).fill(0);
  if (span > 0) {
    for (const segment of shape.segments) {
      durations[segment.unheld] += repeatedOverlap(segment, shape.period, start, span).total;
    }
  }
  return occupancySummary(durations, span);
}

export function countCatches(shape, start, span) {
  const { period, catchBeats } = shape;
  return catchBeats.reduce((count, beat) => count +
    Math.floor((start + span - beat + TOLERANCE) / period) -
    Math.floor((start - beat + TOLERANCE) / period), 0);
}

export function beatsToCatch(shape, start, count) {
  const { period, catchBeats } = shape;
  const offsets = catchBeats.map((beat) => {
    const offset = cycleOffset(beat - start, period);
    return offset < TOLERANCE ? period : offset;
  }).sort((left, right) => left - right);
  const index = count - 1;
  return Math.floor(index / offsets.length) * period + offsets[index % offsets.length];
}

function stateRuns(shape) {
  const runs = [];
  for (const segment of shape.segments) {
    const state = stateFor(segment.unheld, shape.objects);
    const last = runs.at(-1);
    if (last?.state === state) last.end = segment.end;
    else runs.push({ ...segment, state });
  }
  if (runs.length > 1 && runs[0].state === runs.at(-1).state) {
    const first = runs.shift();
    runs.at(-1).end = shape.period + first.end;
  }
  return runs;
}

export function stateBouts(shape, phase, span, beatSeconds) {
  const totals = Object.fromEntries(STATES.map((key) => [key, { count: 0, longest: 0 }]));
  if (span <= 0) return totals;
  const runs = stateRuns(shape);
  for (const run of runs) {
    const length = run.end - run.start;
    const { count, longest } = phase === undefined || runs.length === 1
      ? { count: 1, longest: runs.length === 1 ? span : length }
      : repeatedOverlap(run, shape.period, phase, span);
    const row = totals[run.state];
    row.count += count;
    row.longest = Math.max(row.longest, longest * beatSeconds);
  }
  return totals;
}

export function timelineSegments(shape, start, span, beatSeconds) {
  const segments = [];
  for (const cycle of [0, shape.period]) {
    for (const segment of shape.segments) {
      const left = Math.max(0, cycle + segment.start - start);
      const right = Math.min(span, cycle + segment.end - start);
      if (right <= left) continue;
      segments.push({
        start: left * beatSeconds,
        end: right * beatSeconds,
        unheld: segment.unheld,
        state: stateFor(segment.unheld, shape.objects),
      });
    }
  }
  return segments;
}
