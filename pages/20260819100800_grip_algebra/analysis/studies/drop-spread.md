# How many drops can the same signs hide?

[Episode model](drop-zero.md) · [Lean bounds](../lean/Juggling/DropSpread.lean) · [Census](drop_zero.txt) · [Next tests](backlog.md#drops-and-the-empty-episode)

Start with four held props. Compare `TTTDDDM` with `TTCMMDM`. The signs and active counts agree at every step. One loses three returns. The other loses one.

~~~text
after event    start   1   2   3   4   5   6   7
sign               k  ak  ak  ak  ak  ak   k   0
active             4   4   4   4   3   2   1   0
held, first        4   3   2   1   1   1   1   0
held, second       4   3   2   3   2   1   1   0
~~~

The parity of the held count differs only after event four. The observation needed to count drops depends on what the instrument measures.

Use the [closed model](drop-zero.md#the-transitions-into-zero) throughout the proofs. Start with n held, record each of L isolated events including repeated signs, and stop at first zero. T throws, C catches, D loses a free return and M deliberately removes a held prop. No admissions, packet events, grip limits or flight deadlines. Each word records event types, ignoring which eligible prop moved. At n = 0 only L = 0 exists. For n positive every L ≥ n is possible.

## Q82. The largest hidden difference

For a fixed n and L compare all pairs of complete words giving the same observations. Maximize the absolute difference in D totals. Write E(x) for the largest even integer at most max(0,x).

- With active signs alone the answer is E(min(n−2, L−n)).
- With the active count h+f also recorded after every event it is E(min(n−2, L−n−1)).

These maxima range over traces. Many individual traces determine a single total. At n = 6 and L = 10 the two maxima are four and two. At length eleven both are four.

### Why two exits remain visible

Read backwards from zero. The final prop was either held or free, and its sign specifies M or D. While there is one active prop, its sign specifies the exact counts. If the preceding sign was the opposite pure sign, the step was a throw or catch. If it was the same pure sign, one of two like props exited. If it was mixed, the kind now absent exited. This locates the last two exits and their causes, even with arbitrarily many exchanges between them. Earlier losses can differ by at most n−2. With fewer than two props all exits are visible.

Every complete word satisfies L = n + D + 2C. Hence the difference is even and cannot exceed L−n. With the count channel, the last disappearance of free returns is shared whenever either word has a drop. Both paths must catch there or both must drop there, since only a drop decreases the active count at that transition. A common catch costs two surplus events in the higher total word. A common drop costs at least one in the lower total. In either case a positive difference leaves at least one surplus event unused by the difference.

Lean proves the two upper bounds in `spreadBound` and `sizedBound`. Its reverse step `reverseSmall` checks the inference at zero and one prop. The following constructions prove sharpness on paper.

### How to attain the bounds

Choose any even g ≥ 2 with n ≥ g+2 and put t = g/2. Exponents denote repetition. Read each pair left to right.

~~~text
signs only, length n+g
A    T^g D^g                      M^(n-g)
B    T (TC)^(t-1) M^g C           M^(n-g)

signs and active counts, length n+g+1
A    T^(g+1) D^(g+1)              M^(n-g-1)
B    T (TC)^t M^g D               M^(n-g-1)
~~~

In each pair both bodies stay mixed until the final free prop leaves the free set. The shared suffix begins with equal held counts and no free props. In the second pair the first g+1 moves conserve size and the remaining moves each remove one prop. Both pairs differ by g drops. To add any number of steps, prepend matching TC pairs and for an odd remainder replace the last M in each word with TD. This also preserves the difference. A zero maximum is attained by any word paired with itself. For instance, retire n−1 held props and use TC pairs and either M or TD on the last prop.

## Q83. Which case is typical?

Fix n and L first. An ambiguous sign trace admits at least two drop totals. Drawing a distinct trace uniformly and drawing a complete event word uniformly produce different frequencies because traces have different numbers of preimages. Neither procedure samples performers or assigns equal probability to each legal next action.

| n | L | Ambiguous traces / traces | Words on those traces / words | Words still ambiguous with size / words | Minimum wrong totals / words using signs |
|---|---|---|---|---|---|
| 4 | 6 | 1/32 | 2/40 | 0/40 | 1/40 |
| 4 | 10 | 57/722 | 370/1845 | 112/1845 | 107/1845 |
| 5 | 11 | 327/1779 | 4473/8595 | 1792/8595 | 1130/8595 |
| 6 | 12 | 1093/3926 | 23726/33081 | 11601/33081 | 6610/33081 |

The majority flips for the last two rows. At six props and twelve events, observing size brings the ambiguous share of words below half even though the maximum gap stays four. Ambiguity also differs from prediction error. Under uniform words the best single guess for each trace is its most frequent drop total. Subtract that frequency from the trace population and sum the remainders for the final column. Declaring every ambiguous word wrong would overstate this loss.

The [frozen rows](drop_zero.txt) give n, L, words, traces, ambiguous traces, maximum gap, affected words, minimum wrong totals, affected words with size, and maximum gap with size. Zero-denominator rows represent no complete word. [Ruby](checks/drop_zero.rb) merges count prefixes and tracks sizes. [Julia](checks/drop_zero.jl) branches on individual prop states and records which events are exits. Given n, the exit mask and the size sequence determine one another. The checks cover n = 0 through 6 and L = n through n+6. They establish no trend outside this range.

## Q84. What would remove the ambiguity?

One bit after every event suffices even without the signs. The parity of h changes on T, C and M and stays constant on D. The initial parity comes from n. [Lean](../lean/Juggling/DropSpread.lean) checks `parityMiss`. A device triggered only by grip changes would skip the very events this test needs. Two throws in one packet also leave parity unchanged.

A rule can remove ambiguity too. Allow M only when f = 0. Exactly the transitions κ to κ or κ to ∅ are then deliberate removals (`visibleDump`). Subtract their count from n to get D. A weaker rule that forbids throws after the first M still permits the [four-prop counterexample](drop-zero.md#four-props). A clean collection ending with all props still held reaches κ. It takes an explicit decision about episode membership to reach ∅.

### The minimum fixed sampling schedule

Suppose all active signs are available and the extra readings are held parity at fixed event indices chosen from n and L alone. The target is the total, without requiring the time of each loss. For n ≤ 3 or L < n+2 no extra readings are needed. Otherwise the unique minimum set is every index from 3 through L−3 inclusive, costing L−5 bits.

**Sufficiency.** The first three events include at most one D since each D requires a separate earlier throw. Comparing the initial parity with the parity after three steps determines whether there was one. Consecutive middle readings resolve individual steps. The final two steps are determined by reading the signs backwards as above. Thus the parity after step L−3 and the known final parity determine the remaining step's drop indicator.

**Necessity.** Fix any i between 3 and L−3. Build two words differing in parity only at i. Set k = i−3 and prepend m = min(k,n−4) removals, followed by floor((k−m)/2) copies of TC. At least four held props remain. Choose a body by the parity of k−m.

~~~text
even    TTDD    versus    TMMC
odd     TTTDDD  versus    TTCMMD
~~~

The signs agree and the drop totals differ by two. The only unequal parity is at the third or fourth event of the body respectively, hence at i. Both finish the body with the same positive held count and no free prop. Retire the remaining props by M. This takes n+2+k−m events in total, at most L since i ≤ L−3. Spend any unused events on the last held prop with TC pairs and a final M or TD as above. Even all other parity readings together fail without i.

This schedule is a written theorem with [exhaustive finite checks](checks/drop-sampling.test.mjs). Lean covers the local parity rule and reverse step. The schedule can be wasteful for a known trace, such as a sequence of clean catches and throws with no mixed state.

## Q85. Which clock dates the loss?

The [IJA Numbers rules, sections 12–13](https://2025festival.juggle.org/ija-numbers-championships-rules/) assign the missed catch or touch its due time, with different contact criteria for bouncing. They also specify exceptions during collection. Scoring can stop with other props still active. In a [two-ball VR experiment, section 2.5](https://www.mdpi.com/1424-8220/21/9/2966), Borglund and colleagues counted floor or table collisions. Losing the first ball before the second throw could leave a drop outside the registered attempt sequence. Both the clock and the denominator matter.

A third choice is the earliest loss of every permitted rescue. The sign model does not supply dynamics or a deadline. Record expected catch, last confirmed recoverable time, first confirmed failure, contact and scoring stop separately. Include a permitted bounce as a negative control and a late successful rescue to challenge any proposed earlier failure. Use two independent annotations and retain unresolved intervals. A score ending, an empty episode and a recording cut can occur at three different times.

[Fixed catch opportunities](rescue-clock.md) make a narrower question decidable. They separate the time when some miss becomes inevitable from the time when a particular return has no chance left.

[Kim et al.'s Dryad record](https://datadryad.org/dataset/doi:10.5061/dryad.dbrv15ffp) describes per-ball left and right hold masks, trajectories, event labels, sample indices and ball identities in `data_ball.mat`. [Dryad specifies CC0 for datasets](https://datadryad.org/help/guides/reuse). The public schema supports a candidate check of held parity by taking the union of the two masks before counting balls. It does not specify how failed leases or deliberate exits are labelled. The listed archive requires a login. Only the documentation was inspected. Verify event coverage and episode boundaries before any frequency estimate. Three balls cannot exhibit the four-prop ambiguity under this model.

## Q86. What already exists?

[Warrington, pp. 2 and 9, section 4](https://arxiv.org/pdf/math/0302257#page=9) allows drops and insertions on landing schedules. All length-h occupancy words are vertices in the add-drop graph. Thus the all-vacant schedule belongs to it, and an insertion can leave it. This is an inference from the state space. A schedule with no landings could project either κ or ∅ in a model that separately represents held props with no future landing scheduled. An empty schedule alone cannot decide between them.

[Ayyer et al., section 3](https://arxiv.org/pdf/1504.02688#page=9) vary the counts of different types and give models with the same transition graph and different probabilities. This supplies a precedent for separating possible paths from their weights. A terminology trap occurs in [Buhler et al., p. 143](https://mathweb.ucsd.edu/~ronspubs/94_01a_juggling.pdf#page=11), where a permutation drop means π(t) < t. It does not count failed catches.

These targeted examples establish neither a prevalence estimate nor priority for this study. A survey needs separate sampling frames for formal descriptions, rules and experiments. Code the empty landing schedule and the empty active set separately. For each, distinguish explicit representation, implicit inclusion, exclusion by scope and insufficient information. Keep a waiting slot separate from an empty state and record whether a restart is possible. See the [open questions](backlog.md#drops-and-the-empty-episode) and [rerun instructions](drop-zero.md#evidence-and-limits).
