export function parseSiteswap(source) {
  const beats = [];
  const text = String(source).trim();
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    if (character === " " || character === ".") {
      index += 1;
      continue;
    }
    if (character === "[") {
      const close = text.indexOf("]", index);
      if (close < 0) {
        throw new Error("unclosed multiplex");
      }
      const group = [];
      for (const inner of text.slice(index + 1, close)) {
        group.push(parseThrowHeight(inner));
      }
      if (group.length === 0) {
        throw new Error("empty multiplex");
      }
      beats.push(group);
      index = close + 1;
      continue;
    }
    beats.push([parseThrowHeight(character)]);
    index += 1;
  }
  if (beats.length === 0) {
    throw new Error("empty siteswap");
  }
  return beats;
}

export function parseVanillaSiteswap(source) {
  return parseSiteswap(source).map((beat) => {
    if (beat.length !== 1) {
      throw new Error("vanilla parser cannot read multiplex");
    }
    return beat[0];
  });
}

function parseThrowHeight(character) {
  if (character >= "0" && character <= "9") {
    return Number(character);
  }
  if (character >= "a" && character <= "z") {
    return 10 + character.charCodeAt(0) - 97;
  }
  throw new Error(`unsupported siteswap character: ${character}`);
}

export function asBeats(input) {
  if (typeof input === "string") {
    return parseSiteswap(input);
  }
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error("empty siteswap");
  }
  if (Array.isArray(input[0])) {
    return input;
  }
  return input.map((height) => [height]);
}

export function siteswapBallCount(input) {
  const beats = asBeats(input);
  const sum = beats.reduce((total, beat) => total + beat.reduce((subtotal, height) => subtotal + height, 0), 0);
  return sum / beats.length;
}

export function siteswapIsValid(input) {
  const beats = asBeats(input);
  const average = siteswapBallCount(beats);
  if (!Number.isInteger(average) || average < 1) {
    return false;
  }
  try {
    scheduleEvents(beats, true, beats.length * 4);
    return true;
  } catch {
    return false;
  }
}

export function handForBeat(beat) {
  return ((Math.floor(beat) % 2) + 2) % 2 === 0 ? 1 : 0;
}

function landingKey(landing) {
  return JSON.stringify(landing);
}

function advanceHands(landing) {
  const available = [[], []];
  for (let hand = 0; hand < 2; hand += 1) {
    available[hand] = landing[hand].shift();
    landing[hand].push([]);
  }
  return available;
}

function applyBeat(beats, landing, available, intro, throwHand, beat, holdTwos, record) {
  const heights = beats[((beat % beats.length) + beats.length) % beats.length];
  const events = [];
  for (const height of heights) {
    if (height === 0) {
      if (available[throwHand].length > 0) {
        throw new Error(`prop landing on 0 toss at beat ${beat}`);
      }
      continue;
    }
    let ball = available[throwHand].shift();
    if (ball === undefined) {
      ball = intro.shift();
    }
    if (ball === undefined) {
      throw new Error(`no prop available at beat ${beat}`);
    }
    const crossing = height % 2 === 1;
    const catchHand = crossing ? 1 - throwHand : throwHand;
    const hold = Boolean(holdTwos) && height === 2 && !crossing;
    if (record) {
      events.push({
        beat,
        height,
        ball,
        fromHand: throwHand,
        toHand: catchHand,
        hold,
        juggler: 0,
        targetJuggler: 0,
      });
    }
    landing[catchHand][height - 1].push(ball);
  }
  if (available[0].length > 0 || available[1].length > 0) {
    throw new Error(`prop landing with no toss at beat ${beat}`);
  }
  return events;
}

export function scheduleEvents(input, holdTwos = true, untilBeat = 64) {
  const beats = asBeats(input);
  const ballCount = siteswapBallCount(beats);
  if (!Number.isInteger(ballCount) || ballCount < 1) {
    throw new Error("siteswap ball count must be a positive integer");
  }
  const highest = beats.reduce((maxHeight, beat) => Math.max(maxHeight, ...beat), 0);
  const depth = Math.max(highest, 1);
  const landing = [
    Array.from({ length: depth }, () => []),
    Array.from({ length: depth }, () => []),
  ];
  const intro = Array.from({ length: ballCount }, (_, id) => id);
  const cycleTosses = [];
  let initComplete = false;
  let beat = 0;
  let throwHand = 1;
  let startKey = null;
  let cycleLength = 0;

  for (let step = 0; step < 2000; step += 1) {
    const available = advanceHands(landing);
    const recorded = applyBeat(
      beats,
      landing,
      available,
      intro,
      throwHand,
      beat,
      holdTwos,
      initComplete,
    );
    cycleTosses.push(...recorded);

    if (initComplete) {
      if (startKey === null) {
        startKey = landingKey(landing);
      } else if (beat > 0 && beat % beats.length === 0 && landingKey(landing) === startKey) {
        while (cycleTosses.length > 0 && cycleTosses[cycleTosses.length - 1].beat === beat) {
          cycleTosses.pop();
        }
        cycleLength = beat;
        break;
      }
    } else if (intro.length === 0 && (beat + 1) % beats.length === 0) {
      initComplete = true;
      beat = -1;
    }

    beat += 1;
    throwHand = 1 - throwHand;
  }

  if (cycleLength === 0) {
    throw new Error("pattern did not repeat");
  }

  const events = [];
  const earliest = -Math.max(highest, 8);
  const copies = Math.ceil(untilBeat / cycleLength) + 4;
  for (const toss of cycleTosses) {
    for (let copy = -4; copy <= copies; copy += 1) {
      const absolute = toss.beat + copy * cycleLength;
      if (absolute < earliest || absolute > untilBeat) {
        continue;
      }
      events.push({ ...toss, beat: absolute });
    }
  }
  return { beats, ballCount, highest, events, cycleLength };
}
