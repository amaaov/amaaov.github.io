import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { isRepresentative } from "./validation/words.mjs";

const { rows } = JSON.parse(readFileSync(new URL("./validation/boundaries.json", import.meta.url)));
const totals = [];
for (let balls = 1; balls <= 9; balls++) {
  const child = spawn("java", ["-Djava.awt.headless=true", "-cp",
    "classes:jlab/src/main/resources:commons.jar:ortools.jar", "jugglinglab.generator.SiteswapGenerator",
    String(balls), "9", "1-10", "-f", "-rot", "-se"], { cwd: process.argv[2], stdio: ["ignore", "pipe", "inherit"] });
  const finished = once(child, "close");
  const seen = new Set();
  const lengths = Array(10).fill(0);
  let classes = 0;
  for await (const line of createInterface({ input: child.stdout })) {
    const word = line.replaceAll("*", "").trim();
    assert.ok(word.length > 0 && word.length <= 10, line);
    let sum = 0, occupied = 0;
    for (let i = 0; i < word.length; i++) {
      const h = Number(word[i]);
      assert.ok(Number.isInteger(h) && word[i] !== " ", line);
      sum += h;
      occupied |= 1 << ((i + h) % word.length);
    }
    assert.equal(occupied, (1 << word.length) - 1, word);
    assert.equal(sum, balls * word.length, word);
    // Prefix keeps leading zeros significant. At most eleven decimal digits.
    const key = Number("1" + word);
    assert.ok(!seen.has(key), word);
    seen.add(key);
    lengths[word.length - 1]++;
    if (isRepresentative(word)) classes++;
  }
  assert.equal((await finished)[0], 0);
  assert.deepEqual(lengths, Object.values(rows).map(row => row.byBalls[balls]));
  totals.push({ balls, words: seen.size, classes });
}
console.log(JSON.stringify(totals, null, 2));
