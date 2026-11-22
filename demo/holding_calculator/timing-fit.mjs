import { cycleOffset } from "./occupancy.mjs";
import { beatsToCatch, countCatches, measureWindow } from "./measurement-window.mjs";
import { observedWindowRatios } from "./observed-timing.mjs";
import { flightFromHeight, longestFlight, mechanicalRatios, mechanicalValues } from "./mechanics.mjs";

const DEFAULT_BEAT_SECONDS = 0.4;
const DEFAULT_CATCHES = 200;
const TIME_KEYS = ["duration", "ak", "a", "k"];

export function numberMatches(actual, expected) {
  return Math.abs(actual - expected) <= 1e-6 + 1e-9 * Math.abs(expected);
}

function timeCoefficients(shape, ratio, windowBeats) {
  return { duration: 1, ak: shape.ak, a: shape.a, k: shape.k, dwell: windowBeats ? 2 * ratio / windowBeats : 0 };
}

function fixedWindowBreakpoints(start, span) {
  return [start, cycleOffset(start + span, 1)].flatMap((beat) => {
    const offset = cycleOffset(beat, 1);
    return [(1 - offset) / 2, (2 - offset) / 2];
  });
}

function candidateRatios(profile, input, timing) {
  const { defaultRatio, windowBeats, pinnedBeat, phase, fixedSpan } = timing;
  const boundaries = fixedSpan > 0
    ? [...profile.dwellBreakpoints, ...fixedWindowBreakpoints(phase, fixedSpan)]
    : profile.dwellBreakpoints;
  const endpoints = [...new Set(boundaries)].sort((left, right) => left - right);
  const candidates = new Set([...endpoints, defaultRatio]);
  if (input.dwellPercent !== undefined) candidates.add(input.dwellPercent / 100);
  if (input.dwell !== undefined) candidates.add(Math.min(input.dwell / (2 * (pinnedBeat ?? DEFAULT_BEAT_SECONDS)), 1));
  const duration = input.duration ?? (phase === undefined && pinnedBeat && windowBeats ? pinnedBeat * windowBeats : undefined);
  const timings = { ...input, duration };
  const timed = [...TIME_KEYS, "dwell"]
    .filter((key) => timings[key] !== undefined && (key !== "dwell" || (windowBeats && phase === undefined)))
    .map((key) => [key, timings[key]]);
  const shapeAt = (ratio) => {
    const shape = profile.measure(ratio);
    return fixedSpan > 0 ? measureWindow(shape, phase, fixedSpan) : shape;
  };

  for (const [index, from] of endpoints.slice(0, -1).entries()) {
    const to = endpoints[index + 1];
    const start = shapeAt(from);
    const finish = shapeAt(to);
    const first = timeCoefficients(start, from, windowBeats);
    const last = timeCoefficients(finish, to, windowBeats);
    candidates.add((from + to) / 2);

    // Within a dwell interval, occupancy shares change linearly.
    const addRoot = (left, right) => {
      if (Math.abs(right - left) < 1e-12) return;
      const root = from - left * (to - from) / (right - left);
      if (root > from && root < to) candidates.add(root);
    };
    if (input.average !== undefined) addRoot(start.average - input.average, finish.average - input.average);
    for (const [index, [key, seconds]] of timed.entries()) {
      if (seconds === 0) addRoot(first[key], last[key]);
      for (const [anchorKey, anchorSeconds] of timed.slice(0, index)) {
        addRoot(
          first[key] * anchorSeconds - first[anchorKey] * seconds,
          last[key] * anchorSeconds - last[anchorKey] * seconds,
        );
      }
    }
  }
  return candidates;
}

function compareFits(left, right) {
  return left.mismatches.length - right.mismatches.length ||
    left.tempoDistance - right.tempoDistance || left.distance - right.distance;
}

