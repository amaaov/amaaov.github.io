import { isDeepStrictEqual } from "node:util";
import assert from "node:assert/strict";
import { animators } from "./validation/external/animators.mjs";
import { resolve } from "node:path";
import { lean } from "./validation/lean.mjs";
import { routeCycles, isRepresentative, enumerate } from "./validation/words.mjs";

const longer = process.argv[3] === "--longer";
const seam = process.argv[3] === "--seam";
const root = resolve(process.argv[2]);
const { observeMaster, observeTools } = await animators(root);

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
