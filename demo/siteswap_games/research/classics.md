# What can a single move change?

[Eight proposals](games.md) · [Measurements](classics.json) · [Build the offline play sheet](#reproduction)

Try these three problems before reading the solutions.

1. Six Queues. All six loops show the same grip. You can spend four digits on yes/no questions. Which question do you ask first?
2. Homecoming. The passing columns are `ABC ACB BCA BAC`. Swap one adjacent pair to bring nine labelled balls home in twelve beats.
3. Landing Slide. Read `56B7 9A8C DEF0 1234` as four rows of a sliding puzzle. Can you reach `5678 9ABC DEF0 1234` in six slides while keeping five balls throughout?

## Six Queues

In [Twenty Questions](https://cs.wellesley.edu/~cs204/assignments/twenty/20questions.html) the next question can depend on previous answers. Here you cannot simply ask whether the secret is in a chosen subset. You have to name throws that separate it.

Start with the [six aligned queues](README.md#six-queues-an-extension-of-observer). Each question tests a fresh copy. Ask whether the entire proposed sequence permits uninterrupted continuation at heights 3–7. A failed test gives no failure position. Charge the full sequence. The cost measures proposed digits, including rejected throws.

**Open with 36.** A yes leaves 3737 and 3773. Ask 34. Only 3737 says yes. After a no to 36, ask 4. A yes leaves 7337 and 7373, separated by 5. A no leaves 3377 and 7733, separated by 3. Every path costs four digits.

Why can't three digits suffice? A first question costing two leaves just one binary question, giving at most four outcomes. Every single-digit opener leaves 3377, 3737 and 3773 together. No single-digit test distinguishes any pair in that trio. Two remaining digits buy at most one useful answer there.

| Hidden loops | Adaptive questions | Fixed questions | Adaptive digits | Fixed digits |
|---|---:|---:|---:|---:|
| 3377, 3737, 3773, 7337, 7373, 7733 | 3 | 4 | 4 | 6 |
| 3337, 3373, 3733, 7333 | 2 | 3 | 5 | 6 |

Each column minimizes the worst cost under its own rule. The second row is a transfer puzzle. Four balls replace five. All four loops share the same grip trace with each other. Start with 33. A yes requires 333 or 334 to distinguish the remaining pair. After a no, 3 suffices. **Fewer candidates can cost more digits.**

The [search](classics.mjs) advances all candidate queues in parallel, retaining a failure marker for each eliminated origin. Two identical vectors have identical futures. Exhausting the finite graph therefore covers arbitrary finite tests. Keep a shortest representative per nonconstant answer pattern. For adaptive play minimize the price of the question plus the larger of its two remaining costs. For a fixed list minimize the cost of covering every pair with at least one separating question. The play sheet offers one representative per pattern.

The visible signs α (nothing held) and ακ (some held) alternate in both rounds. Each catch precedes release by half a beat. The [continuation model](../../../pages/20260819100800_grip_algebra/analysis/studies/observer.md) has no rests or retained twos. The player infers bookings from legal actions. Hand occupancy alone leaves all the candidates in a round possible.

## Homecoming

Each column lists receivers for A, B and C in sender order. Throw the same ball again three beats later. The four-column phase and the three release groups first align again after twelve beats. A ball starting in column 1 follows columns 1, 4, 3, 2. Check the other two starting groups as well.

The [original board](games.md#2-homecoming) requires two self throws and one to each partner per sender. Its 36 ordered solutions split into two bags of columns.

- All 12 orders of `ABC ABC BCA CAB` return after 12 beats.
- All 24 orders of `ABC ACB BAC CBA` return after 24 beats.

Reordering either bag can never switch between the two times. The first bag contains two identities and inverse cycles. Their product in any order is the identity. The second contains three transpositions and an identity. The product is odd, hence a transposition on three players. The original task works when players may rebuild the columns.

For a **swap-only** puzzle change the bag. In [ABC ACB BCA BAC](../../gravilator/index.html#passing=012.021.120.102), the balls released on beat 1 end up at B, C, A after twelve beats. The permutation takes three repetitions to undo. Swap columns 3 and 4 to get [ABC ACB BAC BCA](../../gravilator/index.html#passing=012.021.102.120). All three groups now return after twelve beats. Swapping 2 and 3 also works. Swapping 1 and 2 leaves the period at 36.

Of the 24 orders of this new bag, 12 return after 12 beats and 12 after 36. The [test](classics.test.mjs) compares every reported period in both experiments with Gravilator's labelled flight simulation. These are schedule periods. No physical performance is assumed.

## Landing Slide

The [ordinary sliding puzzle](https://cseweb.ucsd.edu/~ccalabro/essays/15_puzzle.pdf) moves one neighbour horizontally or vertically into the hole. Keep that move. Give the hole a second role as destination zero. Read cells from zero across each row. Let A through F stand for 10 through 15 on the larger board.

For a board with n cells, the tile in cell i names the beat p(i) where its throw lands. Choose the unique height in 0 through n−1 equal to `(p(i) − i) mod n`. This is a restricted inverse of the [siteswap permutation](https://www.math.clemson.edu/~macaule/papers/seniorthesis.pdf#page=15). Every destination occurs once. A tile in its own cell means height zero. The hole itself can have a positive height.

The average height counts balls. Before wrapping, the differences sum to zero because the labels permute the cell numbers. Each label smaller than its cell adds n when wrapped. **Count those labels, including the hole.** A slide is legal only if this count stays fixed. Only two cells need inspection on paper.

- On the 3 × 3 board start at `485 176 203`. Move tiles `2 1 7 8 5 6`. The target `456 780 123` decodes to nine fours.
- On the 4 × 4 board move `C 8 B 7 8 C` to reach sixteen fives. [Breadth-first search](slides.mjs) proves both six-move distances. It does not enumerate the entire 4 × 4 space.

**What changes in the hands?** Slide tile 2 in `456 728 103` into the hole. The throws change from `444473424` to `444453444`. With a held two, the first loop sometimes has two balls in hand and the second has at most one. With a thrown two, both peak at one. Both use four balls. The distinction between one and two held disappears in the sign ακ. The sheet shows the actual counts at half-beat intervals, with a held two and a half-beat dwell. The [holding calculator](../../holding_calculator/occupancy.mjs) checks the convention.

**Why deal by scrambling the goal?** Of 156,190 four-ball boards on 3 × 3, 13,855 have no legal slide. There are 18,849 connected components. The largest has 3,220 boards and the all-fours goal reaches 3,202. For example, `012 384 567` and `012 438 567` each have four inversions with the hole in the same corner. Ordinary sliding connects them by the parity criterion in Calabro's lemmas 1–2. Here neither can move. Scramble with legal slides from the goal and check the shortest distance before setting a move budget. A scramble can undo itself.

## The other six proposals

- **The Last Throw** is a version of [directed vertex geography](https://arxiv.org/abs/2108.09367). On the three-ball height-five graph, opening with 4 from `11100` forces a win with perfect play. Opening with 5 loses. A zero costs a turn. The [ten opening lists](classics.json) follow from recursively excluding every visited queue, including the current one. An empty list means no winning move.
- **Loop Workshop** can use domino rules. Give each card an entry and exit queue. Then remove the printed ends and ask the player to infer them. A throw string may have several possible entries.
- **Landing Repair** can borrow the one-exchange challenge from sorting puzzles. Ask for every repair before revealing any one. Keep printed heights fixed, unlike Landing Slide.
- **The Missing Beat** can hide the intact Sudoku grid. Make the player point to a broken column before rotating a row. Check whether ordinary digit conflicts already give the answer away.
- **Camera Challenge** can use the same question budget as Six Queues. Charge for a sample at a chosen phase. Include an answer for observations that leave multiple histories possible.
- **Orbit Partners** can use a partition puzzle. Give one player orbit membership and the other the target and weights. Check whether either player can solve it alone before calling the round cooperative.

Only the first of these six received a new search here. For a human trial, ask for a prediction and a reason before feedback. Compare different orders of the two queue rounds. In Homecoming, ask the team to explain a failed swap by tracking one ball. A solved screen is insufficient evidence of learning.

## Reproduction

From `demo/siteswap_games/research` with Node 22, run the following.

~~~sh
set -o pipefail
node --test examples.test.mjs classics.test.mjs
node measure_classics.mjs | cmp - classics.json
node measure.mjs | cmp - results.json
mkdir -p ../../../tmp/siteswap-games/logic
node playtest/build.mjs > ../../../tmp/siteswap-games/logic/play.html
~~~

Open the generated file directly in a browser. It embeds all three exercises, needs no server and stores no play history. The existing game menu and saved seeds are unchanged.
