import { offerSiteswaps } from "../siteswaps.mjs";
import { cosmologyState } from "../../pages/20260819100800_grip_algebra/court_cosmology.js";
import { applyCosmologySoundControls } from "../../pages/20260819100800_grip_algebra/court_cosmology_sound.js";
import { cascadeHoldingFlags, playbackTimeBeat, playbackWindowBeats } from "../../pages/20260819100800_grip_algebra/schedule.js";
import { courtPicture } from "../../pages/20260819100800_grip_algebra/toss.js";
import { initializeSiteswapInterface } from "../../pages/20260819100800_grip_algebra/siteswap_ui.js";
import { courtSoundPlan, occupancyChangeHand, soundDocumentOpen, soundSettingsFromForm } from "../../pages/20260819100800_grip_algebra/court_sound.js";
import { occupancyGateOpen, soloedSigns, soundEnvelopeClock, soundEnvelopePhase } from "../../pages/20260819100800_grip_algebra/court_sound_fx.js";
import { createCourtSoundEngine } from "../../pages/20260819100800_grip_algebra/court_sound_engine.js";
import { mountSoundSynthControls, writeSoundDisplays } from "../../pages/20260819100800_grip_algebra/court_sound_synth.js";
import { refreshTapeFace } from "../../pages/20260819100800_grip_algebra/court_sound_marks.js";
import {
  courtFrameShouldPaint,
  courtPlaybackActive,
  createAnimationScheduler,
  normalizedPointer,
  viewportProgress,
} from "../../pages/20260819100800_grip_algebra/animation_lifecycle.js";
import {
  appendCourtTrails,
  drawOccupancyTape,
  drawTossCourt,
  hexagonVertexIndex,
  recentStatePath,
} from "../../pages/20260819100800_grip_algebra/draw.js";
import { bindInspectorLayout, fitDisplayCanvas } from "../../pages/20260819100800_grip_algebra/simulator_layout.js";
import {
  applyNamedControlValues,
  applyRememberedDetails,
  readStoredSettings,
  rememberInteractiveSettings,
} from "../../pages/20260819100800_grip_algebra/settings_store.js";

const HANDS = [
  { x: 0.32, y: 0.84 },
  { x: 0.68, y: 0.84 },
];

function markHexagon(flags) {
  const nodes = document.querySelectorAll("[data-hex]");
  const active = hexagonVertexIndex(flags);
  nodes.forEach((node, index) => {
    node.classList.toggle("is-active", index === active);
  });
}

function fitCanvas(canvas, pixelRatio) {
  const bounds = canvas.getBoundingClientRect();
  return fitDisplayCanvas(canvas, pixelRatio, bounds.width, bounds.height);
}

