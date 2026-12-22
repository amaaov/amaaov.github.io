import { adaptBackground, detectProps, makeBackground } from "./detection.mjs";
import { findFlights } from "./flights.mjs";
import { flightEvidenceFrames } from "./hand-guide.mjs";
import { PropTracker } from "./tracking.mjs";

export const MAX_WINDOW = 180;
export const SAMPLE_RATE = 30;

export function waitForMedia(video, event, signal) {
  return new Promise((resolve, reject) => {
    const cancel = new AbortController();
    const finish = (callback, value) => {
      clearTimeout(timeout);
      cancel.abort();
      signal?.removeEventListener("abort", stopped);
      callback(value);
    };
    const stopped = () => finish(reject, signal.reason);
    const timeout = setTimeout(() => finish(reject, new Error("The video took too long to respond.")), 12000);
    if (signal?.aborted) return stopped();
    signal?.addEventListener("abort", stopped, { once: true });
    video.addEventListener(event, () => finish(resolve), { signal: cancel.signal });
    video.addEventListener("error", () => finish(reject, new Error(
      "This browser could not read the video. Try another browser or an H.264 MP4 copy."
    )), { signal: cancel.signal });
  });
}

export function frameReader(video) {
  const canvas = document.createElement("canvas");
  const scale = 448 / Math.max(video.videoWidth, video.videoHeight);
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  return {
    width: canvas.width, height: canvas.height,
    pixels() {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    },
  };
}

export async function seek(video, time, signal) {
  if (Math.abs(video.currentTime - time) < 0.002 && !video.seeking) return;
  const ready = waitForMedia(video, "seeked", signal);
  video.currentTime = time;
  await ready;
}

export async function prepareBackground(video, start, end, read, signal) {
  const frames = [];
  const sampleEnd = Math.min(end, start + 2.8, video.duration - 0.025);
  for (let index = 0; index < 9; index++) {
    const time = start + (sampleEnd - start) * index / 8;
    await seek(video, Math.max(0, time), signal);
    frames.push(read.pixels());
  }
  return makeBackground(frames);
}

export function observeVideo(video, callback) {
  let id;
  let stopped = false;
  const native = typeof video.requestVideoFrameCallback === "function";
  const next = () => {
    if (stopped) return;
    id = native ? video.requestVideoFrameCallback(drawn) : requestAnimationFrame(drawn);
  };
  function drawn(_, metadata) {
    try {
      callback(metadata?.mediaTime ?? video.currentTime);
    } finally {
      next();
    }
  }
  next();
  return () => {
    stopped = true;
    if (native) video.cancelVideoFrameCallback(id);
    else cancelAnimationFrame(id);
  };
}

export function propScan(settings) {
  const tracker = new PropTracker();
  const overlay = new Map();
  let filtered = 0;
  return {
    trails: overlay,
    filtered: () => filtered,
    observe(time, points) {
      const tracks = tracker.update(time, points);
      overlay.set(Math.round(time * SAMPLE_RATE), tracks.map(({ id, points: samples }) => {
        const { x, y, rim } = samples.at(-1);
        return { id, x, y, ...(rim && { rim }) };
      }));
    },
    flights() { return findFlights(tracker.all(), settings, count => { filtered = count; }); },
    evidence(flights) { return flightEvidenceFrames(overlay, flights, SAMPLE_RATE); },
  };
}

export function flightScan(reader, settings, initial, live = false) {
  const scan = propScan(settings);
  let background = initial;
  let previous = -Infinity;
  return {
    ...scan,
    push(time) {
      if (time - previous < (1 / SAMPLE_RATE - 0.003)) return false;
      previous = time;
      const pixels = reader.pixels();
      background ??= new Float32Array(pixels);
      const points = detectProps(pixels, reader.width, reader.height, background, settings);
      adaptBackground(background, pixels, live ? 0.025 : 0.009);
      scan.observe(time, points);
      return true;
    },
  };
}

export function recordCamera(stream) {
  if (typeof MediaRecorder !== "function") return;
  try {
    const recorder = new MediaRecorder(stream, { videoBitsPerSecond: 2_000_000 });
    const chunks = [];
    const result = new Promise((resolve) => {
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      });
      recorder.addEventListener("error", () => resolve(), { once: true });
      recorder.addEventListener("stop", () => resolve(new Blob(chunks, { type: recorder.mimeType })), { once: true });
    });
    recorder.start();
    return async () => {
      if (recorder.state !== "inactive") recorder.stop();
      const clip = await result;
      return clip?.size ? clip : undefined;
    };
  } catch {
    return undefined;
  }
}
