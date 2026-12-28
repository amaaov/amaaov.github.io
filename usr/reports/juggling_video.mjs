import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { detectionSettings, makeBackground } from "../../demo/juggling_video/detection.mjs";
import { handGuide, sameVideoName } from "../../demo/juggling_video/hand-guide.mjs";
import { compareExpected, studyParameters, summarizeFlights } from "../../demo/juggling_video/measurements.mjs";
import { flightScan, propScan, MAX_WINDOW, SAMPLE_RATE } from "../../demo/juggling_video/video-source.mjs";

function sourceInfo(file) {
  const source = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0", "-show_entries",
    "format=duration:stream=width,height:stream_side_data=rotation", "-of", "json", file,
  ], { encoding: "utf8" }));
  const stream = source.streams?.[0];
  if (!stream?.width || !stream.height) throw new Error("The file has no video frames.");
  const rotation = stream.side_data_list?.find((data) => Number.isFinite(data.rotation))?.rotation ?? 0;
  const [width, height] = Math.abs(rotation) % 180 === 90 ? [stream.height, stream.width] : [stream.width, stream.height];
  const scale = 448 / Math.max(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale), duration: Number(source.format.duration) };
}

async function scanVideo(file, source, start, end, settings) {
  const { width, height } = source;
  const from = Math.max(0, start - 1.45);
  const to = Math.min(end + 1.45, source.duration);
  const backgroundFrames = Math.floor(2.8 * SAMPLE_RATE) + 1;
  const frameSize = width * height * 4;
  let frame = Buffer.allocUnsafe(frameSize);
  let offset = 0;
  let index = 0;
  let scanner;
  const buffered = [];
  const child = spawn("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-nostdin", "-ss", String(from), "-i", file,
    "-an", "-t", String(to - from), "-vf", `fps=${SAMPLE_RATE},scale=${width}:${height}`,
    "-pix_fmt", "rgba", "-f", "rawvideo", "-",
  ], { stdio: ["ignore", "pipe", "inherit"] });
  const completion = once(child, "close");

  function feed(frameData) {
    frame = frameData;
    scanner.push(from + index / SAMPLE_RATE);
    index++;
  }

  function startScan() {
    const samples = Array.from({ length: 9 }, (_, sample) => buffered[Math.round(sample * (buffered.length - 1) / 8)]);
    scanner = flightScan({ width, height, pixels: () => frame }, settings, makeBackground(samples));
    const incoming = frame;
    for (const previous of buffered) feed(previous);
    frame = incoming;
    buffered.length = 0;
  }

  await Promise.all([completion.then(([code]) => {
    if (code !== 0) throw new Error("FFmpeg could not read the video.");
  }), (async () => {
    for await (const chunk of child.stdout) {
      for (let begin = 0; begin < chunk.length;) {
        const length = Math.min(chunk.length - begin, frameSize - offset);
        chunk.copy(frame, offset, begin, begin + length);
        begin += length;
        offset += length;
        if (offset !== frameSize) continue;
        if (scanner) feed(frame);
        else {
          buffered.push(frame);
          frame = Buffer.allocUnsafe(frameSize);
          if (buffered.length >= backgroundFrames) startScan();
        }
        offset = 0;
      }
    }
  })()]);
  if (!scanner && buffered.length) startScan();
  if (!scanner) throw new Error("The selected window has no video frames.");
  const flights = scanner.flights();
  return { flights, filtered: scanner.filtered(), frames: index, evidence: [...scanner.evidence(flights)] };
}

async function scanRings(file, source, start, end, settings) {
  const from = Math.max(0, start - 1.45);
  const to = Math.min(source.duration, end + 1.45);
  const python = fileURLToPath(new URL("./juggling_rings.py", import.meta.url));
  const child = spawn("python3", [
    python, file, String(source.width), String(source.height), String(from), String(to),
    JSON.stringify({ region: settings.region, colors: settings.colors }),
  ], { stdio: ["ignore", "pipe", "inherit"] });
  const complete = once(child, "close").then(([code]) => {
    if (code !== 0) throw new Error("Could not decode the video for ring analysis.");
  });
  const scan = propScan({ ...settings, shape: "ring", ring: true });
  let frames = 0;
  await Promise.all([complete, (async () => {
    for await (const line of createInterface({ input: child.stdout, crlfDelay: Infinity })) {
      scan.observe(from + frames / SAMPLE_RATE, JSON.parse(line));
      frames++;
    }
  })()]);
  if (!frames) throw new Error("The selected window has no video frames.");
  const flights = scan.flights();
  return { flights, filtered: scan.filtered(), frames, evidence: [...scan.evidence(flights)] };
}

async function main() {
  const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: { ring: { type: "boolean" }, reference: { type: "string" }, hands: { type: "string" }, start: { type: "string" }, end: { type: "string" }, objects: { type: "string" } },
  });
  if (positionals.length !== 1) {
    throw new Error("Usage: node usr/reports/juggling_video.mjs VIDEO [--ring] [--reference JSON] [--hands JSON] [--start SEC] [--end SEC] [--objects COUNT]");
  }
  const file = resolve(positionals[0]);
  const references = options.reference ? JSON.parse(await readFile(options.reference, "utf8")).references : [];
  const filename = basename(file);
  const reference = references.find((entry) => sameVideoName(entry.file, filename));
  const source = sourceInfo(file);
  const start = Number(options.start ?? 0);
  const end = Number(options.end ?? Math.min(source.duration, start + MAX_WINDOW));
  const objects = options.objects === undefined ? reference?.values.find(({ field }) => field === "objects")?.value : Number(options.objects);
  if (!(start >= 0 && end > start && end <= source.duration && end - start <= MAX_WINDOW)) {
    throw new Error("Use a window of up to 180 seconds within the video's duration.");
  }
  if (objects !== undefined && !(Number.isInteger(objects) && objects >= 1 && objects <= 100)) {
    throw new Error("Use an object count between 1 and 100.");
  }
  const handData = options.hands ? JSON.parse(await readFile(options.hands, "utf8")) : reference?.hands;
  const hands = handGuide(handData);
  if (options.hands && (!sameVideoName(handData?.source, filename) || !hands)) throw new Error("Choose a hand positions file for this video.");
  if (hands && (start < hands.start - 0.35 || end > hands.end + 0.35)) {
    throw new Error("Select a window covered by the loaded hand positions.");
  }
  const began = performance.now();
  const scan = options.ring ? scanRings : scanVideo;
  const { flights, frames, filtered, evidence } = await scan(file, source, start, end, detectionSettings({ ...reference?.settings, hands }));
  const observedOnly = true;
  const summary = summarizeFlights(flights, start, end, objects, { observedOnly });
  const complete = flights.filter(({ release, catchTime }) => release >= start && catchTime <= end);
  const values = { ...studyParameters(complete, objects), ...summary.values };
  const comparisons = compareExpected(values, reference?.values ?? []);
  process.stdout.write(JSON.stringify({
    source: filename, handGuided: Boolean(hands), observedOnly, window: { start, end }, frames, filtered, analysisMilliseconds: Math.round(performance.now() - began),
    values, comparisons, issue: summary.issue, bounds: summary.bounds, flights, evidence, holding: summary.segments,
  }, null, 2) + "\n");
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
