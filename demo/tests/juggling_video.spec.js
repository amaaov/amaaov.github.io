const { test, expect } = require("@playwright/test");

const lab = "/demo/juggling_video/index.html";

test.beforeEach(({ page }) => {
  page.on("pageerror", error => { throw error; });
  page.on("requestfailed", request => {
    if (request.resourceType() === "script") throw new Error(`${request.url()} ${request.failure().errorText}`);
  });
});

async function openSyntheticVideo(page) {
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 280;
    canvas.height = 200;
    const context = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8" });
    const chunks = [];
    const recording = new Promise((resolve) => {
      recorder.ondataavailable = ({ data }) => chunks.push(data);
      recorder.onstop = () => resolve(new File(chunks, "synthetic.webm", { type: "video/webm" }));
    });
    const started = performance.now();
    const draw = () => {
      const elapsed = (performance.now() - started) / 1000;
      context.fillStyle = "#273645";
      context.fillRect(0, 0, 280, 200);
      if (elapsed > 0.25) {
        const phase = (elapsed - 0.25) % 1;
        context.fillStyle = "#d7f03a";
        context.beginPath();
        context.arc(78 + phase * 120, 65 + 240 * (phase - 0.5) ** 2, 11, 0, 2 * Math.PI);
        context.fill();
      }
    };
    draw();
    recorder.start();
    const interval = setInterval(draw, 1000 / 30);
    await new Promise((resolve) => setTimeout(resolve, 4550));
    clearInterval(interval);
    recorder.stop();
    const data = new DataTransfer();
    data.items.add(await recording);
    stream.getTracks().forEach((track) => track.stop());
    const input = document.querySelector("#file");
    input.files = data.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.locator("#status")).toContainText("Video ready");
}

test("tracks a selected video, reviews evidence, imports reference values and opens the full model", async ({ page }) => {
  await page.goto(lab);
  await expect(page.getByRole("button", { name: "Analyse window" })).toBeDisabled();
  await openSyntheticVideo(page);
  await page.getByLabel("End (s)", { exact: true }).fill("4");
  await page.getByRole("spinbutton", { name: "Objects in play" }).fill("1");
  const samples = Array.from({ length: 47 }, (_, index) => ({
    time: index / 10, left: [78 / 280, 0.625], right: [198 / 280, 0.625],
  }));
  const guide = { name: "hands.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ source: "synthetic.webm", aspect: 1.4, radius: 0.08, samples })) };
  await page.locator("#hand-file").setInputFiles(guide);
  await expect(page.locator("#hand-status")).toContainText("Flights must depart from and return near a hand.");
  await page.getByRole("button", { name: "Analyse window" }).click();
  await expect(page.locator("#status")).toContainText("candidate flights");
  await expect(page.locator("#analyse")).toBeEnabled();
  const catches = page.locator("[data-measurement=catches]");
  await expect(catches).toHaveText(/^[2-4]$/);
  const count = Number(await catches.textContent());
  await expect(page.locator("#timeline")).toBeVisible();
  await expect(page.locator("#unobserved-legend")).toBeVisible();

  await page.getByText("Review throws and catches").click();
  await expect(page.getByText(/Near hands/).first()).toContainText("left to right");
  await page.getByRole("button", { name: "Remove flight" }).first().click();
  await expect(catches).toHaveText(String(count - 1));
  await page.getByText("Compare with known values").click();
  await page.locator("#reference-file").setInputFiles({
    name: "reference.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ references: [{ file: "synthetic.webm", values: [
      { field: "catches", value: count - 1, tolerance: 0 }, { field: "siteswap", value: "1" },
      { field: "duration", value: 4.5 }, { field: "windowCatchesPerMinute", value: 40 }, { field: "dwellPercent", value: 45 },
    ] }] })),
  });
  await expect(page.getByText(`Catches · expected ${count - 1}`, { exact: false })).toContainText("within tolerance");
  await page.getByRole("button", { name: "Load calculator" }).click();
  const model = page.frameLocator("#model-frame");
  await expect(model.getByLabel("Siteswap", { exact: true }).first()).toHaveValue("1");
  await expect(model.getByRole("spinbutton", { name: "Mass per object (g)", exact: true })).toBeVisible();
  await expect(model.getByTestId("duration")).toHaveText("4 s");
  await page.getByRole("checkbox", { name: "Use known timing" }).check();
  await page.getByRole("button", { name: "Load calculator" }).click();
  await expect(model.getByTestId("duration")).toHaveText("4.5 s");
  await expect(model.getByTestId("dwellPercent")).toHaveText("45%");
  await expect(page.locator("[data-measurement=duration]")).toHaveText("4 s");

  await page.getByLabel("End (s)", { exact: true }).fill("4.3");
  await expect(page.locator("#result-status")).toContainText("extends beyond");
  await page.locator("#analysis-file").setInputFiles({
    name: "analysis.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ source: "synthetic.webm", window: { start: 0, end: 3.5 },
      flights: [{ release: 1, catchTime: 2, object: 1, source: "manual" }] })),
  });
  await expect(page.locator("#status")).toContainText("Loaded 1 flight");
  await expect(catches).toHaveText("1");
  await expect(page.locator("[data-measurement=duration]")).toHaveText("3.5 s");
});

