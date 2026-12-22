export function createClock({ playing = true, time = 0 } = {}) {
  return { playing, time };
}

export function advanceClock(clock, dt) {
  if (!clock.playing) {
    return clock;
  }
  return { ...clock, time: clock.time + dt };
}

export function toggleClock(clock) {
  return { ...clock, playing: !clock.playing };
}

export function stepClock(clock, step = 1) {
  return { playing: false, time: clock.time + step };
}

export function freezeClock(clock) {
  return { ...clock, playing: false };
}

export function playClock(clock) {
  return { ...clock, playing: true };
}
