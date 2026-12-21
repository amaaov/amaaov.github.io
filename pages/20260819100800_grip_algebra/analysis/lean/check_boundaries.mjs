import assert from "node:assert/strict";
import { enumerate, isRepresentative } from "./validation/words.mjs";
import { boundaries, eventCounts, immediateReturns, reverseTime } from "./validation/short-throws.mjs";

// A state records the occupied landing slots from now through beat eight.
// Count closed walks with a specified origin, independently of digit enumeration.
function closedWalks() {
  const totals = Array.from({ length: 11 }, () => Array(10).fill(0));
  const edges = Array.from({ length: 512 }, (_, state) => {
    const rest = state >> 1;
    if (!(state & 1)) return [rest];
    const targets = [];
    for (let bit = 1; bit < 512; bit *= 2) if (!(rest & bit)) targets.push(rest | bit);
    return targets;
  });
  for (let origin = 1; origin < 512; origin++) {
    const balls = origin.toString(2).split("1").length - 1;
    let paths = new Map([[origin, 1]]);
    for (let step = 1; step <= 10; step++) {
      const next = new Map();
      for (const [state, count] of paths)
        for (const target of edges[state]) next.set(target, (next.get(target) ?? 0) + count);
      totals[step][balls] += next.get(origin) ?? 0;
      paths = next;
    }
  }
  return totals;
}

const rows = {}, groups = new Map(), witnesses = {};
let paired = 0, pairedBothWays = 0, twelve = 0, writtenSeamOnly = 0;
let written = 0, classes = 0, changed = 0, flips = 0, naiveInvalid = 0;
for (const word of enumerate(10, 9, true)) {
  const length = word.length;
  const row = rows[length] ??= { byBalls: Array(10).fill(0), classes: 0, withOne: 0,
    neither: 0, exchangeOnly: 0, doubleCatchOnly: 0, both: 0 };
  const balls = [...word].reduce((sum, h) => sum + Number(h), 0) / length;
  row.byBalls[balls]++;
  written++;
  if (word.endsWith("1") && word.startsWith("2") && !word.includes("12")) writtenSeamOnly++;
  if (!isRepresentative(word)) continue;
  classes++;
  row.classes++;
  if (word.includes("1")) row.withOne++;
  const [a, b] = boundaries(word);
  const category = a ? (b ? "both" : "exchangeOnly") : (b ? "doubleCatchOnly" : "neither");
  row[category]++;
  const releases = [...word].filter(h => h !== "0" && h !== "2").length;
  for (const d of [3,4,5,6,7]) {
    const loss = d === 4 ? a : d === 6 ? b : 0;
    assert.equal(eventCounts(word, d), 2 * releases - loss, word);
  }
  const reversed = reverseTime(word);
  assert.equal(reverseTime(reversed), word);
  const [otherA, otherB] = boundaries(reversed);
  assert.equal(otherA, a);
  const releasesTogether = [...word].filter((h, j) => h === "1" && word.at(j - 1) > "2").length;
  assert.equal(releasesTogether, otherB, word);
  if (b) paired++;
  if (b && otherB) pairedBothWays++;
  if (b !== otherB) {
    changed++;
    if (!b || !otherB) {
      flips++;
      witnesses.reversal ??= { word, reversed, a, b, otherB };
    }
  }
  if ((word + word[0]).includes("12")) twelve++;
  const backward = [...word].reverse();
  const dual = backward.map(h => 9 - Number(h));
  assert.equal(new Set(dual.map((h, i) => (h + i) % length)).size, length);
  assert.equal(dual.reduce((a, b) => a + b) / length, 9 - balls);
  if (new Set(backward.map((h, i) => (Number(h) + i) % length)).size !== length) naiveInvalid++;
  if (!word.includes("1")) continue;
  assert.equal(immediateReturns(word, true) - immediateReturns(word, false), b, word);
  const key = [...word].sort().join("");
  const group = groups.get(key) ?? { size: 0, pairs: new Set() };
  group.size++;
  group.pairs.add(b);
  groups.set(key, group);
}
const totals = closedWalks();
const summary = {};
let formulaChecks = 0;
for (const [size, row] of Object.entries(rows)) {
  const p = Number(size);
  let rotations = 0;
  for (let d = 1; d <= p; d++) if (p % d === 0) rotations += d * rows[d].classes;
  assert.equal(rotations, totals[p].reduce((a, b) => a + b));
  assert.deepEqual(row.byBalls, totals[p]);
  for (const key of ["withOne", "both", "neither", "exchangeOnly", "doubleCatchOnly"])
    summary[key] = (summary[key] ?? 0) + row[key];
  for (let balls = 1; balls * p <= 9; balls++) {
    assert.equal(row.byBalls[balls], (balls + 1) ** p - balls ** p);
    formulaChecks++;
  }
}
const comparable = [...groups.values()].filter(g => g.size > 1);
console.log(JSON.stringify({ written, classes, summary, formulaChecks, naiveInvalid, twelve, writtenSeamOnly,
  reversal: { paired, pairedBothWays, changed, flips, witnesses },
  multisetsWithOne: { comparable: comparable.length,
    changed: comparable.filter(g => g.pairs.size > 1).length,
    flips: comparable.filter(g => g.pairs.size > 1 && g.pairs.has(0)).length }, rows }, null, 2));
