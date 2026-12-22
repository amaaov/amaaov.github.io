import { scheduleEvents } from "../../20260819100800_grip_algebra/siteswap.js";
import { holdingFlagsAtTime } from "../../20260819100800_grip_algebra/schedule.js";
import { courtPicture } from "../../20260819100800_grip_algebra/toss.js";

export function picture(source, dwell, timeBeat) {
  return courtPicture({source, dwellRatio: dwell / 2, timeBeat, holdTwos: true});
}

export const names = "ABCDEFGHI";

export function labels(flags) {
  return [...names].filter((_, i) => flags[i]).join("");
}

export function contacts(source, dwell, timeBeat) {
  return labels(picture(source, dwell, timeBeat).heldFlags);
}

// One step is a quarter beat. The controls only offer dwell values on that grid.
export function cycle(source, dwell) {
  const horizon = 64;
  let schedule = scheduleEvents(source,true,horizon);
  const period = schedule.cycleLength;
  if (period > horizon) schedule = scheduleEvents(source, true, period);
  return Array.from({length: period * 4}, (_, i) =>
    labels(holdingFlagsAtTime(schedule, (i + 0.5) / 4, dwell / 2)));
}

export function phase(source, dwell) {
  const trace = cycle(source,dwell);
  const counts = trace.map(state => state.length);
  const changes = trace.filter((state, i) => state !== trace[(i+1) % trace.length]).length;
  return { trace, changes, range: [Math.min(...counts),Math.max(...counts)] };
}
