import assert from "node:assert/strict";
import { jugglingLab } from "./validation/external/juggling_lab.mjs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { lean } from "./validation/lean.mjs";
import { animate, loadGswap } from "./validation/external/gswap.mjs";

const root = resolve(process.argv[2]);
const gswap = loadGswap(resolve(root, "gswap"));
const { cases, pairs } = lean();
const vanilla = cases.map(([digits, count]) => [digits.join(""), count]);
const suite = [...vanilla, ...pairs];
assert.equal(vanilla.length, 1554);
assert.equal(pairs.length, 4);
const catalogue = readFileSync(resolve(root, "jlab/patterns/jboyce_siteswap list.jml"), "utf8")
  .split(/\r?\n/).filter(line => line.startsWith("pattern=")).map(line => line.slice(8).split(";")[0]);
assert.equal(catalogue.length, 214);
const extras = ["2T", "<3p|3p>", "<3p 3 3|3p 3 3>"];
const requests = [...suite.map(([source]) => source), ...catalogue, ...extras];
const lab = jugglingLab(root, requests);

function counters() {
  return { falseAccepts: [], falseRejects: [], counts: [], cycles: 0, rejected: [],
    frames: 0, contactErrors: [], wordChecks: 0, changedWords: [] };
}
const stats = { jlab: counters(), gswap: counters() };
const runs = [];
for (const [i, [source, count]] of suite.entries()) {
  const valid = count !== null;
  const accepted = { jlab: lab[i] !== null, gswap: gswap.validateSiteswap(source) };
  for (const [key, ok] of Object.entries(accepted)) {
    if (ok !== valid) stats[key][ok ? "falseAccepts" : "falseRejects"].push(source);
    if (!ok || !valid) continue;
    const actual = key === "jlab" ? lab[i].count : gswap.getNumberOfProps(source);
    if (actual !== count) stats[key].counts.push(source);
  }
  if (accepted.gswap && valid && !source.includes("0")) {
    const run = animate(gswap, source);
    assert.deepEqual(animate(gswap, source, 4), run, "Time step changed " + source);
    assert.equal(run.count, count);
    runs.push({ key: "gswap", source, run });
  }
}
for (const [i, run] of lab.entries()) {
  if (i >= suite.length) assert.ok(run, requests[i]);
  if (run) runs.push({ key: "jlab", source: requests[i], run });
}

const samples = runs.map(({ source, run }) => {
  const { count, period, rows } = run;
  const word = /^\d+$/.test(source) ? [...source].map(Number) : undefined;
  return { count, period, rows, word, ticks: 8, dwell: 4 };
});
const checks = lean(samples);
assert.equal(checks.length, samples.length);
runs.forEach(({ key, source, run }, i) => {
  const results = stats[key];
  results.cycles++;
  if (!checks[i]) return results.rejected.push(source);
  const [objects, trace, replays] = checks[i];
  assert.equal(objects, run.count, source);
  assert.equal(trace.length, run.period * 8 + 1);
  assert.equal(run.trace.length, run.period * 4);
  if (samples[i].word) {
    results.wordChecks++;
    if (replays !== true) results.changedWords.push(source);
  }
  if (source === "(2,2)" || source === "(2x,2x)") {
    const crossed = source.includes("x");
    for (const [, , height, from, to, hold] of run.rows) {
      assert.equal(height, 2);
      assert.equal(from !== to, crossed);
      assert.equal(hold, Number(key === "jlab" && !crossed));
    }
  }
  const midpoints = trace.filter((_, tick) => tick % 2 === 1);
  if (!isDeepStrictEqual(midpoints, run.trace)) results.contactErrors.push(source);
  results.frames += run.trace.length;
});
const witnesses = {};
for (const { key, source, run } of runs) {
  if (["13", "31", "2", "2T", "(2,2)", "(2x,2x)"].includes(source)) witnesses[key + " " + source] = run;
}
const report = { words: vanilla.length, pairs: pairs.length, catalogue: catalogue.length, extras,
  stats, witnesses };
console.log(JSON.stringify(report));
for (const results of Object.values(stats)) {
  for (const value of Object.values(results)) {
    if (Array.isArray(value) && value.length) process.exitCode = 1;
  }
}
