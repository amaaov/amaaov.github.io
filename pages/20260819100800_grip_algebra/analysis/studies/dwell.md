# Q39–Q41. What survives a change of dwell?

At half a beat of dwell, `423` and `[43]20` give the same holding sign at every instant and spend the same time at each count. At a beat and a half, only the second brings all three balls into the hands. The two mean counts still agree. The observation that distinguishes them at short dwell is **when the second ball enters a hand**.

[Reproduce the comparison](#reproduction) · [Source counts](gist-census.json) · [Lean proofs](../lean/Juggling/DwellWindows.lean) · [Question register](questions.csv)

## Where to look

[Raiko's tutorial](https://gist.github.com/amaaov/0ba12f4b61e02b8e7c8d13f8052a3bf8/a8bf808bcf1fd1125b31e38a79eee848f90ff7fa) names `423` in lesson 5. Lesson 43 uses `[43]20` as its first exercise. The [siteswap list](https://gist.github.com/amaaov/8647059/8a7bd7c512ea9211f346102b0f3b75b29327c38a) puts `423` on line 5 and `20[43]` on line 38. Start that second loop at the brackets and the exercise reappears. Both scores use a four, a three and a retained two over three beats. The brackets put both live releases on one beat.

The [practice records](https://gist.github.com/amaaov/5c8d40bcd5d489c11d260397a6860dcd/17de152fa29debf0aa1b8b4cc86b86cd0dba46a5) give thirteen rows with `423` as the leading score. Find the mixed ball, club and ring on line 7, balls on lines 32–37, clubs on 99–102 and rings on 127–128. Line 36 adds a club balanced on the head. These are different tasks even when the score repeats.

Count direct hand retention of the three active objects. In the [three-sign convention](signs.md), α means none held, κ all held and ακ a mixture. A separate model counting that balanced club as continuously retained would turn every α interval into ακ and preserve every κ interval. This follows by adding one to both the count and inventory. The practice entry gives no time series with which to decide a contact criterion or estimate these intervals. See [persistent holds](assemblies.md).

## Q39. Can a sign trace predict a change of dwell?

Use a periodic score, fixed positive inventory and integer beats. A zero is a rest. Keep each straight two in hand for both beats. All other actions of positive height h launch at beat i and are free on the half-open interval $[i,i+h-d)$. The advance d is measured in beats before the scheduled landing slot, with $0<d<h$ for every live flight. A two following that catch can prolong the grip. Dwell zero is the instantaneous catch limit. At equal times include all changes at once. The comparison imposes no capacity, reach or collision test.

[Juggling Lab's notation guide](https://jugglinglab.org/html/ssnotation.html) describes the choice of a hold for a two, the synchronous and multiplex syntax and the limits of style information. These calculations fix one interpretation and vary the clock. Lesson 43's first URL specifies `dwell=1.0` and `bps=3.8`. The sweep below is a controlled change to the scores. It does not reconstruct the animation or the author's timing.

Let q count held objects. Read each pair of digits below as consecutive values of q in one beat. For $0<d<1$ their durations are $1-d,d$. For $1<d<2$ they are $2-d,d-1$. At $d=1$ there is one value per beat.

| Score | Short | One beat | Long |
| --- | --- | --- | --- |
| `423` | 01 · 12 · 11 | 1 · 2 · 1 | 12 · 22 · 12 |
| `[43]20` | 01 · 11 · 12 | 1 · 1 · 2 | 11 · 12 · 23 |

For short dwell, both spend fractions $((1-d)/3,2/3,d/3,0)$ at counts 0 through 3. Their shared α interval fixes the phase. The two-held interval comes a beat later in the second score. At one beat even the counts agree up to rotation. At long dwell `423` stays mixed. The packet reaches κ for $(d-1)/3$ of the cycle, exactly **one sixth** at $d=1.5$. Both means are $(2+2d)/3$ by subtracting the two flight lengths from nine available object-beats. Compare the [equal marginal example](scheduled_shares.md) with no retained twos.

### Which catch matters?

Give the four advance f and the three advance g, each between zero and two beats inclusive. In the block $[0,3)$ both scores retain the preceding four from $1-f$ to 3, continuing through the two. The present four comes in at $4-f$. Intersect all intervals with the block.

- In `423` the three is held on $[2-g,2)$. The next three arrives no earlier than 3. Since $4-f$ is at least 2, the early three and the new four have zero overlap.
- In `[43]20` the three is held on $[3-g,3)$. By the time the new four arrives, the preceding four is already held. Thus the κ interval ends at 3 and has length $\max(0,\min(f-1,g))$.

Both means are $(2+f+g)/3$. The α lengths are $\max(0,\min(1-f,2-g))$ and $\max(0,1-f)$ respectively. Divide lengths by three for shares. The κ test even allows the previous four a different advance in the same range, since it is in by beat 1. In a packet with $f=1.5$ and $g=0.25$, the last quarter beat is fully held. With advances exchanged the mean is unchanged and κ disappears.

## Q40. What can counts recover?

Let $b_i$ count retained twos starting at i, $u_i$ live launches and $c_i$ incoming live flights due at i before advancing catches. Put $H_i=b_{i-1}+b_i$. At zero dwell q equals H. Conservation gives $H_i+c_{i+1}=H_{i+1}+u_{i+1}$. At $t=i+x$ with $0\le x<1$ put $r=\lfloor x+d\rfloor$. Exactly the next r sets of catches have moved across t. The height constraint ensures they have already launched. Adding them and telescoping gives

$$
q_d(t)=H_i+\sum_{j=1}^r c_{i+j}=H_{i+r}+\sum_{j=1}^r u_{i+j}.
$$

With a **known noninteger common dwell and beat grid**, the downward jump at i reads off $u_i$ because no catch coincides with a release. Subtract the known sum to recover every H by shifting the index. Consequently two aligned count traces agreeing at one such dwell agree at every other common feasible dwell. At an integer dwell arrivals can cancel releases. The one-beat column above shows why the converse fails for comparisons up to phase.

For short dwell the two values in each beat are $H_i,H_{i+1}+u_{i+1}$. Both example scores have H equal to 011. Their u rows are 101 and 200. This is the information lost by keeping the signs alone.

Knowing H determines b up to an alternating difference. Subtract two candidate equations and each difference is the negative of its predecessor. An odd common period forces zero. A known value at one beat also gives uniqueness, for example a live release in a score with at most one action per beat. With even period and multiplexes, feasibility can leave both choices.

- In `42` the nonthrowing hand keeps a ball. In `[42]0` the throwing hand keeps it. One fixed renaming makes every labelled held bit agree at half dwell. Even labelled grip traces can lose the hand assignment.
- The goal URL of lesson 5 (line 18) gives `(4,2)(4x,2)*`. Its H and u agree with `42` after alignment. They give equal counts at every common feasible dwell. At half dwell someone is always held in the goal, yet no single ball stays held throughout. In `42` one does. The written `423` spends one sixth of the time with nothing held at that dwell. A lesson title, a target and a hand path answer different questions.

## Q41. How often do the distinctions matter in these sources?

The [extractor](checks/gist-census.mjs) reads every tutorial pattern URL, including intermediate steps. In the records it takes the leading score after explicit prop counts. In the list it splits each data line on whitespace. The 744 list tokens include punctuation and transition fragments. The syntax filter sets aside 72 inputs across the sources, including explicit modifiers and wrapped transitions. The local scheduler could not replay another 85. Of those, 74 ran out of available props at a beat, eight failed the inventory check, two had an unmatched arrival and one ended unexpectedly. These are coverage limits. No conclusion about their validity follows.

| Input | Candidates | Replayed | Spellings | Routes | Counts | Signs with inventory |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tutorial | 302 | 210 | 148 | 131 | 94 | 80 |
| Practice | 104 | 102 | 64 | 64 | 44 | 36 |
| List | 744 | 681 | 647 | 632 | 143 | 96 |
| Union | 1150 | 993 | 813 | 768 | 220 | 149 |
| Common to all three | | | 12 | 16 | 18 | 21 |

The first two columns of numbers count occurrences. The remaining columns count distinct values separately after replay. Routes retain height, source hand and destination per beat. Ignore order within a hand's packet, global hand exchange, whole-beat rotation and repeated periods. Neither time reversal nor arbitrary sub-beat shifts are allowed. A route omits label choices within packets and style. Counts and signs keep inventory and the entire timed sequence at $d=0.5$. Pooling inventories gives 96 sign classes. The intersection can grow when different scores from the three sources have the same observation. These are counts of a selected collection with repetitions, without population weights.

Among the 557 replayed occurrences without ones (403 routes), the 141 count classes agree in both directions between $d=0.5$ and $1.5$. Sign classes with inventory fall from 96 to 52. Eleven long classes each contain multiple short classes. Exactly one short class splits into two. It contains `423` and its rotation `342`, plus `[43]20` and its rotation `20[43]`. The inventory-pooled 96 above refers to a different population.

Two changes of convention affect the full union. Throwing every two at half dwell gives 141 count classes. Using the [animator's flight floor](../../schedule.js) at requested $d=0.75$ gives 333. Without that floor the noninteger result preserves 220. In `51` and `531` a one now flies half a beat instead of a quarter. Their α shares become $3/8$ and $1/3$. The [earlier comparison](assemblies.md#library-audit-and-mechanical-control) used half dwell. Under the floor `441` still agrees in counts with `531` while the scheduler returns all labels and hands in 18 versus 6 beats.

### Checks on interpretation

Of 20 tutorial headings beginning with a numbered “Siteswap” and a goal link, the first notation token and goal agree on route in seven. Four differ in signs at equal inventory. Lesson 62 agrees only in signs and explicitly gives an alternative. Two change inventory, from `55514` to `50140` in lesson 48 and `552` to `5520` in lesson 56. Six remain unresolved. This tests the first token only. The exercise can use a simplification intentionally. In the list, token 14 on line 29, `27[543]`, has mean $(2+7+5+4+3)/3=7$ under a six-ball heading. Its landing multiplicities are 1, 1, 3 as required. Preserve the source and record the disagreement.

The 203 practice rows give 200 catch totals and three durations. Twenty-six mention “balanced”. Neither catch totals nor lesson order measure grip timing or difficulty. [Beek and Turvey (1992), abstract](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) report that the catch-to-throw fraction of a hand cycle varied with frequency for three-ball cascades. That ratio uses a catch-to-catch denominator. Here d measures an advance in score beats. Their experiments motivate measuring timing independently and do not test this pair.

### A test on people still to run

Record both patterns in randomized order within performer at matched cadence, with three marked balls and synchronized views of both hands. Keep the written score and actual release times separately. Estimate f and g from catches relative to the booked beats. Have independent observers unaware of the prediction mark the start and end of full retention. Report ambiguous frames as intervals, missed releases and drops separately. Keep every attempt in the denominator when reporting compliance. Predeclare beat tolerance from camera timing and annotation uncertainty before comparing observations.

For on-grid blocks with positive g the prediction is κ only in the packet when f exceeds one beat. Compare measured overlap with the interval formula per block and aggregate residuals by performer. A full-retention interval in an aligned `423` block beyond measurement uncertainty challenges the model. Check split releases, a rethrown two, drift and the contact criterion before attributing a discrepancy to the score. The source records cannot establish that performers can realize every tested dwell.

## Reproduction

From this directory, save the three GitHub Gist API responses as `0.json`, `1.json` and `2.json` in a separate directory D. The extractor checks the three revisions linked above and rejects changed or truncated inputs.

```sh
D=$(mktemp -d)
gh api gists/0ba12f4b61e02b8e7c8d13f8052a3bf8 > "$D/0.json"
gh api gists/5c8d40bcd5d489c11d260397a6860dcd > "$D/1.json"
gh api gists/8647059 > "$D/2.json"
node checks/gist-census.mjs "$D/0.json" "$D/1.json" "$D/2.json" --ledger > "$D/census.json" 2> "$D/ledger.jsonl"
cmp gist-census.json "$D/census.json"
node --test checks/dwell.test.mjs
node checks/dwell-view.mjs > "$D/dwell.html"
python3.12 -B checks/verify.py > "$D/combined.json" && cmp results.json "$D/combined.json"
(cd ../lean && lake build && ruby check_protocols.rb)
```

Open `dwell.html` offline. The [tests](checks/dwell.test.mjs) compare 41 common dwells for four scores with the calculator's interval sweep, then 1,681 advance pairs per score for the main pair with independent flight subtraction. The [replay](checks/dwell.mjs) checks each labelled cycle and marks free intervals independently of the count formula. The checks share the local parser. The [Lean file](../lean/Juggling/DwellWindows.lean) proves the discrete balance sum, adjacent-window ambiguity, anchor and parity results, integer overlap implications and explicit labelled witnesses. The continuous timing argument is written above. Lean does not parse the sources, verify the census or certify physical feasibility.
