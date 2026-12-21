import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { routeCycles, isRepresentative } from "./validation/words.mjs";

const external = createRequire(resolve(process.argv[2], "index.js"));
const { Siteswap } = external(process.argv[3] ?? "./siteswap");
const { VanillaSiteswap } = external("./universal-siteswap");
const Calculator = external("./siteswap.js");
const validator = new (external("./jmlib"))().validator;
const { Generator } = external("./siteswap-generator");
const lines = execFileSync("lake", ["env", "lean", "--run", "validation/decimal.lean"], { encoding: "utf8" });
const reference = new Map(lines.trim().split("\n").map(line => {
  const [word, balls] = line.split(" ");
  return [word, Number(balls)];
}));

const classes = Array.from({ length: 6 }, () => new Set());
const counts = { inputs: 0, accepted: reference.size, invalidWithIntegralMean: 0, ballChecks: 0,
  periodChecks: 0, handsDoublePeriod: 0, multipleOrbits: 0 };
const differences = {};
function compare(key, word, observed, expected) {
  if (observed === expected) return;
  const row = differences[key] ??= { count: 0, examples: [] };
  row.count++;
  row.examples.push({ word, observed, expected });
}

for (let size = 1; size <= 6; size++) {
  for (let i = 0; i < 6 ** size; i++) {
    const word = i.toString(6).padStart(size, "0");
    const valid = reference.has(word);
    const balls = reference.get(word);
    counts.inputs++;
    if (!valid && [...word].reduce((n, d) => n + Number(d), 0) % size === 0)
      counts.invalidWithIntegralMean++;
    const a = new Siteswap(word);
    const b = VanillaSiteswap.Parse(word);
    const c = new Calculator(word);
    if (valid && !a.valid) compare("rejectedPeriod", word, a.period, size);
    compare("jmlib", word, validator.validateSite(word), valid);
    for (const [name, decision, value] of [["siteswap", a.valid, a.cardinality],
      ["universal", b.isValid, b.numObjects], ["calculator", c.valid, c.props]]) {
      compare(name, word, decision, valid);
      if (valid && decision) {
        counts.ballChecks++;
        compare(name + "Count", word, value, balls);
      }
    }
    if (!balls || !isRepresentative(word)) continue;
    classes[balls].add(word);
    const { orbits, period } = routeCycles(word);
    const order = orbits.reduce((a, b) => {
      let m = a;
      while (m % b) m += a;
      return m;
    }, 1);
    counts.periodChecks++;
    if (orbits.length > 1) counts.multipleOrbits++;
    compare("orbits", word, c.orbits.map(o => o.props).sort().join(), orbits.sort().join());
    compare("propPeriod", word, c.fullPeriod, order * size);
    if (period === c.fullPeriod * 2) counts.handsDoublePeriod++;
    compare("handPeriod", word, c.fullPeriod * (1 + c.fullPeriod % 2), period);
  }
}
function canonical(word) {
  return [...word].map((_, i) => word.slice(i) + word.slice(0, i)).sort()[0];
}
const generated = {};
for (let balls = 1; balls <= 5; balls++) {
  const words = Generator({ balls, period: { min: 1, max: 6 }, height: 5 });
  const result = new Set(words.map(ds => canonical(ds.join(""))));
  generated[balls] = result.size;
  compare("duplicates", balls, words.length, result.size);
  for (const word of result) compare("extra", word, classes[balls].has(word), true);
  for (const word of classes[balls]) compare("missing", word, result.has(word), true);
}
assert.equal(counts.inputs, 55986);
console.log(JSON.stringify({ counts, generated, differences }, null, 2));
if (Object.keys(differences).length) process.exitCode = 1;
