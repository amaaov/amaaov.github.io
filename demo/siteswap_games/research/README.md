# What can a siteswap puzzle tell you?

24 December 2026 · [Play](../index.html) · [New game designs](games.md) · [Classic puzzles and offline play sheet](classics.md) · [Measurements](results.json) · [Reproduce](#reproduction)

Three jugglers agree to throw twice to themselves and once to each partner over four beats. How long before every ball returns to its starting place in the sequence?

Open the [12-beat solution](../../gravilator/index.html#passing=012.012.120.201) and the [24-beat solution](../../gravilator/index.html#passing=012.021.102.210) in Gravilator. Both satisfy the same Passing Net board. The order of the passes changes which ball returns. A player who finds either solution has enough information to win the current game. Asking for both would make the order itself the puzzle.

A similar distinction turns up in Observer. A grip trace can fit several histories with different futures. Here are two designs worth testing first, followed by results for the other games. Every proposed rule below is an experiment. The [game guide](../README.md) describes the available controls.

## Six Queues, an extension of Observer

[Observer](../index.html#observer) already asks when two patterns fit the same counts. Extend the [holding topology study, Q42–43](../../../pages/20260819100800_grip_algebra/analysis/studies/observer.md) to a guessing game with six possible starting queues.

Use five balls, heights 3 through 7, one throw per beat, alternating hands, no gaps and a common half-beat dwell. The six aligned words below all cross on every throw. The number outside the hands alternates between five and four, giving the same α and ακ trace. A 1 in the queue means a landing is booked, starting with the ball due now.

Ask whether a specific string of throws permits uninterrupted play from the original queue. Reset before each question. Earlier throws still occupy their slots. After each throw, the next three slots must be booked because the next player action cannot reach them. This condition suffices here. If the slot three beats ahead is empty, throw 3. Otherwise throw 7 into the free slot just beyond the queue. Either choice preserves the required prefix for another step.

| Hidden loop | Queue | Can start with 33 | 34 | 4 | 5 |
|---|---|---|---|---|---|
| 3377 | 1110011 | Yes | No | No | No |
| 3737 | 1110101 | No | Yes | No | No |
| 3773 | 1110110 | No | No | No | No |
| 7337 | 1111001 | No | No | Yes | Yes |
| 7373 | 1111010 | No | No | Yes | No |
| 7733 | 1111100 | No | No | No | Yes |

**Three adaptive questions suffice in the worst case.** Start by asking about 3.

- Yes leaves the first three rows. Ask about 33. A yes identifies 3377. Otherwise 34 separates 3737 from 3773.
- No leaves the last three rows. Ask about 4. A no identifies 7733. Otherwise 5 separates 7337 from 7373.

Two binary answers can distinguish at most four cases. Three is optimal. The cost here counts questions, including a two-throw test as one question.

**A fixed list needs four questions.** Every nonempty test starting with 3 fails on all of the last three rows. Every other first throw fails on all of the first three. Each group of three needs at least two questions that vary inside that group. No single question can serve both groups, even with a longer test string. The four columns above meet this lower bound.

The [check](observations.mjs) compares the game with an independent absolute-time schedule for all one- and two-throw tests, checks every ordered triple of these tests and verifies the decision tree. The argument for longer strings is written above. Permitting empty beats changes the first menus. This result concerns reset questions about legal moves, separate from the launch timing experiments in Q44.

## Passing Net and Pass Relay

[Passing Net](../index.html#passing) has a small two-player vocabulary. With one mandatory self round and one exchange in the generator, only the two remaining rounds can vary in the totals. That gives three labelled boards. Regenerating a different seed cannot create more.

| Players | Distinct totals | Solutions per board, min–max | Boards allowing several return lengths |
|---|---:|---:|---:|
| 2 | 3 | 4–6 | 0 |
| 3 | 36 | 4–36 | 12 |
| 4 | 1,286 | 4–576 | 1,040 |

[Enumeration](passing.mjs) fixes player labels and counts the first beat as part of the solution. Form totals from the identity, one cycle visiting all players, and any two receiver permutations. Deduplicate the totals. Then try all ordered quadruples of permutations against them. A player can satisfy the totals without using the generator's original four rounds. The counts describe this construction space. They do not weight boards by seed frequency.

In each link a dot separates beats. The receivers are numbered from zero in sender order. A ball is thrown again three beats later. To restore both the routing phase and the next release time of each labelled ball, the length must be a multiple of four and three. Twelve also restores hand parity. In those twelve beats a ball starting on beat zero visits columns 0, 3, 2 and 1. Starting on another beat cyclically shifts the same four permutations. Moving the first permutation to the end conjugates the product, preserving its order. Multiply twelve by that order to get the full return length. The [studio](../../gravilator/puzzle.mjs) tracks the actual labels. The check compiles the saved examples and compares their durations with this calculation.

[Pass Relay](../index.html#relay) asks who has the ball after one to three flights. Of 6,000 prompts per team size, the answer was the starting player 2,809 times with two players, 2,014 with three and 1,684 with four. A ball can visit a partner and come back within a prompt. In a cooperative mode, measure how often everyone gets a turn before changing the distribution.

## What changes with difficulty?

For each game variant the two batches use seeds 0–499 and 10000–10499. Repeated boards count as repeated draws. [The data](results.json) preserve both batches separately. These are deterministic puzzle properties. No people were observed.

### Sudoku

One round fills every cell that has exactly one candidate at the beginning of that round. Each forced value must match the generated solution. This differs from counting clicks or filling cells as soon as they become forced during a scan.

| Mode | Given digits in the sample | Median rounds, batch 1 / 2 | Median forced cells initially, batch 1 / 2 |
|---|---:|---:|---:|
| Easy | 42 | 2 / 2 | 33 / 32 |
| Classic | 27–32 | 3 / 3 | 23 / 24 |
| Expert | 18 | 6 / 6 | 5 / 5 |

The live Expert generator removes clues in a different order from the prototype. These figures come from the [current generator](../sudoku.mjs). Classic and Expert both include four-round boards. A level name alone cannot tell a player how long a deduction will take.

Removing the two landing constraints admitted another ordinary Sudoku completion on 493 and 494 Classic boards respectively. This suggests a teaching exercise. Give the player two ordinary completions and ask them to point to a pair of competing landings. [Pelánek's study](https://arxiv.org/abs/1403.7373) distinguishes step complexity from dependencies in ordinary Sudoku. Testing the difficulty of this variant still requires players.

### Crossword

Suppose a player knows the length and ball count, sees fixed digits and crossings, but cannot interpret a clue name. Count legal completed grids, stopping at two. Allow repetitions across clues. With all valid decimal strings available, zero of 1,000 grids had a unique answer. Restricting the pool to 26 catalogue rhythms in 93 phases gave 16. If the rhythm of each clue is known but the starting phase remains open, all 1,000 were unique. [MathPickle's rotation exercise](https://mathpickle.com/project/siteswap-juggling-number-patterns/) illustrates this difference between knowing a rhythm and choosing its start.

In the catalogue model, adding a rest flag to every clue gave 115 unique grids. An odd-throw count gave 197. Both gave 515. Adding the number of distinct heights as well gave 1,000, but those properties together with length and ball count identified 22 of 26 rhythms individually. Keep the digit list opt-in. Test a weaker hint on one clue at a time and prefer a fact leaving at least two plausible rhythms. The all-clue experiment does not measure that interaction.

### Labyrinth

The 1,000 classic routes averaged 45.62 moves and 5.21 visited junctions of degree at least three. In 4,000 classic gates, always taking the middle value of the first missing digit succeeded 2,424 times (60.6%). Picking the smallest height range scored 59.5% with uniform tie breaks. Always choosing the first button scored 33.3%.

Phase gates give rotations of the same word, so the ranges tie by construction. The first button solved 1,304 of 4,000 phase gates and 1,391 of 4,000 bridge gates. A phase gate asks which start fits earlier bookings. A bridge gate gives three legal routes with different destinations. Test understanding by asking which landing prevented a move or which slot changed at the end. The observed button frequencies cannot answer that question.

## When should a second solution count?

[State Bridge](../index.html#bridge) and [Swap Ladder](../index.html#ladder) accept tied shortest solutions. A challenge to start a second route differently needs a stronger filter. Many tied routes share the same first move.

| Task | Eligible pairs | Several shortest routes | Several shortest first moves |
|---|---:|---:|---:|
| Three balls, height 5 | 69 | 27 | 20 |
| Three balls, height 7 | 1,096 | 851 | 388 |
| Ladder, 11 observed starts per batch | 389 | 297 | 248 |

The [route check](measure.mjs) counts ordered pairs at distances two through the height ceiling for bridges and two through five swaps for each sampled ladder start. It propagates counts and first choices only along edges that increase shortest distance by one. The complete bridge graphs have 10 and 35 states and 90 and 1,190 unequal ordered pairs before excluding one-step targets. Each edge represents one beat. [Lundmark's diagrams](https://users.mai.liu.se/hanlu09/juggling/) explain how simplified drawings compress transitions.

Try 11100 to 10110. Both 44 and 53 work in two beats. On the ladder, swap positions 1–2 and 3–4 in 4440 in either order to make 5313. In this example the two routes simply commute. A harder challenge could require two different sets of swaps.

[Orbit Cut](../index.html#orbit) admitted a one-tap solution on 766 of 1,000 draws. There were several winning cuts on 601 draws. The counts can overlap. Ask players to find every cut, or generate a round where no single tile suffices. For 561 the cuts leave 060 and 501, as in [Knutson's orbit example, pp. 6–7](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Allen%20Knutson%20-%20Siteswap%20FAQ.pdf#page=6).

## Reproduction

From the repository root with Node 22, run the following in a shell with pipeline failure detection.

~~~sh
set -o pipefail
cd demo/siteswap_games/research
node --test examples.test.mjs
node measure.mjs | cmp - results.json
~~~

[Grid search](grids.mjs) uses row, column and box constraints for the ordinary Sudoku counterexample search. For the live rules it calls the game's candidate function. The three-value arrays in the Sudoku data are minimum, median and maximum. The classic gate range score uses sixths of a point so that two- and three-way ties are exact. A mismatch calls for checking rule, catalogue and generator changes before replacing the snapshot. No game reads these files at runtime.
