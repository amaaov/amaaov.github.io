function copyBoard(board) {
  return {
    size: board.size,
    toPlay: board.toPlay,
    consecutivePasses: board.consecutivePasses,
    phase: board.phase,
    agreed: board.agreed.slice(),
    intersections: board.intersections.map((stone) => (stone ? { color: stone.color, kind: stone.kind } : null)),
    dead: board.dead.slice(),
  };
}

function pointIndex(board, column, row) {
  return row * board.size + column;
}

function inBounds(board, column, row) {
  return column >= 0 && row >= 0 && column < board.size && row < board.size;
}

function oppositeColor(color) {
  return color === "black" ? "white" : "black";
}

export function createBoard(size = 9) {
  const count = size * size;
  return {
    size,
    toPlay: "black",
    consecutivePasses: 0,
    phase: "play",
    agreed: [],
    intersections: Array(count).fill(null),
    dead: Array(count).fill(false),
  };
}

export function place(board, column, row) {
  if (!inBounds(board, column, row)) {
    return board;
  }
  const index = pointIndex(board, column, row);
  if (board.phase === "play") {
    if (board.intersections[index]) {
      return board;
    }
    const next = copyBoard(board);
    next.intersections[index] = { color: next.toPlay, kind: "move" };
    next.toPlay = oppositeColor(next.toPlay);
    next.consecutivePasses = 0;
    return next;
  }
  if (board.phase === "stopped") {
    const next = copyBoard(board);
    next.agreed = [];
    if (board.intersections[index]?.kind === "fill") {
      next.intersections[index] = null;
      return next;
    }
    if (board.intersections[index]) {
      next.dead[index] = !next.dead[index];
      return next;
    }
    next.intersections[index] = { color: next.toPlay, kind: "fill" };
    return next;
  }
  return board;
}

export function pass(board) {
  if (board.phase !== "play") {
    return board;
  }
  const next = copyBoard(board);
  next.consecutivePasses += 1;
  next.toPlay = oppositeColor(next.toPlay);
  if (next.consecutivePasses >= 2) {
    next.phase = "stopped";
  }
  return next;
}

export function agree(board, color) {
  if (board.phase !== "stopped" || !["black", "white"].includes(color) || board.agreed.includes(color)) {
    return board;
  }
  const next = copyBoard(board);
  next.agreed.push(color);
  if (next.agreed.length === 2) next.phase = "ended";
  return next;
}

export function resume(board, requester = board.toPlay) {
  if (board.phase !== "stopped") {
    return board;
  }
  const next = copyBoard(board);
  next.phase = "play";
  next.agreed = [];
  next.consecutivePasses = 0;
  next.toPlay = oppositeColor(requester);
  next.dead = next.dead.map(() => false);
  next.intersections = next.intersections.map((stone) => {
    if (!stone || stone.kind === "fill") {
      return null;
    }
    return stone;
  });
  return next;
}

function liveColor(board, index) {
  const stone = board.intersections[index];
  if (!stone || board.dead[index]) {
    return null;
  }
  return stone.color;
}

function neighbors(board, index) {
  const column = index % board.size;
  const row = Math.floor(index / board.size);
  const adjacent = [
    [column - 1, row],
    [column + 1, row],
    [column, row - 1],
    [column, row + 1],
  ];
  return adjacent
    .filter(([nextColumn, nextRow]) => inBounds(board, nextColumn, nextRow))
    .map(([nextColumn, nextRow]) => pointIndex(board, nextColumn, nextRow));
}

export function areaCount(board) {
  const total = board.size * board.size;
  const owner = Array(total).fill(null);
  let blackStones = 0;
  let whiteStones = 0;
  for (let index = 0; index < total; index += 1) {
    const color = liveColor(board, index);
    if (color) {
      owner[index] = color;
      if (color === "black") {
        blackStones += 1;
      } else {
        whiteStones += 1;
      }
    }
  }
  const seen = Array(total).fill(false);
  for (let start = 0; start < total; start += 1) {
    if (owner[start] || seen[start]) {
      continue;
    }
    const region = [];
    const touching = new Set();
    const queue = [start];
    seen[start] = true;
    while (queue.length > 0) {
      const index = queue.shift();
      region.push(index);
      for (const neighbor of neighbors(board, index)) {
        const color = liveColor(board, neighbor);
        if (color) {
          touching.add(color);
          continue;
        }
        if (!seen[neighbor]) {
          seen[neighbor] = true;
          queue.push(neighbor);
        }
      }
    }
    if (touching.size === 1) {
      const color = touching.values().next().value;
      for (const index of region) {
        owner[index] = color;
      }
    }
  }
  let blackArea = blackStones;
  let whiteArea = whiteStones;
  for (let index = 0; index < total; index += 1) {
    if (liveColor(board, index)) {
      continue;
    }
    if (owner[index] === "black") {
      blackArea += 1;
    } else if (owner[index] === "white") {
      whiteArea += 1;
    }
  }
  return { black: blackArea, white: whiteArea };
}