export function fitPattern(siteswap, profile, input, holdTwos) {
  const { objects, catchRate, period } = profile;
  const defaultRatio = profile.hasOne ? 0.5 : 0.75;
  const windowBeats = catchRate && input.catches ? input.catches / catchRate : 0;
  const beatFromCatchPace = catchRate > 0 && input.catchesPerMinute > 0 ? 60 * catchRate / input.catchesPerMinute : undefined;
  const pinnedBeat = beatFromCatchPace ?? (input.tempo === undefined ? undefined : 60 / input.tempo);
  const phase = input.phase === undefined ? undefined : cycleOffset(input.phase, period);
  const fixedSpan = phase !== undefined && pinnedBeat && input.duration !== undefined ? input.duration / pinnedBeat : 0;
  const candidates = [];
  const ratios = candidateRatios(profile, input, { defaultRatio, windowBeats, pinnedBeat, phase, fixedSpan });
  const heightBeat = pinnedBeat ?? (phase === undefined && windowBeats ? input.duration / windowBeats : undefined);
  for (const ratio of mechanicalRatios(profile, input, heightBeat)) ratios.add(ratio);
  const observedWindow = phase !== undefined && !pinnedBeat && input.duration !== undefined && input.dwell > 0;
  if (observedWindow && input.dwellPercent === undefined) {
    for (const ratio of observedWindowRatios(profile, input, phase)) ratios.add(ratio);
  }

  for (const ratio of ratios) {
    const shape = profile.measure(ratio);
    const spanToCatch = windowBeats && phase !== undefined ? beatsToCatch(shape, phase, input.catches) : windowBeats;
    const secondsFromDwell = pinnedBeat ?? (ratio && input.dwell > 0 ? input.dwell / (2 * ratio) : DEFAULT_BEAT_SECONDS);
    const defaultBeats = spanToCatch || (catchRate && input.catches !== 0 ? DEFAULT_CATCHES / catchRate : 0);
    const coefficients = timeCoefficients(shape, ratio, spanToCatch);
    const timeKeys = spanToCatch && !pinnedBeat ? [...TIME_KEYS, "dwell"] : TIME_KEYS;
    const durations = timeKeys
      .filter((key) => input[key] > 0 && coefficients[key] > 1e-10)
      .map((key) => input[key] / coefficients[key]);
    durations.push(defaultBeats * secondsFromDwell);
    const knownDuration = input.duration ?? (pinnedBeat && spanToCatch ? pinnedBeat * spanToCatch : undefined);

    const totals = new Set(knownDuration === undefined ? durations : [knownDuration]);
    const timings = [...totals].map((total) => ({
      total,
      beatSeconds: pinnedBeat ?? (spanToCatch && total > 0 ? total / spanToCatch : secondsFromDwell),
    }));
    if (observedWindow && ratio && spanToCatch && timings[0].beatSeconds !== secondsFromDwell) {
      timings.push({ total: input.duration, beatSeconds: secondsFromDwell });
    }
    const targetFlight = flightFromHeight(input.throwHeight);
    if (!pinnedBeat && targetFlight > 0 && longestFlight(shape) > 0) {
      const beatSeconds = targetFlight / longestFlight(shape);
      const total = input.duration ?? defaultBeats * beatSeconds;
      timings.push({ total, beatSeconds });
    }

    for (const { total, beatSeconds } of timings) {
      if (!Number.isFinite(beatSeconds) || beatSeconds <= 0) continue;
      const span = total / beatSeconds;
      if (!Number.isFinite(span) || span > Number.MAX_SAFE_INTEGER / Math.max(1, catchRate)) continue;
      const stats = phase === undefined ? shape : measureWindow(shape, phase, span);
      const catches = phase === undefined ? Math.round(span * catchRate) : countCatches(shape, phase, span);
      const values = {
        siteswap, objects, catches, holdTwos, phase, duration: total,
        ...mechanicalValues(input, profile, shape, ratio, beatSeconds),
        tempo: 60 / beatSeconds, catchesPerMinute: 60 * catchRate / beatSeconds,
        dwellPercent: 100 * ratio, dwell: 2 * ratio * beatSeconds,
        ak: stats.ak * total, a: stats.a * total, k: stats.k * total,
        average: stats.average, minimum: stats.minimum, maximum: stats.maximum,
      };
      if (!Number.isFinite(values.tempo) || !Number.isFinite(values.dwell) ||
          (values.throwHeight !== undefined && !Number.isFinite(values.throwHeight))) continue;
      const mismatches = Object.keys(input).filter((key) => key !== "phase" && !numberMatches(values[key], input[key]));
      const distance = Math.abs(ratio - defaultRatio);
      const tempoDistance = input.dwell === undefined ? 0 : Math.abs(beatSeconds - DEFAULT_BEAT_SECONDS);
      candidates.push({ values, mismatches, distance, tempoDistance, shape, stats, beatSeconds, span, profile });
    }
  }
  return candidates.sort(compareFits);
}
