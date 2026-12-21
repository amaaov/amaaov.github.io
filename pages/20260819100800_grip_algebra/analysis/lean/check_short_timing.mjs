import assert from "node:assert/strict";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { jugglingLab } from "./validation/external/juggling_lab.mjs";
import { boundaries, eventCounts, immediateReturns } from "./validation/short-throws.mjs";
import { enumerate, isRepresentative } from "./validation/words.mjs";
import { signature } from "./validation/signature.mjs";

const longer = process.argv[3] === "--longer";
const words = [...enumerate(longer ? 7 : 6, 5, true)].filter(w =>
  (!longer || w.length === 7) && w.includes("1") && isRepresentative(w));
function changes(trace) {
  return trace.filter((state, i) => !isDeepStrictEqual(state, trace[(i + 1) % trace.length])).length;
}

function observedReturns(trace) {
  const states = trace.filter((state, i) => !isDeepStrictEqual(state, trace[(i + 1) % trace.length]));
  return states.filter((state, i) => state.some((held, label) =>
    !held && states.at(i - 1)[label] && states[(i + 1) % states.length][label])).length;
}

// Compare sampled labelled contacts on a 40-tick clock, including early releases across the seam.
function predict({ trace, period, count, rows }, dwell, earlyRelease) {
  const ticks = period * 40;
  const flights = rows.filter(row => !row[5]).map(([id, beat, height]) => {
    const shift = earlyRelease && height === 1 ? Math.max(0, dwell - 28) : 0;
    const duration = 40 * height + shift - (height === 1 && !earlyRelease ? 20 : dwell);
    return { id, start: 40 * beat - shift, duration };
  });
  return trace.map((_, t) => {
    const state = Array(count).fill(true);
    for (const { id, start, duration } of flights)
      if ((2*t + 1 - start + ticks) % ticks < duration) state[id] = false;
    return state;
  });
}

const results = [];
for (const dwell of [0.5, 0.75, 1, 1.25, 1.5, 1.6, 1.7]) {
  const samples = jugglingLab(resolve(process.argv[2]), words, dwell, 20);
  const result = { dwell, samples: 0, fixedTraceDifferences: 0,
    fixedCountDifferences: 0, fixedOrderDifferences: 0, earlyTraceDifferences: [], orderPredictionErrors: [], sameCountExample: null };
  for (const [i, sample] of samples.entries()) {
    const word = words[i];
    assert.equal(sample.trace.length, sample.period * 20);
    const fixed = predict(sample, dwell * 40, false);
    const early = predict(sample, dwell * 40, true);
    result.samples += sample.trace.length;
    const copies = sample.period / word.length;
    const expected = eventCounts(word, dwell * 4) * copies;
    assert.equal(changes(fixed), expected, word);
    const observed = changes(sample.trace);
    const pairs = [...word].filter((h, j) => h === "1" && word.at(j - 1) > "2").length;
    if (dwell === 1.7) assert.equal(observed, expected - pairs * copies, word);
    if (dwell === 1.6) {
      assert.equal(observedReturns(sample.trace), copies * immediateReturns(word, true), word);
      assert.equal(observedReturns(fixed), copies * immediateReturns(word, false), word);
    }
    const differs = signature(sample.trace) !== signature(fixed);
    const predicted = (dwell >= 1.5 && boundaries(word)[1] > 0) || (dwell === 1.7 && pairs > 0);
    if (differs !== predicted) result.orderPredictionErrors.push(word);
    if (differs) {
      result.fixedOrderDifferences++;
      if (observed === expected) result.sameCountExample ??= word;
    }
    if (observed !== expected) result.fixedCountDifferences++;
    if (!isDeepStrictEqual(sample.trace, fixed)) result.fixedTraceDifferences++;
    if (!isDeepStrictEqual(sample.trace, early)) result.earlyTraceDifferences.push(word);
    if (word === "123") result.example123 = { expected, observed };
  }
  assert.deepEqual(result.earlyTraceDifferences, []);
  assert.deepEqual(result.orderPredictionErrors, []);
  results.push(result);
}
console.log(JSON.stringify({ words: words.length, results }, null, 2));
