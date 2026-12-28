const { test, expect } = require("@playwright/test");

// Measure the rendered mix, including the filter response and delay feedback.
test.beforeEach(async ({ page }) => {
  await page.route("**/audio-test", route => route.fulfill({ contentType: "text/html", body: "<title>Mix</title>" }));
  await page.goto("/audio-test");
  await page.evaluate(() => {
    window.rms = (samples, start, end) => {
      const part = samples.subarray(Math.round(start * 24000), Math.round(end * 24000));
      return Math.sqrt(part.reduce((sum, x) => sum + x * x, 0) / part.length);
    };
  });
});

test("sewing atmosphere leaves bass space without losing the upper register", async ({ page }) => {
  const ratios = await page.evaluate(async () => {
    const { ensemble } = await import("/demo/sewing_patterns/mix.mjs");
    const { score } = await import("/demo/sewing_patterns/music.mjs");
    async function level(channel, hz) {
      const ctx = new OfflineAudioContext(1, 9600, 24000);
      const mix = ensemble(ctx, "reed");
      const bar = score("reed", "Sad")();
      const moves = bar.fx.moves;
      for (const name of ["level0", "level1"]) moves[name].points = [1];
      for (const name of ["room", "echo", "drive"]) moves[name].points = [0];
      mix.channels.at(-1).gain.value = 0;
      mix.play({ ...bar, events: [], fadeIn: 0 }, 0);
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = hz;
      gain.gain.value = .01;
      osc.connect(gain).connect(mix.channels[channel]);
      osc.start();
      mix.out.connect(ctx.destination);
      return rms((await ctx.startRendering()).getChannelData(0), .2, .4);
    }
    const ratio = async hz => await level(0, hz) / await level(1, hz);
    return [await ratio(80), await ratio(800)];
  });
  console.log("measure sewing pad / bass", ratios);
  expect(ratios[0]).toBeLessThan(.8);
  expect(ratios[1]).toBeCloseTo(1, 1);
});

test("Grip catch briefly lowers the accompaniment and lets it recover", async ({ page }) => {
  const levels = await page.evaluate(async () => {
    const { Sounds } = await import("/demo/grip_game/audio.mjs");
    async function render(backing, hit) {
      const sound = new Sounds(true, { backing });
      const ctx = sound.ctx = new OfflineAudioContext(1, 9600, 24000);
      sound.master = ctx.destination;
      sound.start(120, { style: "H" });
      clearInterval(sound.timer);
      if (hit) sound.play([0], 1, false);
      return (await ctx.startRendering()).getChannelData(0);
    }
    const music = await render(true, false), cue = await render(false, true);
    const mix = await render(true, true);
    const residual = mix.map((x, i) => x - cue[i]);
    const ratio = (a, b) => rms(residual, a, b) / rms(music, a, b);
    return [rms(cue, 0, .05), ratio(.02, .055), ratio(.31, .39)];
  });
  console.log("measure Grip cue, backing early / late", levels);
  expect(levels[0]).toBeGreaterThan(.01);
  expect(levels[1]).toBeLessThan(.85);
  expect(levels[1]).toBeGreaterThan(.5);
  expect(levels[2]).toBeCloseTo(1, 1);
});

