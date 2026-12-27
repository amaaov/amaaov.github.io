# The Memory of Zero

**Author:** amaaov

**Prepared:** 27 December 2026 · English · Research essay · Draft

[Read the illustrated essay and try the two clocks](20261227143940_the_memory_of_zero.html)

---

I wanted to practise a three-ball flash with a pause between attempts. Throw all three balls, catch them and wait until it’s time to go again. It took some [work on paper](20260819100800_grip_algebra_en.html) to get the balls back into the right hands. What interests me now is the word *rest*.

At the end of the flash I have two balls in one hand and one in the other. The next throw can wait until tomorrow. If that pause counts as zero, what do I call it when I put the balls down?

Set them down one at a time. Leave the last one in your palm long enough to decide whether you’re going to throw it again. Then lay it beside the others.

## The last ball

Keep your eye on the three balls on the floor. If I ask how many of the three you’re holding, the answer is none. I can still point to each of the three you’re leaving alone.

Now count only the balls in the exercise. A ball belongs for as long as you hold it or there’s still a catch you mean to make and can make. Pick one up and throw it. For a little while your hands are just as empty as before and there’s a great deal to do about it.

In [Holding Topology](20260819100800_grip_algebra/analysis/studies/atlas/index.html#Q80) I can ask two questions about the exercise. Is anything in play free? Is anything in play held? With the ball on its way back the answers are yes and no, written α. Catch it and they reverse, κ. Put it away and you can answer no twice. That’s ∅.

I’d like to keep that fourth answer. Without it, the instant when you ought to be getting under a ball looks remarkably like the end of the evening.

A curious thing happens even before you get there. Hold one ball and let a second one get away. At the instant you lose your last chance of catching it, you go from holding some of the balls in play, ακ, to holding all of them, κ. You’ve achieved a perfect score of one out of one by missing a catch. Keep the [record of the loss](../demo/holding_topology_animator/index.html#rescue) beside the fraction.

## Two pencils

Imagine stopping a film at ∅, just before a ball comes into play again. Show only that frame to two people. Give each viewer a pencil and a strip of paper. They’re going to draw two possible continuations.

Number the squares from zero. At each tick offer the hand a fresh chance to catch. Take it as soon as the hand is ready. Let each chance expire at the end of its tick and clear away each ball caught. We’re keeping time here. The flight of a particular ball would need its own line on the paper. After a catch, leave one square clear before you can take another. On the first strip the hand starts ready. On the second it needs one more tick to recover from the previous catch.

The first pencil marks 0, 2, 4, 6. The second marks 1, 3, 5, 7. After eight ticks you can lay the papers on top of each other and hold them up to the light. Four marks apiece and every square dark. Keep going as long as you like. The pencils will never meet.

Now take away the very first opportunity from both strips. At tick one the second hand is ready and the first is still waiting. The pencils come down together. One missing beat can bring two performances into time.

[Try the two strips](20261227143940_the_memory_of_zero.html#experiment). Choose the first gap, then bring back the uninterrupted stream. Each time, the new exercise starts against the same ticking clock.

## What the totals promise

There’s a limit to the advantage of being ready first. Stop the pencils anywhere, even in the middle of an irregular sequence of chances. Under these rules the earlier hand can be ahead by at most one catch.

Begin with the scores level and the first hand at least as ready as the second. If it catches alone, it takes the lead and immediately has the longest possible recovery ahead of it. The other hand is now at least as ready. If it catches alone, the scores are level again and the first hand is at least as ready as the second. When both have to wait, the order stays the same. A shared catch sets both clocks alike.

That little argument depends on offering both hands the same chances at the same times. Start one film three ticks late and you can lose the whole result. With a hand able to catch on every tick, three openings followed by three blanks give three catches in the first three ticks. Start halfway round that loop and you get none.

## A long way to unison

Set the minimum distance between catches to thirty ticks. Offer thirty chances in a row, skip one, and repeat. Start one hand ready and the other with twenty-nine ticks of recovery left.

During each run of thirty open ticks each hand catches once. Count how much recovery each has left as the gap begins. Each hand has exactly as much recovery left as it had at the start of the round. Now the gap takes one tick off every positive remainder. The ready hand stays ready. Once per round you can see the two pencil strokes draw a little closer.

Choose [Long example](20261227143940_the_memory_of_zero.html#long-example) to see the recovery times. The first pencil marks tick 868 and the second marks 869. For the next twenty-nine ticks neither makes a mark. At 870 one hand still needs twenty-eight ticks and the other needs twenty-nine. At 898 the first hand could catch, but that square is the gap. A tick later both pencils touch the paper at 899.

Imagine cutting the film just after 869. You have the last difference anyone will ever see in the catches. The two hands still have different amounts of recovery left.

Increase the spacing by one tick and keep the same gap every thirty-one. A hand that takes its first chance at position zero will come back to zero on every round. A hand that starts at one will keep coming back to one. Each of the thirty open positions can sustain a different rhythm against the clock. Start at the gap itself and you wait one tick, joining the hand that catches at position zero. At both spacings the eventual rate is one catch every thirty-one ticks.

## Picking up

In this experiment an empty episode can last as little time as you please. A pause of five ticks takes five off the recovery left to serve, down to a minimum of zero. You can spend the same five ticks with a ball in your hand. So long as neither interval offers a catch or changes the cost of the next one, the arithmetic comes out the same.

I’d try the distinction with a partner. Have the partner keep time through the pause. On one pass keep the ball, on another put it down. Mark when the next ball is within reach as well as when you catch it. If putting the first ball down changes where you stand, your partner may have kept perfect time and still given you a different chance.

Go back to the three balls on the floor. Pick one up. It takes very little ink to get from ∅ to κ. Leave enough paper to the left of that mark to see when you last caught anything.

## Working notes

The [restart study](20260819100800_grip_algebra/analysis/studies/restart-clock.md) gives the assumptions, the proof for repeating schedules and the limits of a physical comparison. The [Lean file](20260819100800_grip_algebra/analysis/lean/Juggling/RestartClock.lean) checks the one-catch bound, the pause rule and the family of slow examples. The [worked example](20261227143940_the_memory_of_zero/Examples.lean) checks both recovery times at ticks 868, 869, 870, 898 and 899. To count the surviving rhythms, the [experiment](20261227143940_the_memory_of_zero/clock.js) compares the recovery times at a common deadline. Its [tests](20261227143940_the_memory_of_zero/clock.test.mjs) calculate catches independently from the next time each hand is due. The [holding calculator](../demo/holding_calculator/index.html#restart) puts the gap at the beginning of each round.
