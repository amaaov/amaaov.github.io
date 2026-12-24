# Siteswap puzzles

Open [Crossword](index.html#crossword), [Sudoku](index.html#sudoku) or
[Labyrinth](index.html#labyrinth) over HTTP. For a local checkout, run
`python3 -m http.server 8765` from the repository root and visit
`http://localhost:8765/demos.html`.

[Research results for all nine games](research/README.md) · [Eight games to try next](research/games.md)

## Play

A throw of height 5 lands five beats later. Count around the pattern,
starting from the throw's beat. Zero reserves an empty beat. In a valid
loop every beat gets exactly one slot. For example, 531 sends the three
beats to slots 3, 2 and 1.

- Crossword uses the [basic patterns](../siteswaps.mjs). Use the clue,
  ball count and crossings to find a siteswap. Open Throw hint for the
  current clue's digits in ascending order. Changing clues hides them.
  Dark underlined digits are fixed. Tap a crossing again or press Space
  there to switch direction. The arrows beside a clue change patterns.
- Sudoku uses the digits 1 to 9 once per row, column and 3 × 3 box.
  Each row and column also needs nine different landing beats. For
  example, a 5 in position 1 and a 4 in position 2 both land on beat 6.
  The two strips show the current row and column. A double underline
  marks a conflict. Easy starts with 42 clues. Classic preserves the
  original generator. Expert aims for 18, retaining any clue needed to
  finish by forced moves. Toggle Pencil marks to record possibilities.
  Hint identifies a forced cell and explains the exclusions. Fill this
  digit applies it. Correct a flagged mistake before asking again.
- Labyrinth has four gates between the start and the flag. Move with
  the arrow keys, the direction pad or a tap on a neighbouring cell.
  At each gate, select one complete pattern or press 1, 2 or 3. If two
  throws land together, the game names the collision and lets you retry.
  Phase gates present rotations of one pattern. Read the queue from the
  left, with 1 for a booked landing and 0 for an empty slot. Bridge gates
  offer three legal sequences. Only one reaches the target. Mixed gates
  combine these with the original collision puzzles.
- [State Bridge](index.html#bridge) uses three balls and heights up to 5
  or 7. A throw books a free offset, then time advances one beat. If no
  ball is due the only choice is zero. The maximum offset is always free.
  For example, 45 takes 11100 through 11010 to 10101. Any shortest route
  wins. Undo a detour to get back within the limit.
- [Swap Ladder](index.html#ladder) turns adjacent heights a and b into
  b+1 and a−1. The landing times trade places. Keep heights in 0–9.
  Match the exact target in the shortest number of exchanges. The
  number on the left of the pair label is the keyboard shortcut.
- [Orbit Cut](index.html#orbit) follows each throw to the beat it lands
  on. Tap a throw to replace it with zero or to restore it. Remove whole
  cycles to leave the requested number of balls. For 561, either 060
  or 501 leaves two balls.

## Observer and holding topology

[Observer](index.html#observer) samples the [Holding Calculator](../holding_calculator/occupancy.mjs)
at dwell ratio 0.25, measuring the number outside the hands every half
beat. The signs describe none held (α), all held (κ) or a mixture (ακ).
Try the same loop with a held or thrown two. For 441 and 531 the counts
agree. Choose Both fit and use the crossing observation.

In Continuations, the test asks whether the proposed throws can start
an uninterrupted sequence with heights 3 through 7. Earlier throws
still occupy slots. After each step the next three slots must be booked
because later throws cannot reach them. In 3377 and 3737 both first
moves must be 3. Only 3377 permits 33. The answer reveals both queues.
See [Q42–Q46](../../pages/20260819100800_grip_algebra/analysis/studies/observer.md)
for the model and its limits. The game tests timing choices. It makes
no inference about the performer's grip geometry.

## Play together

[Passing Net](index.html#passing) and [Pass Relay](index.html#relay)
share one screen between two, three or four jugglers. Each juggler
sends once per beat. Every column assigns each receiver once. Throws to
oneself count. The ball is next thrown three beats later, including
the half-beat dwell. Use the receiver buttons, A–D or the number keys.

In Passing Net, work down a column, spending one count for each sender
and receiver pair. A choice must leave a matching for the remaining
senders. Completing a column reduces every row and column sum of the
remaining counts by one. Any schedule satisfying the counts wins.
In Pass Relay, pass the screen to the last receiver. Follow the marked
ball for one to three flights per turn, wrapping around four beats.

## Replay

Open a completed crossword clue, the selected completed Sudoku row, the
last unlocked gate or a game result in [Gravilator](../gravilator/README.md).
Swap Ladder also exports intermediate patterns. For an open bridge the
game appends a shortest route back to the start to make a repeatable
loop. Passing Net exports the actual route chosen by the players.
The studio opens in another tab. The puzzles keep their positions.

Use the number pad or type a digit in either grid. Backspace erases a
digit. Check marks incorrect entries. Hint fills a crossword cell, advances
the maze, explains a Sudoku step or suggests a move in the other games. Undo and Redo also work with Z
and Y.

## Return to a level

Regenerate level makes a fresh board in the current mode. Choosing a
different mode also starts a new seed. Older saves without a mode
reopen with the original rules. Choose an earlier seed from the
menu to return to its saved position. Each game keeps its ten most
recently generated levels with up to 120 edits per level. Generating
an eleventh replaces the oldest. The selected cell, clue or gate,
pencil marks, accepted moves and undo and redo stacks survive a reload.

The games use separate `localStorage` keys under `siteswap-games.v1.`
on the current origin. Clearing site data removes those saves. If the
browser blocks storage or runs out of space, the games show a warning
and keep the session in memory. Seeds depend on the catalogue order,
generator and random draw order. Preserve those inputs or migrate
saved levels before changing the generation rules.

## Generation checks

For a period of length n and zero-based position i, the landing slot
is `(i + height) % n`. The crossword generator enumerates valid orders
of each clue's throws and propagates digits common to all remaining
orders through crossings. If that stalls it supplies one digit and
continues until the grid is determined.

Sudoku adds two permutations modulo 9 and uses 9 for residue zero.
Each axis also permutes the sums of position and value. Adding a fixed
offset for the other axis preserves both permutations. Within each
triple, one axis has a common residue modulo 3 and the other has three
distinct residues. Their nine sums fill a box. Easy and Classic remove a digit only if
the other entries still force it. Reversing the removals therefore gives
a unique solution. Expert checks the whole chain after each extra removal.

The labyrinth is a spanning tree. The gates lie on the unique path from
start to exit. Each incorrect classic pair preserves the throw sum and fails
the shared siteswap validator.

From `demo/`, run `npm run test:puzzles` for generation, browser storage
logic and the static delivery budget. Run
`npx playwright test siteswap_games.spec.js siteswap_play.spec.js siteswaps.spec.js` for play
and navigation. Set `PUZZLE_PREVIEWS` to an existing output directory to
save the game screenshots.
