import { execFileSync } from "node:child_process";

const options = { cwd: new URL("../", import.meta.url), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 };

export function lean(samples, reference = "reference") {
  const args = ["env", "lean", "--run", "validation/Simulator.lean"];
  if (!samples) return JSON.parse(execFileSync("lake", [...args, reference], options));
  const input = samples.map(sample => JSON.stringify(sample)).join("\n") + "\n";
  return execFileSync("lake", args, { ...options, input }).trim().split("\n").map(line => JSON.parse(line));
}