function boot() {
  const form = document.getElementById("court-controls");
  const rememberRoot = form?.closest(".court-block") ?? form;
  mountSoundSynthControls(form?.querySelector(".sound-controls"), document.documentElement.lang);
  const stored = readStoredSettings();
  applyNamedControlValues(rememberRoot, stored.named);
  applyRememberedDetails(rememberRoot, stored.details);
  writeSoundDisplays(form?.querySelector(".sound-controls") ?? form);
  const court = document.getElementById("toss-court");
  const tape = document.getElementById("occupancy-tape");
  const readout = document.getElementById("state-path");
  const hexagon = document.getElementById("hexagon-panel");
  const canvases = [court, tape];
  const hostFrame = window.frameElement;
  const viewport = hostFrame?.ownerDocument.defaultView ?? window;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const courtPointer = { x: 0.5, y: 0.5 };
  let courtScrollProgress = 0.5;
  let courtVisible = false;
  let courtNeedsPaint = true;
  let scrollInputsDirty = true;
  let elapsed = 0;
  let controls = null;
  let inspector = null;

  function rememberSettings() {
    rememberInteractiveSettings({
      form,
      rememberRoot,
      inspector,
    });
  }

  const fitAll = () => {
    const pixelRatio = window.devicePixelRatio || 1;
    let changed = false;
    for (const canvas of canvases) {
      changed = fitCanvas(canvas, pixelRatio) || changed;
    }
    if (!changed) {
      return;
    }
    courtNeedsPaint = true;
  };

  const history = [];
  const courtTrails = [];
  const soundEngine = createCourtSoundEngine();
  let previousHeldFlags = [];
  let lastEventHand = null;
  let previousSoundState = null;
  let previousSoloKey = "";
  let soundStateChangedAt = 0;

  const clearPath = () => {
    elapsed = 0;
    history.length = 0;
    courtTrails.length = 0;
    previousHeldFlags = [];
    lastEventHand = null;
    previousSoundState = null;
    previousSoloKey = "";
    soundStateChangedAt = 0;
  };

  function soundEnabled() {
    return form.elements.namedItem("courtSound")?.checked === true;
  }

  function soundClockOpen() {
    if (soundEnabled()) {
      return true;
    }
    return form.elements.namedItem("patternCosmology")?.checked === true;
  }

  function updateSoundPresence() {
    soundEngine.setDocumentVisible(soundDocumentOpen(document.hidden));
    updateCourtActivity();
  }

  function applyCourtSound(pictured, weather) {
    const changedHand = occupancyChangeHand(
      previousHeldFlags,
      pictured.heldFlags ?? [],
      pictured.positions,
    );
    if (changedHand !== null) {
      lastEventHand = changedHand;
    }
    previousHeldFlags = pictured.heldFlags ?? [];
    applyCosmologySoundControls(form, weather);
    writeSoundDisplays(form.querySelector(".sound-controls") ?? form);
    const settings = soundSettingsFromForm(form);
    const nextPhase = soundEnvelopePhase(pictured.state, settings.solos);
    const soloKey = soloedSigns(settings.solos).join("+");
    const gateOpen = occupancyGateOpen(pictured.state, settings.solos);
    const clock = soundEnvelopeClock(previousSoundState, nextPhase, elapsed, {
      gateOpen,
      alreadyClosed: soloKey !== previousSoloKey && !gateOpen,
    });
    previousSoloKey = soloKey;
    if (clock) {
      previousSoundState = clock.phase;
      soundStateChangedAt = clock.changedAt;
    }
    if (!settings.enabled) {
      return;
    }
    const plan = courtSoundPlan({
      state: pictured.state,
      waves: settings.waves,
      effects: settings.effects,
      synth: settings.synth,
      synths: settings.synths,
      solos: settings.solos,
      eventHand: lastEventHand,
      pointer: courtPointer,
      scrollProgress: courtScrollProgress,
      timeSeconds: elapsed,
      stateAgeSeconds: Math.max(0, elapsed - soundStateChangedAt),
    });
    soundEngine.apply(plan);
    refreshTapeFace(form, soundEngine.tapeView());
  }

  function interactionOffset(pointer, scrollProgress) {
    if (motionPreference.matches) {
      return 0;
    }
    return (pointer.x - 0.5) * 0.6 + (scrollProgress - 0.5) * 0.3;
  }

  function updateScrollInputs() {
    scrollInputsDirty = false;
    if (courtVisible) {
      const { top, height } = court.getBoundingClientRect();
      const frameTop = hostFrame?.getBoundingClientRect().top ?? 0;
      courtScrollProgress = viewportProgress({ top: top + frameTop, height }, viewport.innerHeight);
    }
  }

  function paintCourt(advancing) {
    const pattern = controls.currentRequest();
    const cosmology = cosmologyState({
      elapsedSeconds: elapsed,
      source: pattern.source,
      enabled: pattern.cosmology,
    });
    const weather = cosmology.weather;
    const dwellRatio = weather
      ? Math.min(0.98, Math.max(0.05, pattern.dwellRatio + weather.modulation))
      : pattern.dwellRatio;
    const beatSeconds = weather ? pattern.beatSeconds * weather.tempoBend : pattern.beatSeconds;
    const baseTimeBeat = elapsed / beatSeconds;
    const windowBeats = playbackWindowBeats(cosmology.source, pattern.holdTwos);
    const timeBeat = playbackTimeBeat(
      baseTimeBeat + interactionOffset(courtPointer, courtScrollProgress),
      {
        reverse: pattern.reverse,
        windowBeats,
        loop: pattern.loop,
      },
    );
    if (!pattern.loop && controls.isPlaying() && baseTimeBeat >= windowBeats) {
      controls.setPlaying(false);
    }
    const pictured = courtPicture({
      source: cosmology.source,
      dwellRatio,
      holdTwos: pattern.holdTwos,
      timeBeat,
      hands: HANDS,
      gravityScale: weather?.gravity ?? 1,
      wind: weather ? { x: weather.windX, y: weather.windY } : { x: 0, y: 0 },
    });
    controls.updateState(pictured);
    const patternStatus = document.getElementById("pattern-status");
    if (
      patternStatus &&
      patternStatus.dataset.status !== "error" &&
      patternStatus.dataset.status !== "invalid"
    ) {
      patternStatus.textContent = cosmology.active && cosmology.source !== pattern.source
        ? cosmology.source
        : "";
    }
    if (advancing || courtTrails.length === 0) {
      appendCourtTrails(
        courtTrails,
        pictured,
        weather ? Math.round(80 + weather.storm * 70) : 80,
      );
    }
    drawTossCourt(court, pictured.positions, pictured.hands ?? HANDS, courtTrails, null, weather);
    if (advancing || history.length === 0) {
      history.push(pictured.state);
      if (history.length > 180) {
        history.shift();
      }
    }
    drawOccupancyTape(tape, history);
    readout.textContent = recentStatePath(history).join(" → ");
    applyCourtSound(pictured, weather);
    const cascade = cosmology.source === "3";
    hexagon.hidden = !cascade;
    if (cascade) {
      markHexagon(cascadeHoldingFlags(timeBeat, dwellRatio));
    }
    courtNeedsPaint = false;
  }

  const scheduler = createAnimationScheduler({
    onFrame({ deltaSeconds }) {
      if (scrollInputsDirty) {
        updateScrollInputs();
      }
      const courtAdvancing = scheduler.isActive("court") && deltaSeconds > 0;
      if (courtAdvancing) {
        elapsed += deltaSeconds;
      }
      if (courtFrameShouldPaint({
        courtVisible,
        needsPaint: courtNeedsPaint,
        soundEnabled: soundClockOpen(),
        advancing: courtAdvancing,
      })) {
        paintCourt(courtAdvancing);
      }
    },
  });

  function updateCourtActivity() {
    if (!controls) return;
    scheduler.setActive("court", courtPlaybackActive({
      playing: controls.isPlaying(),
      courtVisible,
      soundEnabled: soundClockOpen(),
    }));
  }

  function requestCourtPaint() {
    courtNeedsPaint = true;
    scheduler.requestRender();
  }

  const existing = Array.from(form.querySelectorAll("[data-pattern-source]"), button => button.dataset.patternSource);
  offerSiteswaps(document.getElementById("basic-siteswaps"), form.elements.namedItem("source"), existing);
  controls = initializeSiteswapInterface(form, {
    initialPlaying: !motionPreference.matches,
    onPatternChange() {
      if (!controls) return;
      history.length = 0;
      courtTrails.length = 0;
      previousHeldFlags = [];
      lastEventHand = null;
      previousSoundState = null;
      rememberSettings();
      requestCourtPaint();
    },
    onParametersChange() {
      if (!controls) return;
      history.length = 0;
      courtTrails.length = 0;
      previousHeldFlags = [];
      lastEventHand = null;
      previousSoundState = null;
      requestCourtPaint();
    },
    onPlaybackChange() {
      if (!controls) return;
      updateCourtActivity();
      requestCourtPaint();
    },
    onSoundChange() {
      if (!controls) return;
      const settings = soundSettingsFromForm(form);
      soundEngine.setEnabled(settings.enabled).then(() => {
        updateSoundPresence();
        requestCourtPaint();
      });
    },
    onStep() {
      if (!controls) return;
      elapsed += controls.currentRequest().beatSeconds / 4;
      requestCourtPaint();
    },
    onRestart() {
      if (!controls) return;
      clearPath();
      requestCourtPaint();
    },
  });

  function observeVisibility() {
    if (!("IntersectionObserver" in window)) {
      courtVisible = true;
      updateCourtActivity();
      updateSoundPresence();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      courtVisible = entry.isIntersecting && entry.intersectionRatio > 0;
      courtNeedsPaint ||= courtVisible;
      updateCourtActivity();
      updateSoundPresence();
      scrollInputsDirty = true;
      scheduler.requestRender();
    }, { threshold: 0.05 });
    observer.observe(court);
  }

  function bindPointer(canvas, onPointer) {
    canvas.addEventListener("pointermove", (event) => {
      if (motionPreference.matches) return;
      onPointer(normalizedPointer(event, canvas.getBoundingClientRect()));
      scheduler.requestRender();
    });
    canvas.addEventListener("pointerleave", () => {
      onPointer({ x: 0.5, y: 0.5 });
      scheduler.requestRender();
    });
  }

  bindPointer(court, (pointer) => {
    Object.assign(courtPointer, pointer);
    courtNeedsPaint = true;
  });

  inspector = bindInspectorLayout(form, {
    language: document.documentElement.lang,
    width: stored.inspector?.width,
    collapsed: stored.inspector?.collapsed,
    onLayoutChange() {
      fitAll();
      scheduler.requestRender();
      rememberSettings();
    },
  });
  rememberRoot?.addEventListener("input", rememberSettings);
  rememberRoot?.addEventListener("change", rememberSettings);
  rememberRoot?.addEventListener("toggle", rememberSettings, true);
  if (soundSettingsFromForm(form).enabled) {
    const startStoredSound = () => {
      soundEngine.setEnabled(true).then(() => {
        updateSoundPresence();
        requestCourtPaint();
      });
    };
    document.addEventListener("pointerdown", startStoredSound, { once: true });
  }
  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(() => {
      fitAll();
      scheduler.requestRender();
    });
    for (const canvas of canvases) {
      resizeObserver.observe(canvas);
    }
  }
  window.addEventListener("resize", () => {
    fitAll();
    scrollInputsDirty = true;
    scheduler.requestRender();
  });
  viewport.addEventListener("scroll", () => {
    scrollInputsDirty = true;
    const soundOn = soundEnabled();
    if (!motionPreference.matches) {
      courtNeedsPaint ||= courtVisible || soundOn;
    } else if (soundOn) {
      courtNeedsPaint = true;
    }
    if (!motionPreference.matches || soundOn) {
      scheduler.requestRender();
    }
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    scheduler.setDocumentVisible(!document.hidden);
    updateSoundPresence();
  });

  const onMotionPreferenceChange = (event) => {
    scheduler.setMotionAllowed(!event.matches);
    if (event.matches) {
      controls.setPlaying(false);
    }
    courtNeedsPaint = true;
    scheduler.requestRender();
  };
  motionPreference.addEventListener("change", onMotionPreferenceChange);

  if (viewport !== window) {
    const updateFrameHeight = () => {
      hostFrame.style.height = `${Math.ceil(document.querySelector(".animator").getBoundingClientRect().height)}px`;
    };
    const frameObserver = new ResizeObserver(updateFrameHeight);
    frameObserver.observe(document.querySelector(".animator"));
    updateFrameHeight();
    window.addEventListener("pagehide", () => frameObserver.disconnect(), { once: true });
  }

  scheduler.setMotionAllowed(!motionPreference.matches);
  fitAll();
  observeVisibility();
  scheduler.requestRender();
}

boot();
