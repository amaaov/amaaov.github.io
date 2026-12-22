import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as solo from "../../../siteswap.js";
import { holdingFlagsAtTime } from "../../../schedule.js";
import { courtPicture } from "../../../toss.js";
import { retentionMetrics } from "../../../siteswap_metrics.js";
import { occupancyProfile } from "../../../../../demo/holding_calculator/occupancy.mjs";
import { schedulePassingEvents } from "../../../../20260824170700_holding_topology_passing/passing_schedule.js";
import { passingCourtPicture } from "../../../../20260824170700_holding_topology_passing/passing_toss.js";
import { passingOccupancy } from "../../../../20260824170700_holding_topology_passing/passing_occupancy.js";

const cwd = fileURLToPath(new URL("../", import.meta.url));
const options = { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 };

export function firmware(cases, { midpoints = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "siteswap-"));
  const executable = join(dir, "court");
  const base = "../../../../demo/holding_topology_fm1/firmware";
  try {
    execFileSync(process.env.CC || "cc", ["-std=c11", "-O2", "-Wall", "-Wextra",
      "-I" + base + "/include", "-I" + base + "/src", "validation/firmware.c",
      ...["ht_siteswap", "ht_hand_style", "ht_mix"].map(name => base + "/src/" + name + ".c"),
      "-lm", "-o", executable], options);
    const input = cases.map(c => [c.source, Number(c.holds), c.dwell].join(" ")).join("\n") + "\n";
    return execFileSync(executable, midpoints ? ["--midpoints"] : [], { ...options, input }).trim().split("\n").map(line => JSON.parse(line));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function sample(schedule) {
  const period = schedule.cycleLength;
  const rows = (schedule.cycleTosses ?? schedule.events)
    .filter(e => e.beat >= 0 && e.beat < period && e.height > 0)
    .map(e => [e.ball, e.beat, e.height, e.fromHand, e.toHand, Number(e.hold)]);
  return { period, count: schedule.ballCount, rows };
}

export function soloRun({ source, holds, dwell }) {
  if (!solo.siteswapIsValid(source)) return null;
  const schedule = solo.scheduleEvents(source, holds, 256);
  const dwellRatio = dwell / 8;
  return {
    ...sample(schedule),
    picture: timeBeat => courtPicture({ source, timeBeat, dwellRatio, holdTwos: holds }),
    flags: time => holdingFlagsAtTime(schedule, time, dwellRatio),
    shares: () => retentionMetrics({ schedule, dwellRatio, beatSeconds: 0.4, holdTwos: holds })
      .occupancySharesByHeldCount,
    calculator: () => occupancyProfile(source, holds).measure(dwellRatio).distribution.toReversed(),
  };
}

export function passingRun({ source, holds, dwell }) {
  const schedule = schedulePassingEvents(source, holds);
  const dwellRatio = dwell / 8;
  return {
    ...sample(schedule),
    picture: timeBeat => passingCourtPicture({ source, timeBeat, dwellRatio, holdTwos: holds }),
    shares: () => passingOccupancy(schedule, dwellRatio).occupancyShares,
  };
}

export async function transitionEngine() {
  const base = new URL("../../../../20260819120100_transition_value/", import.meta.url);
  const siteswap = await import(new URL("siteswap.js", base));
  const { trajectoryPositions } = await import(new URL("toss.js", base));
  return ({ source, holds, dwell }) => {
    if (!siteswap.siteswapIsValid(source)) return null;
    return {
      ...sample(siteswap.scheduleEvents(source, holds, 256)),
      picture: timeBeat => trajectoryPositions({ source, timeBeat, dwellRatio: dwell / 8, holdTwos: holds }),
    };
  };
}
