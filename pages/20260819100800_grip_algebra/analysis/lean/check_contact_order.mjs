import assert from "node:assert/strict";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { courtPicture } from "../../toss.js";
import { soloRun } from "./validation/engines.mjs";
import { jugglingLab } from "./validation/external/juggling_lab.mjs";
import { lean } from "./validation/lean.mjs";

// A column is one prop's entire history. Sorting permits one fixed relabelling.
function signature(trace) {
  const states = trace.map(flags => flags.map(Number).join(""));
  const changes = states.filter((s, i) => s !== states[(i + states.length - 1) % states.length]);
  if (!changes.length) changes.push(states[0]);
  return changes.map((_, phase) => {
    const cycle = changes.slice(phase).concat(changes.slice(0, phase));
    return [...cycle[0]].map((_, prop) => cycle.map(row => row[prop]).join("")).sort().join("/");
  }).sort()[0];
}
function sameOrder(a, b) {
  assert.ok(a.length > 0 && b.length > 0);
  let length = a.length;
  while (length % b.length) length += a.length;
  const expand = trace => Array.from({ length }, (_, i) => trace[i % trace.length]);
  return signature(expand(a)) === signature(expand(b));
}
assert.equal(signature([[1,0],[1,0],[0,0],[1,0]]), signature([[0,0],[0,1]]));
assert.notEqual(signature([[1,0],[0,1]]), signature([[1,0],[1,0]]));
assert.notEqual(signature([[1,0],[0,1]]), signature([[1,0],[0,0],[0,1]]));

const root = resolve(process.argv[2]);
const longer = process.argv[3] === "--longer";
const digits = longer ? lean(null, "longer") :
  lean().cases.filter(([w, count]) => count > 0 && !w.includes(1)).map(([w]) => w);
const words = digits.map(w => w.join(""));
assert.equal(words.length, longer ? 418 : 108);
const samples = [];
const boundaryErrors = [];
const dwells = longer ? [4, 8, 12] : [2, 4, 6, 8, 10, 12];
const geometry = { frames: 0, moved: 0 };
for (const dwell of dwells) {
  const external = jugglingLab(root, words, dwell / 8);
  for (const [i, source] of words.entries()) {
    const local = soloRun({ source, holds: true, dwell: dwell / 2 });
    const trace = Array.from({ length: local.period * 4 }, (_, tick) => {
      const timeBeat = (2 * tick + 1) / 8;
      const base = local.picture(timeBeat);
      const altered = courtPicture({ source, timeBeat, dwellRatio: dwell / 16, holdTwos: true,
        gravityScale: 1.4, hands: [{ x: 0.21, y: 0.74 }, { x: 0.79, y: 0.75 }] });
      assert.deepEqual(altered.heldFlags, base.heldFlags);
      geometry.frames++;
      if (base.positions.some((p, j) => p.x !== altered.positions[j].x || p.y !== altered.positions[j].y))
        geometry.moved++;
      return base.heldFlags;
    });
    samples.push({ source, dwell, engine: "local", ...local, trace });
    samples.push({ source, dwell, engine: "lab", ...external[i] });
  }
}
assert.ok(geometry.moved > 0);
const inputs = samples.map(({ period, count, rows, source, dwell }) =>
  ({ period, count, rows, word: [...source].map(Number), dwell, ticks: 8 }));
const checks = lean(inputs);
assert.equal(checks.length, samples.length);
const errors = [];
for (const [i, sample] of samples.entries()) {
  const { engine, source, count, dwell, trace } = sample;
  const [objects, flags, replay] = checks[i] ?? [];
  if (objects !== count || !replay || !isDeepStrictEqual(flags.filter((_, t) => t % 2), trace))
    errors.push([engine, source, dwell]);
}
const find = (source, dwell, engine) =>
  samples.find(s => s.source === source && s.dwell === dwell && s.engine === engine).trace;
// A throw at i is caught at i+h-1 for one beat of dwell.
// In this alphabet 0 is empty and 2 stays held.
function coincidence(source) {
  const heights = [...source].map(Number);
  return heights.some((h, i) => h > 2 && heights[(i + h - 1) % heights.length] > 2);
}
function changes(trace) {
  return trace.filter((state, i) => !isDeepStrictEqual(state, trace[(i + 1) % trace.length])).length;
}
for (const engine of ["lab", "local"]) {
  for (const w of words) {
    const [before, atBeat, after] = [4,8,12].map(d => changes(find(w, d, engine)));
    if (before !== after || (atBeat < before) !== coincidence(w)) boundaryErrors.push([engine, w]);
  }
}
const comparisons = [];
const across = [[4,8],[8,12],[4,12]];
const within = longer ? [] : [[2,6],[10,12]];
for (const [left, right] of [...within, ...across, ...dwells.map(d => [d,d])]) {
  const changed = words.filter(w => !sameOrder(find(w, left, "local"), find(w, right, "lab")));
  const crosses = left !== right && left <= 8 && 8 <= right;
  const unexpected = words.filter(w => changed.includes(w) !== (crosses && coincidence(w)));
  comparisons.push({ local: left / 8, lab: right / 8, changed: changed.length,
    missed: unexpected.length, examples: unexpected.slice(0, 5) });
}
const cascade = longer ? "33333" : "3";
const weights = dwells.map(d => find(cascade, d, "lab").slice(0, 4).map(flags => flags.filter(Boolean).length));
console.log(JSON.stringify({ words: words.length, predicted: words.filter(coincidence).length,
  cycles: samples.length, geometry, boundaryErrors, comparisons, weights, errors: errors.length, examples: errors.slice(0, 12) }));
if (errors.length || boundaryErrors.length || comparisons.some(c => c.missed)) process.exitCode = 1;
