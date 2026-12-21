import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

export function jugglingLab(root, requests, dwell = 0.5, samplesPerBeat = 4) {
  const output = execFileSync("java", ["-Djava.awt.headless=true", "-cp",
    "classes:jlab/src/main/resources:commons.jar:ortools.jar", "JugglingLabProbe", String(dwell), String(samplesPerBeat)], {
    cwd: root, encoding: "utf8", input: requests.join("\n") + "\n", maxBuffer: 64 * 1024 * 1024,
  });
  const lab = output.trim().split("\n").map(line => JSON.parse(line));
  assert.equal(lab.length, requests.length);
  return lab;
}
