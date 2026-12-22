import { flightScan, frameReader, MAX_WINDOW, observeVideo, prepareBackground, recordCamera, seek, waitForMedia } from "./video-source.mjs";

export function videoSession(video, events) {
  let media;
  let stream;
  let url;
  let operation;
  let revision = 0;
  let liveTime = 0;

  function releaseSource() {
    media?.abort();
    operation?.cancel();
    operation = undefined;
    stream?.getTracks().forEach((track) => track.stop());
    stream = undefined;
    video.pause();
    video.srcObject = null;
    video.removeAttribute("src");
    video.load();
    if (url) URL.revokeObjectURL(url);
    url = undefined;
  }

  async function load(blob, duration) {
    video.pause();
    video.srcObject = null;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    const loaded = waitForMedia(video, "loadeddata", media.signal);
    video.src = url;
    await loaded;
    if (!(video.videoWidth && video.videoHeight)) {
      throw new Error("This browser could not decode the video track. Try an H.264 MP4 copy.");
    }
    let length = duration ?? (Number.isFinite(video.duration) ? video.duration : undefined);
    if (!length && video.duration === Infinity) {
      const updated = waitForMedia(video, "durationchange", media.signal);
      video.currentTime = 1e7;
      await updated;
      length = video.duration;
      await seek(video, 0, media.signal);
    }
    if (!(length > 0)) throw new Error("The video does not have a readable duration.");
    video.pause();
    events.ready({ duration: length });
  }

  async function open(file) {
    const current = ++revision;
    releaseSource();
    media = new AbortController();
    events.loading(file?.name ?? "Webcam");
    try {
      if (file) return await load(file);
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Use HTTPS or localhost to open the camera.");
      const camera = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
      if (current !== revision) {
        camera.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = camera;
      const loaded = waitForMedia(video, "loadeddata", media.signal);
      video.srcObject = stream;
      await loaded;
      await video.play();
      events.ready({ live: true });
      for (const track of stream.getVideoTracks()) {
        track.addEventListener("ended", () => {
          if (stream !== camera) return;
          if (operation) operation.cancel();
          else close();
        }, { once: true });
      }
    } catch (error) {
      if (current !== revision) return;
      releaseSource();
      events.error(error.name === "NotAllowedError" ? "Camera permission was denied." : error.message);
    }
  }

  function close() {
    revision++;
    releaseSource();
    events.closed();
  }

  async function analyse(window, settings) {
    if (operation) return;
    const live = Boolean(stream);
    const controller = new AbortController();
    const current = ++revision;
    const origin = video.currentTime;
    operation = { cancel: () => controller.abort() };
    events.running(live);
    const reader = frameReader(video);
    let scan, stopFrames, stopRecorder;
    let lastTime = window?.start ?? 0;
    const from = window?.start ?? 0;
    let to = window?.end ?? 0;
    let scanFrom = from;
    let scanTo = to;
    let finishEarly = () => {};
    try {
      if (live) {
        liveTime = 0;
        stopRecorder = recordCamera(stream);
      } else {
        video.pause();
        scanFrom = Math.max(0, from - 1.45);
        scanTo = Math.min(video.duration, to + 1.45);
        const background = await prepareBackground(video, scanFrom, scanTo, reader, controller.signal);
        await seek(video, scanFrom, controller.signal);
        scan = flightScan(reader, settings, background);
        scan.push(scanFrom);
      }
      scan ??= flightScan(reader, settings, undefined, true);
      const done = new Promise((resolve, reject) => {
        const abort = () => resolve();
        controller.signal.addEventListener("abort", abort, { once: true });
        finishEarly = () => {
          controller.signal.removeEventListener("abort", abort);
          resolve();
        };
        video.addEventListener("ended", finishEarly, { signal: controller.signal });
        video.addEventListener("error", () => reject(new Error("Playback stopped while analysing the video.")), { signal: controller.signal });
        let first;
        stopFrames = observeVideo(video, (mediaTime) => {
          first ??= mediaTime;
          const time = live ? Math.max(0, mediaTime - first) : mediaTime;
          if (live) liveTime = time;
          if (controller.signal.aborted) return;
          lastTime = time;
          if (time >= (live ? MAX_WINDOW : scanTo)) return finishEarly();
          try {
            if (scan.push(time)) events.frame(time, live ? time / MAX_WINDOW : (time - from) / (to - from), scan.trails);
          } catch (error) {
            reject(error);
          }
        });
      });
      if (live) await done;
      else await Promise.all([video.play(), done]);
      stopFrames?.();
      if (current !== revision) return;
      if (live) to = liveTime;
      else {
        video.pause();
        if (controller.signal.aborted) to = Math.max(from, Math.min(to, lastTime));
      }
      if (to <= from && !live) return;
      const flights = scan.flights();
      events.results(flights, { start: from, end: to }, live, scan.evidence(flights), Boolean(settings.hands), scan.filtered());
      if (live) {
        const clip = await stopRecorder?.();
        if (current !== revision) return;
        stream?.getTracks().forEach((track) => track.stop());
        stream = undefined;
        if (clip && to > 0) await load(clip, to);
        else {
          video.srcObject = null;
          events.noRecording();
        }
      } else {
        await seek(video, controller.signal.aborted ? origin : from, media.signal);
      }
    } catch (error) {
      if (current === revision && !controller.signal.aborted) events.error(error.message, true);
    } finally {
      stopFrames?.();
      controller.abort();
      if (current !== revision) void stopRecorder?.();
      if (current === revision) {
        operation = undefined;
        events.idle();
      }
    }
  }

  return { open, close, analyse, time: () => stream && operation ? liveTime : video.currentTime,
    stop: () => operation?.cancel() };
}
