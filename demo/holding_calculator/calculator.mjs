import { occupancyProfile } from "./occupancy.mjs";
import { stateBouts, timelineSegments } from "./measurement-window.mjs";
import { fitPattern, numberMatches } from "./timing-fit.mjs";
import { mechanicsReport } from "./mechanics.mjs";

export const PRESETS = [
  "02", "1", "2", "3", "4", "5", "6", "7", "8", "9",
  "31", "42", "330", "423", "441", "45141", "501", "531", "534", "633", "642", "744", "55500", "7770000",
  "2[22]", "[33]33", "[43]23", "[53]22", "[25]550022[22]2", "[55]5000[22]2", "555001[22]2[23]",
  "[27][27]7700022[22][22]", "[229][29][29]99000022[22][22][222][22]",
  "(4,4)", "(4x,2)*", "(6x,4)*", "(2,2)(4x,2)(0,4x)(0,2)", "([44],4)(0,0)([22],2)",
  "5(2,4)1", "(0,5)!(5,0)!(0,5)!(1,0)!",
];

const WHOLE_NUMBER_KEYS = ["catches", "minimum", "maximum"];
const NUMERIC_KEYS = [
  ...WHOLE_NUMBER_KEYS, "duration", "ak", "a", "k", "dwell", "average", "tempo", "catchesPerMinute", "dwellPercent", "phase",
  "throwHeight", "massGrams", "weightNewtons", "meanContactForce",
];
const OBSERVATION_KEYS = ["heightLimit", "forceLimit", "initialForceCapacity", "finalForceCapacity", "observedBreak"];

function validatedInputs(raw, keys) {
  const input = {};
  for (const key of keys) {
    const value = raw[key];
    if (value === undefined) continue;
    const maximum = key === "dwellPercent" ? 100 : 1e9;
    const minimum = key === "tempo" ? 1 : 0;
    if (!Number.isFinite(value) || value < minimum || value > maximum ||
        (WHOLE_NUMBER_KEYS.includes(key) && !Number.isInteger(value))) {
      throw new RangeError(key);
    }
    input[key] = value;
  }
  return input;
}

function timingAlternatives(chosen, fits) {
  const matches = [chosen.values];
  if (chosen.mismatches.length) return [];
  for (const candidate of fits) {
    if (candidate.mismatches.length) continue;
    const { values } = candidate;
    if (matches.some((match) => match.siteswap === values.siteswap &&
      numberMatches(match.catchesPerMinute, values.catchesPerMinute) &&
      numberMatches(match.dwellPercent, values.dwellPercent))) continue;
    matches.push(values);
    if (matches.length === 4) break;
  }
  return matches.slice(1).map(({ siteswap, catchesPerMinute, dwellPercent, duration }) => ({
    siteswap, catchesPerMinute, dwellPercent, duration,
  }));
}

function report(chosen, fits, observations) {
  const { values, shape, stats, beatSeconds, span, profile, mismatches } = chosen;
  const phase = values.phase;
  const shownBeats = phase === undefined ? shape.period : Math.min(span, shape.period);
  const flights = shape.flights;
  const heldShare = stats.average === undefined ? undefined : Math.max(0, 1 - stats.average / shape.objects);
  const mechanics = mechanicsReport(chosen, observations);
  const analysis = {
    mechanics: mechanics.analysis,
    timeline: {
      duration: shownBeats * beatSeconds,
      segments: timelineSegments(shape, phase ?? 0, shownBeats, beatSeconds),
      objects: shape.objects,
      cropped: phase !== undefined && span > shape.period,
    },
    distribution: stats.distribution,
    bouts: stateBouts(shape, phase, phase === undefined ? shape.period : span, beatSeconds),
    sensitivity: profile.dwellBreakpoints.map((ratio) => {
      const { a, ak, k } = profile.measure(ratio);
      return { dwellPercent: ratio * 100, a, ak, k };
    }),
    alternatives: timingAlternatives(chosen, fits),
    periodBeats: shape.period,
    exact: phase !== undefined,
  };
  return {
    values: {
      ...values,
      ...mechanics.values,
      windowCatchesPerMinute: phase !== undefined && values.duration > 0 ? 60 * values.catches / values.duration : undefined,
      heldPercent: heldShare === undefined ? undefined : 100 * heldShare,
      shortestFlight: flights.length ? Math.min(...flights) * beatSeconds : undefined,
      averageFlight: flights.length ? flights.reduce((sum, flight) => sum + flight, 0) / flights.length * beatSeconds : undefined,
      longestFlight: flights.length ? Math.max(...flights) * beatSeconds : undefined,
    },
    mismatches,
    analysis,
  };
}

export function calculateHolding(raw) {
  const input = validatedInputs(raw, NUMERIC_KEYS);
  const observations = validatedInputs(raw, OBSERVATION_KEYS);
  const source = raw.siteswap?.trim();
  const holdTwos = raw.holdTwos ?? true;
  const patterns = source ? [source] : [...new Set(["3", ...PRESETS])];
  const fits = patterns.flatMap((pattern) => fitPattern(pattern, occupancyProfile(pattern, holdTwos), input, holdTwos));
  const chosen = fits.reduce((best, fit) => (!best || fit.mismatches.length < best.mismatches.length) ? fit : best, null);
  if (!chosen) throw new RangeError("The settings exceed the measurable range.");
  return report(chosen, fits, observations);
}
