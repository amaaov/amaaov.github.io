import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { mixedAssignmentCount, mixedGraphConnected, occupancyState } from "../../holding.js";
import { PASSING_PATTERNS } from "../../../20260824170700_holding_topology_passing/passing_patterns.js";
import { lean } from "./validation/lean.mjs";
import { firmware, passingRun, soloRun, transitionEngine } from "./validation/engines.mjs";

const { cases, states } = lean();
const symbols = ["∅", "κ", "α", "ακ"];
const labels = ["empty", "kappa", "alpha", "polymorphy"];
for (const [bits, [free, held]] of states) {
  assert.equal(occupancyState(bits), symbols[2 * Number(free) + Number(held)]);
}
for (let n = 0; n <= 8; n++) {
  const mixed = states.filter(([bits, [free, held]]) => bits.length === n && free && held);
  assert.equal(mixedAssignmentCount(n), mixed.length);
  assert.equal(mixedGraphConnected(n), n >= 3);
}
assert.equal(states.length, 511);
assert.equal(cases.length, 1554);
const vanilla = cases.map(([word, count]) => ({ source: word.join(""), count, dwell: 2, holds: true }));
const extra = [
  ["55500", 3], ["[25]550022[22]2", 3], ["2[22]", 3], ["555002[22]", null],
  ["(2,2)", 2], ["(2x,2x)", 2], ["(2,2x)", null], ["(4x,4x)", 4],
  ["([44],4)(0,0)([22],2)", 3], ["5(2,4)1", 3], ["(4x,2x)(2,4x)*", 3],
].flatMap(([source, count]) => [true, false].map(holds => ({ source, count, holds, dwell: 2 })));
const solo = [...vanilla, ...extra, ...[1, 4, 6].map(dwell => ({ source: "3", count: 3, holds: true, dwell }))];
const native = firmware(solo);
assert.equal(native.length, solo.length);
const runs = [];
const failures = [];
const stats = {};
function compare(label, actual, expected) {
  if (!isDeepStrictEqual(actual, expected)) failures.push({ label, expected, actual });
}
function register(engine, settings, run) {
  const { source, count, holds, dwell } = settings;
  const label = [engine, source, holds ? "hold" : "throw", dwell].join(" ");
  stats[engine] ??= { inputs: 0, cycles: 0, frames: 0 };
  stats[engine].inputs++;
  // A mathematically valid zero-object word is outside the playable domain.
  if (count !== undefined) compare(label + " valid", run !== null, count > 0);
  if (count === undefined) assert.ok(run, label);
  if (!run) return;
  if (count !== undefined) compare(label + " objects", run.count, count);
  const { period, rows } = run;
  if (/^\d+$/.test(source)) {
    const expected = Array.from({ length: period }, (_, i) => Number(source[i % source.length]));
    const emitted = Array(period).fill(0);
    for (const [, beat, height] of rows) emitted[beat] += height;
    compare(label + " complete word", emitted, expected);
  }
  for (const [prop, beat, height, from, to, hold] of rows) {
    compare(label + " hold", hold, Number(holds && height === 2 && from === to));
    if (/^\d+$/.test(source)) {
      compare(label + " height", height, Number(source[beat % source.length]));
      compare(label + " crossing", from !== to, height % 2 === 1);
    }
    assert.ok(prop < run.count && beat < period);
  }
  stats[engine].cycles++;
  runs.push({ engine, source, holds, label, run, sample: { period, count: run.count, rows, ticks: 4, dwell } });
}
solo.forEach((c, i) => {
  register("solo", c, soloRun(c));
  register("firmware", c, native[i]);
});
if (existsSync(new URL("../../../20260819120100_transition_value/siteswap.js", import.meta.url))) {
  const transition = await transitionEngine();
  for (const c of solo.filter(c => !c.source.includes("("))) register("transition", c, transition(c));
} else {
  console.warn("Transition Value draft unavailable. Its simulator was not checked.");
}
for (const { source } of PASSING_PATTERNS) {
  const c = { source, holds: true, dwell: 2 };
  register("passing", c, passingRun(c));
}

// The animation has a visibility floor. Check its boundary separately from physical timing.
const short = [3, 4, 6].map(dwell => {
  const run = soloRun({ source: "1", holds: true, dwell });
  const { period, count, rows } = run;
  return { run, sample: { period, count, rows, ticks: 4, dwell } };
});
const crossing = runs.find(r => r.engine === "solo" && r.source === "(2x,2x)" && r.holds).sample;
const missing = structuredClone(crossing);
missing.rows.pop();
const relabelled = structuredClone(crossing);
relabelled.rows[0][0] = relabelled.rows[1][0];
const falseHold = structuredClone(crossing);
falseHold.rows[0][5] = 1;
const results = lean([...runs, ...short].map(r => r.sample).concat(missing, relabelled, falseHold));
assert.equal(results.length, runs.length + 6);
assert.deepEqual(results.slice(runs.length + 2), [null, null, null, null]);
for (const { run } of short) assert.deepEqual(run.picture(0.25).heldFlags, [false]);
for (const [, trace] of results.slice(runs.length, runs.length + 2)) assert.deepEqual(trace[1], [true]);
assert.deepEqual(short[0].run.shares(), [0.25, 0.75]);
assert.deepEqual(short[0].run.calculator(), [0.25, 0.75]);
assert.deepEqual(short[1].run.shares(), [0, 1]);
assert.throws(short[2].run.shares, { code: "infeasible-retention-timing" });
for (const { run } of short.slice(1)) assert.deepEqual(run.calculator(), [0.05, 0.95]);
runs.forEach(({ engine, label, run, sample }, index) => {
  const result = results[index];
  if (!result) {
    failures.push({ label, reason: "Lean rejected the labelled schedule", sample });
    return;
  }
  const [objects, trace] = result;
  compare(label + " route count", objects, run.count);
  assert.equal(trace.length, run.period * 4 + 1);
  const shares = Array(objects + 1).fill(0);
  trace.forEach((flags, tick) => {
    const held = flags.filter(Boolean).length;
    if (tick < trace.length - 1) shares[held] += 1 / (trace.length - 1);
    const where = label + " tick " + tick;
    const time = tick / 4;
    if (run.trace) compare(where + " snapshot", run.trace[tick], flags);
    if (run.flags) compare(where + " schedule", run.flags(time), flags);
    if (run.picture) {
      const picture = run.picture(time);
      compare(where + " props", picture.heldFlags, flags);
      compare(where + " counts", [picture.held, picture.airborne], [held, objects - held]);
      const code = 2 * Number(held < objects) + Number(held > 0);
      if (engine === "passing") compare(where + " sign", picture.groupSign, labels[code]);
      else compare(where + " sign", picture.state, symbols[code]);
    }
    stats[engine].frames++;
  });
  for (const key of ["shares", "calculator"]) {
    if (!run[key]) continue;
    const actual = run[key]();
    if (actual.length !== shares.length || shares.some((v, i) => !(Math.abs(actual[i]-v) < 1e-10))) {
      failures.push({ label, key, expected: shares, actual });
    }
  }
});
console.log(JSON.stringify({ words: vanilla.length, states: states.length, stats, timingChecks: short.length, rejectedMutations: 3, failures: failures.length }));
if (failures.length) {
  const byCase = Object.groupBy(failures, failure => failure.label.split(" tick ")[0]);
  console.error(JSON.stringify(Object.fromEntries(Object.entries(byCase).map(([k, v]) => [k, v.length]))));
  for (const failure of failures.slice(0, 12)) console.error(JSON.stringify(failure));
  process.exitCode = 1;
}
