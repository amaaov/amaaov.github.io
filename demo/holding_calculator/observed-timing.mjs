import { measureWindow } from "./measurement-window.mjs";

const MEASURED_SHARES = ["ak", "a", "k", "average"];

// With fixed elapsed time and dwell in seconds, the window grows linearly in beats as dwell ratio increases.
export function observedWindowRatios(profile, input, phase) {
  const { period, catchRate } = profile;
  const { catches, dwell, duration } = input;
  if (!(catchRate > 0 && catches !== undefined && dwell > 0 && duration > 0)) return [];

  const spanPerRatio = 2 * duration / dwell;
  if (!Number.isFinite(spanPerRatio)) return [];
  // A partial cycle can contribute between zero and a full cycle's worth of catches.
  const nominalBeats = catches / catchRate;
  const lower = Math.max(0, (nominalBeats - period) / spanPerRatio);
  const upper = Math.min(1, (nominalBeats + period) / spanPerRatio);
  if (lower > upper) return [];

  const boundaries = new Set([lower, upper]);
  const addBoundary = (ratio) => {
    if (ratio > lower && ratio < upper) boundaries.add(ratio);
  };
  for (const ratio of profile.dwellBreakpoints) addBoundary(ratio);

  // Split where any periodic release or landing meets an edge of the measurement window.
  for (const { offset, slope } of profile.timingEdges()) {
    for (const windowSlope of [0, spanPerRatio]) {
      const difference = windowSlope - slope;
      if (difference <= 0) continue;
      const first = Math.ceil((phase + lower * difference - offset) / period);
      const last = Math.floor((phase + upper * difference - offset) / period);
      for (let cycle = first; cycle <= last; cycle++) {
        addBoundary((offset + cycle * period - phase) / difference);
      }
    }
  }

  const endpoints = [...boundaries].sort((left, right) => left - right);
  const candidates = new Set(endpoints);
  const requested = MEASURED_SHARES.filter((key) => input[key] !== undefined);
  const residuals = (ratio) => {
    if (ratio === 0) return requested.map(() => 0);
    const span = spanPerRatio * ratio;
    const stats = measureWindow(profile.measure(ratio), phase, span);
    return requested.map((key) => (stats[key] - (key === "average" ? input[key] : input[key] / duration)) * span);
  };
  for (const [index, from] of endpoints.slice(0, -1).entries()) {
    const to = endpoints[index + 1];
    candidates.add((from + to) / 2);
    const start = residuals(from);
    const end = residuals(to);
    // Within each piece the measured durations in beats are affine, so one linear root suffices.
    for (const [key, left] of start.entries()) {
      const difference = end[key] - left;
      if (Math.abs(difference) < 1e-12) continue;
      const root = from - left * (to - from) / difference;
      if (root > from && root < to) candidates.add(root);
    }
  }
  return candidates;
}