test("analyses a live stream and keeps a reviewable replay", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = 300;
      canvas.height = 200;
      const context = canvas.getContext("2d");
      const stream = canvas.captureStream(30);
      const started = performance.now();
      function draw() {
        context.fillStyle = "#263849";
        context.fillRect(0, 0, 300, 200);
        const phase = ((performance.now() - started) / 1000) % 1;
        context.fillStyle = "#dbed63";
        context.beginPath();
        context.arc(83 + phase * 120, 61 + 260 * (phase - 0.5) ** 2, 10, 0, 2 * Math.PI);
        context.fill();
      }
      draw();
      const interval = setInterval(() => {
        if (stream.active) draw();
        else clearInterval(interval);
      }, 1000 / 30);
      return stream;
    };
  });
  await page.goto(lab);
  await page.getByRole("button", { name: "Use camera" }).click();
  await expect(page.locator("#status")).toContainText("Camera ready");
  await page.getByRole("button", { name: "Start camera analysis" }).click();
  await expect(page.locator("#play-time")).toHaveText(/^[2-9]\./);
  await page.getByRole("button", { name: "Stop analysis" }).click();
  await expect(page.locator("#status")).toContainText("Camera run ready for review");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeEnabled();
  await expect(page.locator("[data-measurement=catches]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close camera" })).toBeHidden();
});

test("keeps file controls available after an unreadable video on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(lab);
  await page.locator("#file").setInputFiles({
    name: "unreadable.mov", mimeType: "video/quicktime", buffer: Buffer.from("broken video"),
  });
  await expect(page.locator("#status")).toContainText("could not read the video");
  await expect(page.getByRole("button", { name: "Analyse window" })).toBeDisabled();
  await expect(page.locator("#file")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
});

test("identifies a source that has sound but no decodable video frames", async ({ page }) => {
  await page.goto(lab);
  const audio = Buffer.alloc(44 + 1600);
  audio.write("RIFF");
  audio.writeUInt32LE(audio.length - 8, 4);
  audio.write("WAVEfmt ", 8);
  audio.writeUInt32LE(16, 16);
  audio.writeUInt16LE(1, 20);
  audio.writeUInt16LE(1, 22);
  audio.writeUInt32LE(8000, 24);
  audio.writeUInt32LE(16000, 28);
  audio.writeUInt16LE(2, 32);
  audio.writeUInt16LE(16, 34);
  audio.write("data", 36);
  audio.writeUInt32LE(audio.length - 44, 40);
  await page.locator("#file").setInputFiles({ name: "audio-only.wav", mimeType: "audio/wav", buffer: audio });
  await expect(page.locator("#status")).toContainText("could not decode the video track");
  await expect(page.getByRole("button", { name: "Analyse window" })).toBeDisabled();
});

test("keeps contact evidence separate from a complete-flight assumption", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(lab);
  await openSyntheticVideo(page);
  await page.selectOption("#shape", "ring");
  await page.locator("#levels").fill("130");
  await page.getByLabel("Preview colour layer").check();
  await expect(page.locator("#layer")).toBeVisible();
  if (process.env.VIDEO_SHOTS) {
    await page.locator("#tracking").screenshot({path:process.env.VIDEO_SHOTS+"/tracking.png"});
  }
  await page.getByLabel("Preview colour layer").uncheck();
  await page.locator("#analysis-file").setInputFiles({
    name: "estimated.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ source: "synthetic.webm", values: { objects: 2 },
      window: { start: 0, end: 3 }, flights: [{ release: 1, catchTime: 2, object: 1, source: "estimated" }] })),
  });
  const held = page.locator("[data-measurement=k]");
  await expect(held).toHaveText("0 s");
  await expect(page.locator("[data-measurement=unobserved]")).toHaveText("3 s");
  await expect(page.locator("#state-bounds")).toContainText("κ 0 s to 2 s");
  if (process.env.VIDEO_SHOTS) {
    await page.locator(".results").screenshot({path:process.env.VIDEO_SHOTS+"/bounds.png"});
  }
  await page.locator("#complete-list").check();
  await expect(page.locator("#state-bounds")).toBeHidden();
  await expect(held).toHaveText("2 s");
  await page.locator("#complete-list").uncheck();
  await expect(held).toHaveText("0 s");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
