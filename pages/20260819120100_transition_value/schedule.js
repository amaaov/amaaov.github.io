import { occupancyState } from "./holding.js";
import { asBeats, scheduleEvents, siteswapBallCount } from "./siteswap.js";

export function dwellBeats(dwellRatio) {
  return 2 * dwellRatio;
}

export function flightBeats(throwHeight, dwellRatio) {
  return throwHeight - dwellBeats(dwellRatio);
}

export function shannonMeanHeld(hands, dwellRatio) {
  return hands * dwellRatio;
}

export function throwFlight(throwHeight, dwellRatio, holdTwos) {
  if (throwHeight === 0) {
    return 0;
  }
  if (throwHeight === 2 && holdTwos) {
    return 0;
  }
  return flightBeats(throwHeight, dwellRatio);
}

export function maxThrow(input) {
  return asBeats(input).reduce((highest, beat) => Math.max(highest, ...beat), 0);
}

export function handIndex(beat) {
  return ((Math.floor(beat) % 2) + 2) % 2 === 0 ? 1 : 0;
}

export function eventPhase(event, timeBeat, dwellRatio, holdTwos) {
  const nextThrow = event.beat + event.height;
  if (timeBeat < event.beat || timeBeat >= nextThrow) {
    return null;
  }
  const flight = throwFlight(event.height, dwellRatio, holdTwos);
  if (!event.hold && timeBeat < event.beat + flight) {
    return "air";
  }
  return "hold";
}

export function occupancyAtTime(input, timeBeat, dwellRatio, holdTwos) {
  const highest = maxThrow(input);
  const { events, ballCount } = scheduleEvents(input, holdTwos, Math.ceil(timeBeat) + highest + 2);
  const phaseByBall = new Map();
  for (const event of events) {
    const phase = eventPhase(event, timeBeat, dwellRatio, holdTwos);
    if (phase) {
      phaseByBall.set(event.ball, phase);
    }
  }
  let held = 0;
  let airborne = 0;
  for (let ball = 0; ball < ballCount; ball += 1) {
    if (phaseByBall.get(ball) === "air") {
      airborne += 1;
    } else {
      held += 1;
    }
  }
  return { held, airborne, ballCount };
}

function flagsFromCounts(held, ballCount) {
  return Array.from({ length: ballCount }, (_, index) => index < held);
}

export function sampleOccupancy({
  throws,
  source,
  dwellRatio,
  holdTwos = true,
  durationBeats = 24,
  step = 0.05,
}) {
  const input = source ?? throws;
  const beats = asBeats(input);
  const ballCount = siteswapBallCount(beats);
  const start = beats.length * 4;
  const end = start + durationBeats;
  const samples = [];
  for (let timeBeat = start; timeBeat <= end + 1e-9; timeBeat += step) {
    const occupancy = occupancyAtTime(input, timeBeat, dwellRatio, holdTwos);
    samples.push({
      timeBeat,
      held: occupancy.held,
      airborne: occupancy.airborne,
      state: occupancyState(flagsFromCounts(occupancy.held, ballCount)),
    });
  }
  return samples;
}

export function cascadeStaysMixed(dwellRatio) {
  return dwellBeats(dwellRatio) >= 1;
}

export function cascadeHoldingFlags(timeBeat, dwellRatio) {
  const flight = flightBeats(3, dwellRatio);
  return [0, 1, 2].map((ball) => {
    const local = (((timeBeat - ball) % 3) + 3) % 3;
    return local >= flight;
  });
}
