import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";

export async function animators(root) {
  const requirePackage = createRequire(resolve(root, "index.js"));
  const JuggleMaster = requirePackage("./jmlib");
  const { computeSchedule } = await import(resolve(root, "simulator/dist/schedule.js"));
  const { computeBallPositions, getHandPositions } = await import(resolve(root, "simulator/dist/physics.js"));
  const api = { computeSchedule, computeBallPositions, getHandPositions };
  return {
    observeMaster: observeMaster.bind(null, JuggleMaster),
    observeTools: observeTools.bind(null, api)
  };
}

function observeMaster(JuggleMaster, source, period, start) {
  const engine = new JuggleMaster().jmlib;
  assert.ok(engine.setPattern(source, source, 0.17, 0.25), source);
  engine.startJuggle();
  const { tw: ticks, aw: dwell, balln: count } = engine;
  assert.ok(dwell > 0 && dwell < ticks);
  const rows = [], trace = [];
  for (let frame = 0; frame < (start + period) * ticks; frame++) {
    engine.doJuggle();
    assert.equal(engine.time_count, frame + dwell);
    if (frame < start * ticks) continue;
    const balls = engine.b.slice(0, count);
    if (frame % ticks === 0) {
      for (const [label, ball] of balls.entries()) {
        if (ball.c0 !== frame / ticks) continue;
        rows.push([label, ball.c0 - start, ball.bh, ball.thand, ball.chand, Number(!(ball.st & 4))]);
      }
    }
    // JMLib's OBJECT_UNDER covers the catch interval. A stationary two
    // remains in hand outside that interval when OBJECT_MOVE is clear.
    trace.push(balls.map(ball => Boolean(ball.st & 2) || !(ball.st & 4)));
  }
  return { rows, trace, ticks, dwell, count, period };
}

function observeTools(api, source, clock, start) {
  const { computeSchedule, computeBallPositions, getHandPositions } = api;
  const { period, dwell, ticks } = clock;
  const physics = { beatDuration: 1, dwellRatio: dwell / ticks, heightPerThrow: 20,
    arcSkewExponent: 1, numHands: 2, throwHolds: false };
  const hands = getHandPositions(640, 800, 2);
  const balls = computeSchedule([...source].map(Number), 2, start + period + 6, ["red"]);
  const rows = [];
  for (const ball of balls) {
    for (const event of ball.throwEvents) {
      const beat = event.throwBeat - start;
      if (beat >= 0 && beat < period) rows.push([ball.id, beat, event.throwValue,
        event.fromHand, event.toHand, Number(event.throwValue === 2)]);
    }
  }
  const trace = Array.from({ length: period * ticks }, (_, t) => {
    const time = start + (t + dwell + 0.5) / ticks;
    return computeBallPositions(balls, time, hands, physics).map(({ position }) =>
      hands.some(h => h.x === position.x && h.y === position.y));
  });
  return { rows, trace, ticks, dwell, period, count: balls.length };
}
