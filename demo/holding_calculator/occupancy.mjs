import { flightBeats } from "../../pages/20260819100800_grip_algebra/schedule.js";
import {
  frameHasDomain,
  framesOf,
  readSiteswap,
  scheduleEvents,
  siteswapPeriod,
} from "../../pages/20260819100800_grip_algebra/siteswap.js";

export const TOLERANCE = 1e-10;
const MINIMUM_PASS_FLIGHT_BEATS = 0.05;
const PASS_DWELL_LIMIT = (1 - MINIMUM_PASS_FLIGHT_BEATS) / 2;

function isShortPass(event) {
  return event.height === 1 || (event.height === 2 && event.fromHand !== event.toHand);
}

export function cycleOffset(beats, period) {
  const offset = beats % period;
  return offset < 0 ? offset + period : offset;
}

export function occupancySummary(durations, span) {
  const distribution = durations.map((duration) => span > 0 ? duration / span : 0);
  const a = distribution.at(-1);
  const k = distribution[0];
  return {
    a,
    k,
    ak: distribution.slice(1, -1).reduce((sum, share) => sum + share, 0),
    average: span > 0 ? distribution.reduce((sum, share, count) => sum + share * count, 0) : undefined,
    minimum: span > 0 ? durations.findIndex((duration) => duration > 0) : undefined,
    maximum: span > 0 ? durations.findLastIndex((duration) => duration > 0) : undefined,
    distribution,
  };
}

function flightFor(event, dwellRatio) {
  const flight = flightBeats(event.height, dwellRatio);
  return isShortPass(event) ? Math.max(MINIMUM_PASS_FLIGHT_BEATS, flight) : flight;
}

export function occupancyProfile(source, holdTwos = true) {
  if (source.length > 160) throw new Error("Use a repeating siteswap of up to 160 characters.");
  if (framesOf(readSiteswap(source)).some(frameHasDomain)) {
    throw new Error("Object additions and drops change the object count. Open the episode in Holding Topology Animator.");
  }
  const period = siteswapPeriod(source);
  const schedule = scheduleEvents(source, holdTwos, period - 1);
  const throws = schedule.events.filter((event) => event.beat >= 0 && !event.hold);
  const objects = schedule.ballCount;
  const hasOne = throws.some((event) => event.height === 1);
  const firstHeight = throws[0]?.height;
  const uniformCascadeHeight = schedule.timing === "async" && throws.length === period &&
    firstHeight >= 3 && firstHeight % 2 === 1 &&
    throws.every(({ height, fromHand, toHand }) => height === firstHeight && fromHand !== toHand)
    ? firstHeight : undefined;
  // A catch can coincide with the end of a shortened pass at either beat offset.
  const dwellBreakpoints = throws.some(isShortPass)
    ? [0, PASS_DWELL_LIMIT, 0.5, PASS_DWELL_LIMIT + 0.5, 1]
    : [0, 0.5, 1];
  const cache = new Map();

  function measure(dwellRatio) {
    if (cache.has(dwellRatio)) return cache.get(dwellRatio);
    const boundaries = [];
    const flights = [];
    const catchBeats = [];
    let airborne = 0;
    for (const event of throws) {
      const flight = flightFor(event, dwellRatio);
      flights.push(flight);
      catchBeats.push(cycleOffset(event.beat + flight, period));
      const fullPeriods = Math.floor(flight / period);
      airborne += fullPeriods;
      const finish = event.beat + flight - fullPeriods * period;
      if (finish - event.beat <= TOLERANCE) continue;
      boundaries.push([event.beat, 1]);
      if (finish >= period) {
        airborne += 1;
        boundaries.push([finish - period, -1]);
      } else {
        boundaries.push([finish, -1]);
      }
    }
    boundaries.sort(([left], [right]) => left - right);
    boundaries.push([period, 0]);

    const durations = Array(objects + 1).fill(0);
    const segments = [];
    let previous = 0;
    for (const [boundary, change] of boundaries) {
      if (boundary - previous > TOLERANCE) {
        durations[airborne] += boundary - previous;
        const last = segments.at(-1);
        if (last?.unheld === airborne) last.end = boundary;
        else segments.push({ start: previous, end: boundary, unheld: airborne });
      }
      airborne += change;
      previous = boundary;
    }
    const shape = { ...occupancySummary(durations, period), segments, flights, catchBeats, period, objects };
    cache.set(dwellRatio, shape);
    return shape;
  }

  function timingEdges() {
    const edges = new Map();
    const add = (beat, slope) => {
      const offset = cycleOffset(beat, period);
      edges.set(`${offset}:${slope}`, { offset, slope });
    };
    for (const event of throws) {
      add(event.beat, 0);
      add(event.beat + event.height, -2);
      if (isShortPass(event)) add(event.beat + MINIMUM_PASS_FLIGHT_BEATS, 0);
    }
    return edges.values();
  }

  function throwsAt(ratio) {
    return throws.map(({ beat, height, fromHand, toHand }) => ({
      beat, height, flight: flightFor({ height, fromHand, toHand }, ratio),
    })).sort((left, right) => left.beat - right.beat);
  }

  return {
    objects, catchRate: throws.length / period, hasOne, dwellBreakpoints, measure, period, timingEdges, throwsAt,
    uniformCascadeHeight,
  };
}
