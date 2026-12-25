# Q42–Q46. Which throw can follow the same grip?

Start the two five-ball loops `3377` and `3737` at their first digit. Both hands follow the same timetable of empty and occupied intervals. Every throw crosses. In either loop the only first throw that allows uninterrupted play with heights three through seven is a three. Can the next throw also be a three?

In `3377` it can. In `3737` an earlier seven already booked that landing. Nothing about the current grip, its duration, the receiving hand or even the first legal move reveals that difference.

[Questions](questions.csv) · [Results](observer.json) · [Lean](../lean/Juggling/Observer.lean) · [Games](../../../../demo/siteswap_games/README.md)

## A criterion for grip algebra

For a fixed task, call two histories equivalent for continuation when exactly the same finite action strings are possible from both. A proposed observation is sufficient for this purpose if equal records imply this equivalence. If it is meant to update deterministically as well, require equal records to give equal legal actions and equal updated records under each common action. Induction on word length gives sufficiency. Grouping by the continuation sets themselves satisfies both requirements, since taking a step selects exactly the strings beginning with that action and drops their first symbol.

This is a proposed test for treating an observation as a predictive state. The underlying [distinguishing suffix argument](https://web.stanford.edu/class/archive/cs/cs103/cs103.1264/guide_to_myhill_nerode) is standard. No additional axiom about what counts as juggling is needed. The signs α (none held), κ (all held) and ακ (mixed) still describe retention. The extra question concerns **available actions**.

The [dwell study](dwell.md#q40-what-can-counts-recover) already accounts for `441` and `531` having the same counts. Its [tests](checks/dwell.test.mjs) include that pair. [Q35](continuation.md) already distinguishes grips from pending deadlines. Here the aim is to count how much ambiguity can persist and exactly how long two sets of choices can agree.

## Q42. How many different queues fit the same hands?

Use a bi-infinite periodic vanilla schedule. At each integer beat $i$ there is exactly one live throw with integer height $m≤h_i≤H$, $1≤m≤b≤H$. The map $i↦i+h_i$ is a bijection of the integers. Inventory $b$ is the mean height. Hands alternate. A two, when allowed here, is thrown. [Juggling Lab](https://jugglinglab.org/html/ssnotation.html) describes the alternative convention. There are no holds across beats, rests or packets in Q42–Q44. Object names, paths, forces and travel limits are outside this model.

Let the catch due at $j$ occur at $j-d$ with common $0<d<1$ measured in beats. Its grip is $[j-d,j)$. Every beat has one such interval, on the hand assigned to that beat. Thus **the entire unlabelled per-hand grip trace is fixed**, even with the phase known. For $b≥2$ the trace alternates between α and ακ. For one ball the occupied interval is κ. This observation omits which flight supplied each catch.

Cut just before release zero. A booking is a nominal beat due from a throw before the cut, including the ball now in hand. The queue is a subset of $0,…,H-1$ with $b$ members. Each step removes one due booking and makes one new booking. Averaging the number outstanding across a period counts each throw once for every beat of its height. The first $m$ positions are compulsory since a later throw could not reach them.

Put $D=H-m$ and $k=b-m$. Exactly

$$N=\binom{D}{k}$$

different queues have this same trace. For $D>0$, choose any $k$ indices $S$ from $0,…,D-1$. Repeat a block of length $D$ with height $H$ on $S$ and $m$ elsewhere. Landing residues are a translation by $m$. The mean is $m+k$. At offsets $m+i$ the prior launch $i-D$ supplies a booking precisely when $i∈S$. This realizes every possible tail. If $D=0$ the constant word suffices.

When $D$ is even the two heights have the same parity. The construction therefore keeps even the crossing record fixed. For $(m,b,H)=(3,5,7)$ the six queues all admit all-crossing witnesses. The two example queues, read leftmost due now, are `1110011` and `1110101`. Increasing $H$ by even increments at fixed $b>m$ makes the ambiguity unbounded.

## Q43. What length of intervention can distinguish the queues?

A test is a specified finite sequence of throws. Ask if it admits an uninterrupted legal continuation, with no requirement to return to the original queue at the end of the test. This is a comparison of possibilities. Watching the performer select one continuation is a different experiment.

Delete the first $m$ compulsory slots and subtract $m$ from each height. Write $s$ for the remaining $D$ bits, with $k$ ones. If the first tail slot is empty the only choice is reduced height zero, filling the last required slot for the next cut. Otherwise the choices are the unoccupied positive offsets through $D$, including the always vacant offset $D$. Shift left and put a booking at $h-1$ for positive reduced height $h$. Each resulting queue has a periodic continuation by Q42.

This is the classical booking graph in reduced coordinates. See [Chung and Graham, section 2](https://fanchung.ucsd.edu/wp/pjs.pdf#page=2) and [Schmidt and Strasser, propositions 2.5–2.7](https://arxiv.org/pdf/1510.01068#page=7). Their state and follower descriptions supply the baseline. Here we compare the **throw strings** hidden by one grip observation.

For two distinct tails, all tests of length at most $r$ agree **if and only if both tails begin with at least $r$ zeros**. At the first position where either tail has a one, the menus differ. If just one is occupied the other forces zero. If both are occupied their positive menus give the complements of their remaining bookings, so distinct tails give different menus. A shared leading zero forces the same action and removes that zero without merging the states. Iterate. [Observer.horizon](../lean/Juggling/Observer.lean) proves this equivalence for bounded reduced queues.

For $0<k<D$, the only potentially unresolved group has $\binom{D-r}{k}$ members for $0≤r≤D-k$. Thus the number of observable classes through depth $r$ is

$$N-\binom{D-r}{k}+1.$$

All $N$ are separated at depth $H-b$. One beat earlier there are still $k+1$ tails together, proving sharpness. For $k=0$ or $k=D$ there is only one state from the start. In the example the class counts are 1, 4 and 6. With heights 3–11 and seven balls they are 1, 36, 56, 66 and 70.

**Change the task.** Permit future empty beats. A positive first throw can now book any free slot from $m$ through $H$. Subsequent occupied beats can always throw $H$, while empty beats wait. Hence one-step menus distinguish all the queues. In the example a four works immediately from `3377` only if a gap is permitted. In `3737` that slot is occupied. No later rest can remove the collision on the second three of `33`.

## Q44. Can controlled catch timing recover the missing routing?

Here is an ideal intervention for a simulator. Keep the nominal throws fixed. Mark each launch by choosing which advance in $(0,1)$ its eventual catch will have. The choice is a predetermined periodic function of the launch beat. It cannot depend on the unknown height. The observer knows the beat grid, the mark timetable and the exact aligned count trace. For each landing $j$, the single upward jump inside $(j-1,j)$ gives the launch mark. For $b≥2$ the signs alone suffice here.

**Sharp bound.** For $m<b<H$, recovery of every aligned periodic score of this inventory, with no fixed upper bound on its period, is possible with $D+1$ distinct marks and impossible with fewer. A mark may be a vector of responses across repeated, phase-aligned runs. With two advances per run the minimum number of predetermined runs is $\lceil\log_2(D+1)\rceil$. At the inventory endpoints the word is already fixed. This bound concerns whole-trace decoding, even when the inventory is given.

- Sufficiency. Mark launch $i$ by its residue modulo $D+1$. The candidates for landing $j$ are the $D+1$ consecutive launches $j-H,…,j-m$. Exactly one has that residue. Across binary runs use successive bits of the same residue.
- Necessity, short repeat. Suppose two marks agree at $i$ and $i+r$ with $0<r<D$. Use the Q42 construction with a long throw at the first phase and a short one at the second. There are $k-1$ other long phases to choose among $D-2$ indices. Replace the pair $(H,m)$ by $(m+r,H-r)$. The two nominal landings exchange owners. The observed marks, all other bookings and the height sum stay fixed. Repeat this replacement every common multiple of $D$ and the marking period, using disjoint pairs. This gives different periodic scores with the same marked trace.
- Necessity, no short repeat. With at most $D$ marks, each window of length $D$ must now contain all of them. Sliding one beat forces period $D$. In every extreme-height word of Q42 the two possible sources for any one landing differ by $D$. All those words still look alike. For example, marks repeating 0,1,2,3 cannot separate `7733` and `7337` at fixed phase. This example includes rotations because alignment is part of the task.

Lean verifies the residue decoder and the two local booking identities. The periodic embeddings, lower bound and binary-run argument above are written proofs. Feasibility of independently changing catch times on a human performer is open.

**One longer run.** Suppose a repeat length $P$ is known. Mark only multiples of $L$, with $L>D$ and $\gcd(L,P)=1$. Over $PL$ beats every launch phase receives a mark exactly once. For a marked arrival $j$, the possible heights $[m,H]$ contain exactly one value congruent to $j$ modulo $L$. This identifies both height and phase. A periodic steady state supplies the arrivals across the seam. This uses a known repeat length and extra observation time, outside the uniform bound above.

For the two four-beat examples, marking every fourth launch gives the same marked landing at phase three. Every fifth launch separates them. Over twenty beats the marked landings are 2, 3, 8, 17 versus 2, 3, 12, 13, indexed from zero. The [check](checks/observer-timing.mjs) reconstructs the words from the marked arrivals. This also supplies a reason to vary the clock of an observation game.

## Q45. Can the whole grid reveal what a single row hides?

Use the [Sudoku generator](../../../../demo/siteswap_games/sudoku.mjs) before it erases digits. Count boards in fixed row and column order. Ignore every printed clue. Imagine playing each row from a known phase. Now **hold a two for both beats** and use common advance $0<d<1$ on live throws. In a row using 1–9 once, all live release positions have a downward jump. The only missing jump is at the two. Conversely the position of that two fixes the unlabelled count trace by [Q40](dwell.md#q40-what-can-counts-recover). Crossing is a separate binary observation, odd versus even, with a retained two counted as no crossing.

- Among all 2,025 legal ordered rows the count trace leaves 225 possibilities each time. Even with the crossing record a row can still have twelve candidates.
- Among the 2,916 distinct complete boards in the generator's parameter family, the nine positions of the twos identify 2,520 boards individually. There are also 180 pairs and six groups of six. In those groups respectively one and three adaptively chosen questions of the form “Does this cell cross?” suffice in the worst case. The finite recursion tries each splitting cell and minimizes one plus the worse remaining depth. Fewer binary questions cannot separate two or six alternatives.
- The crossing record for the entire grid **alone** distinguishes all 2,916 boards. No reachability claim about every possible random seed is needed. The enumeration takes all 54 band and 243 stack choices, both orientations, and removes duplicate boards.

### Why the crossing record suffices

Consider any odd $n≥3$ divisible by three. Write the grid as $A_{ij}=1+((x_i+y_j)\bmod n)$ where both offsets permute the residues. Require a valid siteswap along each row. The placement of boxes plays no part in this argument.

In two rows whose offsets differ by $t$ with $0<t<n$, exactly $t$ entries wrap at the end of the digit range. Their crossing records differ at $t$ positions for even $t$, and at $n-t$ for odd $t$. Hence distance $n-1$ singles out neighbours in the cyclic order of row offsets. The parity matrix determines that cycle up to its starting point and direction. In one orientation, each column has exactly one adjacent odd-odd pair, the wrap from $n$ to 1. This fixes every entry in the column. Reversing the orientation replaces every digit $v$ by $n+1-v$.

Both orientations cannot pass the row condition. If a digit row $v_j$ and its complement both work, $j+v_j$ and $j-v_j$ both permute the residues, since a constant shift has no effect. Set $S=\sum_{j=0}^{n-1} j^2$. Adding their sums of squares modulo $n$ gives $2S≡4S$, hence $n$ divides $2S$. But $2S/n=(n-1)(2n-1)/3$ is not integral when three divides $n$. This is the familiar obstruction for [queens on a torus, introduction, p. 8](https://arxiv.org/pdf/2109.08083#page=8).

The divisibility condition matters. With $n=5$, take $x_i=2i$ and $y_j=2j$ modulo five. Both the array and its digit complement have valid rows and columns and identical crossing flags. This example concerns the array theorem without boxes. Its proof does not cover every possible nonadditive Sudoku.

## Q46. Which claims could survive a rehearsal?

The calculations concern schedules. A hand may change its path, compensate for a high throw or catch at a different time. [Beek and Turvey's experiments](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) varied tempo, objects and inventory in cascade juggling. [Daniel Simu's account of 441](https://danielsimu.nl/research/posts/siteswap_and_rhythm_problem/) describes why equal spacing can be a poor performance model. Neither tests the following hypotheses.

1. With displays matched for the complete grip record, showing pending bookings will improve first-attempt choices of a valid continuation on unseen pairs. Compare displays in counterbalanced order. Keep the requested action, phase and permitted rests fixed. A null or reversed difference would challenge the prediction. Test transfer to physical juggling separately.
2. In matched recordings, a launch-linked cue whose period visits every phase will improve routing recovery relative to the same number of cues concentrated on one phase. Start with replay or simulation. For recordings, retain independently tracked flight identity as ground truth. Report missed and merged events, timing offsets, missed cues and changed throws. An effect that vanishes on held-out performers would limit external validity.
3. In the ideal timing experiment choose advances of a quarter and three quarters of a beat. With an exact clock and isolated catches, the nearest candidate time decodes correctly for absolute errors strictly below a quarter beat, since candidate times are half a beat apart. Equality permits a tie. Test clock drift, missing events and cue errors separately. This deterministic margin does not estimate a person's timing precision.

A further mathematical question is whether adaptive timing choices can use fewer aligned trials. [Further results](recognition.md) include the multiplex separation depth, a local error bound and a nonadditive Latin counterexample with legal rows. No claim of historical priority is made for the constructions in this note.

## Reproduction and limits

From this directory run

~~~sh
node --test checks/observer.test.mjs checks/dwell.test.mjs
node checks/observer.mjs | cmp - observer.json
(cd ../lean && lake build && ruby check_protocols.rb)
~~~

The [queue check](checks/observer.mjs) partitions states by legal labelled moves through successive depths for all 220 triples with $1≤m≤b≤H≤10$. The [timing check](checks/observer-timing.mjs) constructs 20,500 pairs with indistinguishable marked arrivals for $m=3$, $2≤D≤5$, all interior inventories and all mark words of lengths one through five over $D$ marks. It also checks 260 single-arrival decoding cases. The [grid check](checks/observer-grids.mjs) enumerates legal rows and the additive construction, checks all lines and boxes, and recovers all 2,025 rows with the ten-beat cue when every two is thrown. The grip classification uses held twos. The check compares all 2,025 count traces from the occupancy calculator at a half-beat advance with the positions of their held twos. The [tests](checks/observer.test.mjs) compare selected examples with the site's [occupancy calculator](../../../../demo/holding_calculator/occupancy.mjs). These finite checks complement the written arguments. The Lean proof scope is listed in the [library notes](../lean/README.md).
