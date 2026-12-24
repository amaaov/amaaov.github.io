// Each state lists the occupants of fixed slots just after a catch.
import assert from "node:assert/strict";
import { analyseWalk, fromCatches } from "../../lean/validation/coverings.mjs";
import { optimalSeven, symmetricNine } from "../../lean/validation/symmetry.mjs";

function follow(word, start, spare) {
  const full = (new Set(word).size + 1) / 2;
  let frontier = new Map([[start, []]]);
  for (let i = 0; i < word.length; i++) {
    const release = word[(i + full) % word.length], incoming = word[(i + 1) % word.length];
    const next = new Map();
    for (const [slots, changes] of frontier) {
      assert.ok(slots.includes(release));
      const open = slots.replace(release, "-");
      assert.ok(!open.includes(incoming));
      for (let j = 0; j < open.length; j++) {
        if (open[j] !== "-") continue;
        const redirect = slots[j] === "-";
        if (redirect && !spare) continue;
        const occupied = open.slice(0, j) + incoming + open.slice(j + 1);
        const cost = changes.length + Number(redirect);
        if (!next.has(occupied) || cost < next.get(occupied).length)
          next.set(occupied, redirect ? [...changes, i + 1] : changes);
      }
    }
    frontier = next;
  }
  return frontier;
}

function report(word) {
  const n = new Set(word).size, path = fromCatches(n, word);
  assert.equal(analyseWalk(n, path).deadline, n);
  const start = [...new Set(word)].sort().filter(x => path[1] & (1 << (x-1))).join("");
  const boundaries = [start];
  do {
    const next = follow(word, boundaries.at(-1), false);
    assert.equal(next.size, 1);
    const [slots] = next.keys();
    assert.ok(!boundaries.slice(1).includes(slots));
    boundaries.push(slots);
  } while (boundaries.at(-1) !== start);

  const image = [...boundaries[1]].map(x => start.indexOf(x));
  const inversions = image.reduce((s, x, i) => s + image.slice(i+1).filter(y => y < x).length, 0);
  assert.equal(inversions % 2, ((n-1)/2 * word.length) % 2);
  const redirects = follow(word, start+"-", true).get(start+"-");
  return {word, boundaries, period: path.length * (boundaries.length-1), redirects: redirects ?? null};
}

const seven = optimalSeven().classes.map(({word}) => report(word));
const nine = symmetricNine(7).classes.map(({word}) => report(word));
assert.deepEqual([80,160,240].map(p => seven.filter(x => x.period === p).length), [2,4,8]);
assert.deepEqual(nine.map(x => x.period), [756,756]);
const tours = [report("123"), report("1231425312345"), ...seven, ...nine];
for (const tour of tours) {
  const [start, end] = tour.boundaries;
  const moved = [...start].filter((x, i) => end[i] !== x).length;
  // Here the nontrivial cycles are one swap, two swaps or a single triple.
  assert.equal(tour.redirects.length, [0, null, 3, 4, 6][moved]);
}
console.log(JSON.stringify(tours, null, 2));
