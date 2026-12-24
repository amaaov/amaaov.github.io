# Siteswap puzzles

Open [Crossword](index.html#crossword), [Sudoku](index.html#sudoku) or
[Labyrinth](index.html#labyrinth) over HTTP. For a local checkout, run
`python3 -m http.server 8765` from the repository root and visit
`http://localhost:8765/demos.html`.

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
  marks a conflict.
- Labyrinth has four gates between the start and the flag. Move with
  the arrow keys, the direction pad or a tap on a neighbouring cell.
  At each gate, select one complete pattern or press 1, 2 or 3. If two
  throws land together, the game names the collision and lets you retry.

Use the number pad or type a digit in either grid. Backspace erases a
digit. Check marks incorrect entries. Hint fills one cell, moves one
step toward the exit or opens a gate. Undo and Redo also work with Z
and Y.

## Return to a level

Regenerate level makes a fresh board. Choose an earlier seed from the
menu to return to its saved position. Each game keeps its ten most
recently generated levels with up to 120 edits per level. Generating
an eleventh replaces the oldest. The selected cell, clue or gate,
attempted answer and undo and redo stacks survive a reload.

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
distinct residues. Their nine sums fill a box. A digit can be removed
only when the other entries still force it. Reversing the removals
therefore gives a unique solution.

The labyrinth is a spanning tree. The gates lie on the unique path from
start to exit. Each incorrect pair preserves the throw sum and fails
the shared siteswap validator.

From `demo/`, run `npm run test:puzzles` for generation, browser storage
logic and the static delivery budget. Run
`npx playwright test siteswap_games.spec.js siteswaps.spec.js` for play
and navigation. Set `PUZZLE_PREVIEWS` to an existing output directory to
save the game screenshots.
