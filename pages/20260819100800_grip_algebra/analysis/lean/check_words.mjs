import assert from "node:assert/strict";
import { analyse, enumerate, isRepresentative } from "./validation/words.mjs";

function verify(word, result) {
  const size = word.length;
  const heights = [...word].map(Number);
  const balls = heights.reduce((a, b) => a + b) / size;
  const coincident = heights.filter((h, i) => h > 2 && heights[(i + h - 1) % size] > 2);
  assert.equal(result.exchanges, coincident.length, word);
  assert.equal(result.fixed, result.fixedByOrbit, word);
  const paired = heights.every((h, i) => (h === 2) === (heights[(i + 1) % size] === 0));
  assert.equal(result.counts[1].every(n => n === 1), paired, word);
  assert.ok(result.exchanges >= 2 * result.releases - size, word);
  if (!coincident.length) assert.ok(2 * balls <= Math.max(...heights) + 2, word);
  for (const halfBeats of [1, 2, 3]) {
    const airborne = new Uint8Array(2 * size);
    for (let i = 0; i < size; i++) {
      if (heights[i] <= 2) continue;
      for (let offset = 0; offset < 2 * heights[i] - halfBeats; offset++)
        airborne[(2 * i + offset) % airborne.length]++;
    }
    for (let tick = 0; tick < airborne.length; tick++) {
      const phase = Math.floor((halfBeats + tick % 2) / 2);
      assert.equal(balls - airborne[tick], result.counts[phase][Math.floor(tick / 2)], word);
    }
  }
  return balls;
}

const stats = () => ({ classes: 0, withExchange: 0, withFixedProp: 0, constantAtOne: 0 });
function tally(row, { exchanges, fixed, counts }) {
  row.classes++;
  if (exchanges) row.withExchange++;
  if (fixed) row.withFixedProp++;
  if (counts[1].every(n => n === counts[1][0])) row.constantAtOne++;
}

const maxLength = 10;
const byLength = {}, byBalls = {}, total = stats();
const groups = new Map();
let words = 0;
const fiveWithoutExchange = [];
for (const word of enumerate(maxLength, 9)) {
  const result = analyse(word);
  const balls = verify(word, result);
  words++;
  const row = byLength[word.length] ??= { words: 0, ...stats() };
  row.words++;
  if (!isRepresentative(word)) continue;
  tally(row, result);
  tally(byBalls[balls] ??= stats(), result);
  tally(total, result);
  if (balls === 5 && !result.exchanges) fiveWithoutExchange.push(word);
  const key = [...word].sort().join("");
  const group = groups.get(key) ?? { size: 0, exchanges: new Set(), fixed: new Set(), periods: new Set() };
  group.size++;
  group.exchanges.add(result.exchanges);
  group.fixed.add(result.fixed);
  group.periods.add(result.period);
  groups.set(key, group);
}
let repeatedWords = 0;
for (let size = 1; size <= maxLength; size++) {
  let expected = 0;
  for (let d = 1; d <= size; d++) if (size % d === 0) expected += d * byLength[d].classes;
  assert.equal(byLength[size].words, expected);
  repeatedWords += expected - size * byLength[size].classes;
}
const comparable = [...groups.values()].filter(g => g.size > 1);
const multisets = {
  total: groups.size, comparable: comparable.length,
  differentExchangeCount: comparable.filter(g => g.exchanges.size > 1).length,
  bothZeroAndPositive: comparable.filter(g => g.exchanges.size > 1 && g.exchanges.has(0)).length,
  differentFixedCount: comparable.filter(g => g.fixed.size > 1).length,
  differentPeriod: comparable.filter(g => g.periods.size > 1).length,
};
console.log(JSON.stringify({ words, repeatedWords, ...total, multisets, fiveWithoutExchange, byLength, byBalls }, null, 2));