test("holding delay and scatter keep the first bass pulse and damp later repeats", async ({ page }) => {
  const ratios = await page.evaluate(async () => {
    const { createCourtSoundEngine } = await import("/pages/20260819100800_grip_algebra/court_sound_engine.js");
    async function repeat(scatter) {
      const ctx = new OfflineAudioContext(1, 14400, 24000);
      // The offline clock starts only after the engine has scheduled the voice.
      ctx.resume = async () => {};
      const engine = createCourtSoundEngine({ AudioContextConstructor: function () { return ctx; } });
      await engine.setEnabled(true);
      const plan = {
        voices: [{ wave: "sine", frequency: 46, gain: .005, detuneCents: 0, phaseDelaySeconds: 0 }],
        lowpassFrequency: 2000, dry: 0, wet: scatter ? 0 : 1, pan: 0,
        delayTime: .2, feedback: .8, scatterTime: .2, scatterFeedback: .8,
        scatterGain: scatter ? 1 : 0,
      };
      engine.apply(plan);
      const pause = ctx.suspend(.12);
      const rendering = ctx.startRendering();
      await pause;
      engine.apply({ ...plan, silent: true });
      await OfflineAudioContext.prototype.resume.call(ctx);
      const data = (await rendering).getChannelData(0);
      return rms(data, .42, .51) / rms(data, .22, .31);
    }
    return [await repeat(false), await repeat(true)];
  });
  console.log("measure holding second / first", ratios);
  for (const ratio of ratios) {
    expect(ratio).toBeGreaterThan(.2);
    expect(ratio).toBeLessThan(.65);
  }
});

test("Morse solo and ensemble attenuate the selected frequency in the delay path", async ({ page }) => {
  const ratios = await page.evaluate(async () => {
    const { createEffectsChain } = await import("/demo/morse/js/synth/effects.js");
    const { createTrackDelay } = await import("/demo/morse/js/synth/ensemble-bus.js");
    async function echo(ensemble, frequency) {
      const ctx = new OfflineAudioContext(1, 9600, 24000);
      const bus = ensemble ? createTrackDelay(ctx) : createEffectsChain({}, ctx);
      bus.set({ frequency, delayMix: .4, delayMs: 180 });
      const tone = ctx.createOscillator();
      tone.frequency.value = frequency;
      tone.connect(bus.input);
      bus.output.connect(ctx.destination);
      tone.start(.05);
      tone.stop(.15);
      const samples = (await ctx.startRendering()).getChannelData(0);
      const dry = rms(samples, .08, .14);
      return rms(samples, .26, .32) / dry * (ensemble ? .84 : .6) / .4;
    }
    return Promise.all([echo(false, 300), echo(false, 1200), echo(true, 500)]);
  });
  console.log("measure Morse echo relative to unfiltered", ratios);
  for (const ratio of ratios) {
    expect(ratio).toBeGreaterThan(.35);
    expect(ratio).toBeLessThan(.7);
  }
});

test("Morse solo first echo overtakes the direct mark between 64% and 65% delay mix", async ({ page }) => {
  const ratios = await page.evaluate(async () => {
    const { renderSynthSamples } = await import("/demo/morse/js/synth/wav-render.js");
    const result = [];
    for (const delayMix of [.08, .64, .65, .9]) {
      const { samples } = await renderSynthSamples(".", {
        engine: "sine", frequency: 700, wpm: 20, release: .01,
        delayMix, delayMs: 180, feedback: 0, drive: 0,
      }, { sampleRate: 24000 });
      result.push(rms(samples, .24, .27) / rms(samples, .06, .09));
    }
    return result;
  });
  console.log("measure Morse first echo / direct", ratios);
  for (const ratio of ratios) expect(Number.isFinite(ratio)).toBe(true);
  expect(ratios[0]).toBeLessThan(1);
  expect(ratios[1]).toBeLessThan(1);
  expect(ratios[2]).toBeGreaterThan(1);
  expect(ratios[3]).toBeGreaterThan(1);
});

test("Morse WAV keeps a quiet gap between a dot and a dash with a one-dit delay", async ({ page }) => {
  const levels = await page.evaluate(async () => {
    const { renderSynthSamples } = await import("/demo/morse/js/synth/wav-render.js");
    const { samples } = await renderSynthSamples(".-", {
      engine: "sine", frequency: 700, wpm: 20, release: .01,
      delayMix: .08, delayMs: 60, feedback: .12,
    }, { sampleRate: 24000 });
    return [rms(samples, .06, .09), rms(samples, .12, .15), rms(samples, .25, .32)];
  });
  const [dot, gap, dash] = levels;
  expect(dot).toBeGreaterThan(.05);
  expect(dash).toBeGreaterThan(.05);
  expect(gap).toBeLessThan(dot * .065);
});
