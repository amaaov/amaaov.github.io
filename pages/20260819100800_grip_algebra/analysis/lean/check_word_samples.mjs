import assert from "node:assert/strict";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { analyse, enumerate, isRepresentative } from "./validation/words.mjs";
import { jugglingLab } from "./validation/external/juggling_lab.mjs";
import { soloRun } from "./validation/engines.mjs";
import { lean } from "./validation/lean.mjs";

const examples = ["0246", "0642", "23456", "25364", "028242", "022842", "00055", "00505",
  "3", "333", "3333333333", "2460", "02460246", "2", "42"];
const words = new Set(examples);
const strata = new Set();
for (const word of enumerate(10, 9)) {
  if (!isRepresentative(word)) continue;
  const result = analyse(word);
  const balls = result.orbits.reduce((a, b) => a + b);
  const group = [word.length, balls, result.exchanges > 0].join("/");
  if (!strata.has(group) || result.fixed || (balls === 5 && !result.exchanges)) words.add(word);
  strata.add(group);
}

function check(source, dwell, sample) {
  const { period, trace, count, rows } = sample;
  const { fixed, exchanges, counts, releases, orbits, period: expected } = analyse(source);
  assert.equal(period, expected, source);
  assert.equal(count, orbits.reduce((a, b) => a + b), source);
  assert.equal(trace.length, period * 4, source);
  const labels = [...new Set(rows.toSorted((a, b) => a[1] - b[1]).map(row => row[0]))];
  assert.equal(labels.length, count, source);
  assert.equal(labels.filter(i => trace.every(state => state[i])).length, fixed, source);
  let changes = 0;
  for (const [t, state] of trace.entries()) {
    const phase = Math.floor(dwell + (t % 4) / 4);
    assert.equal(state.filter(Boolean).length, counts[phase][Math.floor(t / 4) % source.length], source);
    if (!isDeepStrictEqual(state, trace[(t + 1) % trace.length])) changes++;
  }
  assert.equal(changes, (2 * releases - (dwell === 1 ? exchanges : 0)) * (period / source.length), source);
  return trace.map(state => labels.map(i => state[i]));
}

let observations = 0;
for (const dwell of [0.5, 1, 1.5]) {
  const external = jugglingLab(resolve(process.argv[2]), [...words], dwell);
  const inputs = [], observed = [], traces = new Map();
  for (const [index, source] of [...words].entries()) {
    const local = soloRun({ source, holds: true, dwell: 4 * dwell });
    local.trace = Array.from({ length: 4 * local.period }, (_, t) => local.picture((2*t+1)/8).heldFlags);
    const lab = external[index];
    const trace = check(source, dwell, local);
    assert.deepEqual(trace, check(source, dwell, lab), source);
    traces.set(source, trace);
    for (const { period, trace, count, rows } of [local, lab]) {
      inputs.push({ period, count, rows, word: [...source].map(Number), dwell: 8 * dwell, ticks: 8 });
      observed.push(trace);
      observations += trace.length;
    }
  }
  for (const [source, root] of [["333", "3"], ["3333333333", "3"], ["02460246", "0246"]]) {
    const unit = traces.get(root);
    const repeated = traces.get(source);
    assert.equal(repeated.length % unit.length, 0);
    for (const [index, state] of repeated.entries())
      assert.deepEqual(state, unit[index % unit.length], source);
  }
  const replays = lean(inputs);
  assert.equal(replays.length, inputs.length);
  for (const [index, [count, flags, replay]] of replays.entries()) {
    assert.equal(count, inputs[index].count);
    assert.equal(replay, true);
    assert.deepEqual(flags.filter((_, t) => t % 2), observed[index]);
  }
}
console.log(JSON.stringify({ words: words.size, engineCycles: words.size * 6, observations,
  examples: Object.fromEntries(examples.map(w => [w, analyse(w).period])) }, null, 2));
