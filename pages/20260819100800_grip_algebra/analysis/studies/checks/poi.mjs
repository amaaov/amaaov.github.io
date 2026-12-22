import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarizeFlights } from "../../../../../demo/juggling_video/measurements.mjs";
import matrix from "../../../../20261118_poi_workshops/grip-matrix.js";
import { heldCount, occupancyState } from "../../../holding.js";
import { scheduleEvents } from "../../../siteswap.js";
import { retentionMetrics } from "../../../siteswap_metrics.js";
import { calculateHolding } from "../../../../../demo/holding_calculator/calculator.mjs";

const { drills, filterDrills, toTsv } = matrix;
const rows = drills();
assert.equal(toTsv(rows), readFileSync(new URL("../../../../20261118_poi_workshops/grip-matrix.tsv", import.meta.url), "utf8"));
assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
const single = rows.filter(row => [row.thumb, row.little].some(slot => slot.motion === "empty"));
const pairs = rows.length - single.length;
assert.equal(single.length, 2 * 2 * 13);
assert.equal(pairs, 2 * (13 ** 2 + 7 * 9 ** 2));
for (const hand of ["right", "left"]) {
  for (const [thumb, little] of [["circle","hang"], ["hang","circle"]]) {
    const choices = filterDrills(rows, {hand, thumb, little});
    assert.equal(choices.length, 6);
    assert.equal(filterDrills(choices, {thumbPlane: thumb === "circle" ? "side" : "none",
      littlePlane: little === "circle" ? "side" : "none"}).length, 2);
  }
}

function workshopRows(file, family) {
  const path = new URL("../../../../20261118_poi_workshops/data/" + file + ".tsv", import.meta.url);
  return readFileSync(path, "utf8").split("\n").map(line => line.split("\t")).filter(row => row[1] === family);
}
const swaps = workshopRows("otevaihdot", "roolien vaihto");
assert.equal(swaps.length,48);
const exchanges = workshopRows("heittomatriisi", "kahden poin heittovaihto");
const variants = {};
for (const [index,row] of exchanges.entries()) {
  assert.equal(row[0],"HV-" + (225 + index));
  const order = ["päällekkäinen","kopin kohdalla","koppi ennen toista heittoa","samanaikainen"][Math.floor(index / 16)];
  assert.equal(row[7],order);
  variants[order] = (variants[order] ?? 0) + 1;
}
assert.equal(exchanges.length,56);

// Both end frames are mixed. A is caught once, B released once.
let windows = 0;
for (let caught = 1; caught <= 9; caught++) for (let released = 1; released <= 9; released++) {
  const {values} = summarizeFlights([
    {object:1,release:-1,catchTime:caught},
    {object:2,release:released,catchTime:11},
  ], 0, 10, 2, {observedOnly:false});
  assert.equal(values.a, Math.max(0,caught-released));
  assert.equal(values.k, Math.max(0,released-caught));
  assert.equal(values.ak, 10-Math.abs(released-caught));
  windows++;
}

// Minimax over possible observations. One query returns both flags for a named poi.
function depth(states, labels, goal) {
  if (states.every(state => state[goal] === states[0][goal])) return 0;
  let best = Infinity;
  for (const label of labels) {
    const branches = Map.groupBy(states, state => state.flags[label]);
    if (branches.size === 1) continue;
    const rest = labels.filter(index => index !== label);
    let cost = 0;
    for (const subset of branches.values()) {
      if (cost + 1 >= best) break;
      cost = Math.max(cost, depth(subset, rest, goal));
    }
    best = Math.min(best, cost + 1);
  }
  return best;
}

let assignments = 0, totals = 0, decisions = 0;
for (let n = 1; n <= 9; n++) {
  const labels = Array.from({length:n}, (_, i) => i);
  const vectors = Array.from({length:2 ** n}, (_, mask) => labels.map(i => Boolean(mask & (1 << i))));
  const buckets = new Map();
  for (const left of vectors) for (const right of vectors) {
    const a = heldCount(left), b = heldCount(right);
    const group = labels.map(i => left[i] || right[i]);
    const q = heldCount(group);
    const shared = labels.filter(i => left[i] && right[i]).length;
    assert.equal(a + b, q + shared);
    const key = a * (n + 1) + b;
    if (!buckets.has(key)) buckets.set(key, {a,b,counts:new Set(),states:[]});
    const {counts,states} = buckets.get(key);
    counts.add(q);
    if (n <= 5 || (n <= 7 && left === vectors[2 ** a - 1])) {
      states.push({left, q, sign:occupancyState(group), flags:labels.map(i => 2 * left[i] + right[i])});
    }
    assignments++;
  }
  for (const {a,b,counts,states} of buckets.values()) {
    const low = Math.max(a,b), high = Math.min(n,a+b);
    assert.deepEqual([...counts].sort((x,y) => x-y), labels.map(i => low+i).filter(q => q <= high));
    totals++;
    if (n > 7) continue;
    for (const known of [true,false]) {
      if (!known && n > 5) continue;
      const candidates = known ? states.filter(state => state.left === vectors[2 ** a - 1]) : states;
      for (const goal of ["q","sign"]) {
        const fixed = low === high || (goal === "sign" && high < n);
        const prediction = fixed ? 0 : known ? Math.min(a,n-a) : n-1;
        assert.equal(depth(candidates,labels,goal), prediction, JSON.stringify({n,a,b,goal,known}));
        decisions++;
      }
    }
  }
}

const timings = [];
for (const [siteswap,dwellPercent,air,mixed] of [["3",25,15,15],["441",25,15,15],["55500",25,21,9],["3",75,0,30]]) {
  const {values,mismatches} = calculateHolding({siteswap,tempo:60,dwellPercent,duration:30});
  assert.deepEqual(mismatches,[]);
  assert.deepEqual([values.a,values.ak,values.k],[air,mixed,0]);
  const schedule = scheduleEvents(siteswap,true,30);
  const metrics = retentionMetrics({schedule,dwellRatio:dwellPercent/100,beatSeconds:1,holdTwos:true});
  const shares = [metrics.pAlpha,metrics.pPolymorphy,metrics.pKappa];
  assert.ok(shares.every((share,i) => Math.abs(share - [air/30,mixed/30,0][i]) < 1e-10));
  timings.push({siteswap,dwellPercent,seconds:[values.a,values.ak,values.k]});
}
console.log(JSON.stringify({single:single.length,pairs,swaps:swaps.length,variants,windows,assignments,totals,decisions,timings},null,2));
