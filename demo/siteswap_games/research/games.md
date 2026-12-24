# Eight games to try with a pencil or the simulator

[Research results](README.md) · [Current games](../README.md)

These are proposals. Start with Six Queues for solo deduction and Homecoming for a team. Both have a worked example, an exact winning condition and a way to check a solution now.

## 1. Six Queues

One player circles a secret row in the [six-row table](README.md#six-queues-an-extension-of-observer). The other asks whether a throw or pair could begin at that point. Each question starts from the same hidden state. Answer yes or no. Identify the row within three questions.

For a second round, write down the entire list of questions before asking. Allow four. Compare the strategies. A harder scoring rule could charge per throw tested. The three-question proof covers only a flat cost per query.

## 2. Homecoming

Give three players four columns to fill. Every column assigns each receiver once. Over four columns each player must send twice to themselves and once to each partner. Follow the same labelled balls, with three beats between releases of each ball.

Build one schedule that returns the labels and routing phase after twelve beats, then a different schedule that takes twice as long. Keep the totals fixed. Check both [Gravilator replays](README.md) after predicting which is longer. Ask each player to trace one ball through the first twelve beats. For a harder round, hide the target length and ask for every attainable length on that board.

## 3. Loop Workshop

Write 4, 51 and 41 on separate cards. Start at 11100. Use each card once without changing the order of its digits. Finish at 11100 without a collision. In the solution 4 takes the queue to 11010, 51 keeps it there and 41 brings it back. [Raiko's lesson on 45141](https://users.ics.aalto.fi/praiko/juggling/lesson18.html) teaches the underlying transitions.

Deal a second set with a spare card. Score how many cards fit before closing the loop. A generator can search pairs of queue and unused card set to verify the maximum. Repeated cards need distinct identities only if their costs differ.

## 4. Landing Repair

Give the player 432. All three throws compete for the same landing. Exchange two digits without changing their heights. Find all repairs. The accepted answers are 342, 234 and 423. A player earns one point for each distinct repair and one for naming the original collision.

For a larger board, permit one missing digit and one transposition. Show the inventory. Enumerate legal repairs before dealing. This game moves printed digits. Swap Ladder changes the two heights when exchanging their landing times.

## 5. The Last Throw

Draw a height-five State Bridge queue, mark it visited and alternate legal moves. No move may revisit a marked queue. A zero consumes a turn when no ball is due. A player who cannot move loses. From 11100, the self-loop 3 is already forbidden. Choose 4 or 5.

Use the ten-state board first. Analyse positions by recording both the current queue and the visited set. A position wins if a permitted move leaves the opponent a losing position. Stop when no unvisited successor remains. Compare openings before offering a competitive mode.

## 6. The Missing Beat

Deal a valid grid and a second copy with one whole row shifted cyclically. The shifted row still works as a standalone siteswap. The player must find the damaged row and reverse the shift. Start with a completed [Sudoku](../index.html#sudoku) and move the top row one place right.

Check the columns, boxes and both sets of landing beats. Accept every restoration satisfying all rules. To guarantee a unique answer, test the eight nontrivial shifts of every row before dealing. A second player can choose the corruption and try to minimize the visible conflicts.

## 7. Camera Challenge

Open [531 in Gravilator](../../gravilator/index.html#siteswap=531). Hide the full-loop measurements from the guessing player. Set Interval to 0.22 seconds and First snapshot to 0.05 seconds. Ask which grip states occur between snapshots. Let the player move the first sample by half a beat to 0.16 seconds before answering.

With the studio's half-beat dwell, sampling inside each free interval misses every mixed interval. Shifting by half a beat exchanges the two. Stop away from release and catch boundaries. Award a point for predicting the hidden sign and another for choosing the offset that exposes it. Test uneven timing separately.

## 8. Orbit Partners

One player sees a siteswap. The other sees its landing arrows and a target inventory. Neither may say a height. The first can describe which positions have equal heights. The second can describe a cycle using beat numbers. Together choose all positions to remove. A legal cut removes complete cycles.

For 561, leave two balls. Then restore the board and leave two balls by cutting the complementary orbit. In later rounds ask for a partition into specified inventories. Verify feasibility by assigning each orbit, with weight equal to its height sum divided by the period, to one group.

## First playtest

Use fresh puzzles for each person. Alternate which version comes first. After a solved example, ask for a prediction on a new one before showing a hint or replay. Record the first answer, the reason given, the number of questions or hints and whether the player can solve the new example. A good counterexample to the teaching hypothesis is a player who finishes the guided round and repeats the same reasoning error on the next one.

For team games, record who made each decision and whether anyone went an entire round without choosing. For camera tasks, offer a still timeline alongside replay. Keep the results of any physical juggling trial separate from screen-based decisions.
