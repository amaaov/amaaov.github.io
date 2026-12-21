import { isDeepStrictEqual } from "node:util";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { lean } from "./validation/lean.mjs";
import { routeCycles, isRepresentative, enumerate } from "./validation/words.mjs";

const longer = process.argv[3] === "--longer";
const seam = process.argv[3] === "--seam";
const root = resolve(process.argv[2]);
const requirePackage = createRequire(resolve(root, "index.js"));
const JuggleMaster = requirePackage("./jmlib");
const { computeSchedule } = await import(resolve(root, "simulator/dist/schedule.js"));
const { computeBallPositions, getHandPositions } = await import(resolve(root, "simulator/dist/physics.js"));

function observeMaster(source, period, start) {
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

function observeTools(source, clock, start) {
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

function align({ rows, trace, count }) {
  const order = [...new Set(rows.toSorted((a, b) => a[1] - b[1]).map(row => row[0]))];
  assert.equal(order.length, count);
  return trace.map(state => order.map(i => state[i]));
}

const inputs = [], observations = [], clocks = new Set();
let withOne = 0;
const changed = [], missed = [];
for (const word of enumerate(longer || seam ? 7 : 6, 5, true)) {
  if ((longer && word.length !== 7) || !isRepresentative(word)) continue;
  const cut = word.indexOf("12") + 1;
  if (seam && !cut) continue;
  const source = seam ? word.slice(cut) + word.slice(0, cut) : word;
  const { period } = routeCycles(source);
  const start = Math.ceil(6 / period) * period;
  const master = observeMaster(source, period, start);
  const tools = observeTools(source, master, start);
  for (const [, beat, height, , , hold] of master.rows) {
    const previous = source[(beat + source.length - 1) % source.length];
    assert.equal(hold, Number(height === 2 && previous !== "1"), source);
  }
  const differs = !isDeepStrictEqual(align(master), align(tools));
  if (differs) changed.push(source);
  if (differs !== (source + source[0]).includes("12")) missed.push(source);
  if (source.includes("1")) withOne++;
  clocks.add(master.dwell + "/" + master.ticks);
  for (const { trace, ...sample } of [master, tools]) {
    inputs.push({ ...sample, word: [...source].map(Number) });
    observations.push(trace);
  }
}
assert.deepEqual(missed, []);
const checks = lean(inputs);
assert.equal(checks.length, inputs.length);
for (const [index, result] of checks.entries()) {
  const input = inputs[index];
  const [count, flags, replay] = result ?? [];
  assert.equal(count, input.count, input.word.join(""));
  assert.ok(replay);
  assert.deepEqual(flags.slice(0, -1), observations[index], input.word.join(""));
}
console.log(JSON.stringify({ words: inputs.length / 2, withOne, changed, missed, clocks: [...clocks],
  cycles: checks.length, samples: observations.reduce((n, t) => n + t.length, 0) }, null, 2));
