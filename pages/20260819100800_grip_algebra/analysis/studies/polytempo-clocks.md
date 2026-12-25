# Q58–Q60. Can the hands keep their rates and gain time?

[Five rates and the free-time identity](polytempo.md) · [Measurements](polytempo.json) · [Question register](questions.csv)

## Q58. A persistent sign with zero uniform margin

Give the left hand period $a=400$ ms and the right hand period $b=400\sqrt3$ ms. Use releases $ia$ and $(j+1/2)b$ for nonnegative integers $i,j$. The half-period offset avoids an initial tie. The periods have irrational ratio, so no later tie is possible. The limits below are unaffected by the initial phase. If a pair coincides, handle that packet separately.

At successive left releases the phase of the right hand advances by $a/b$ modulo one. [Alex Furman, A brief introduction to ergodic theory, Exercise 1.2(d) and Theorem 1.4](https://www.math.uic.edu/~furman/preprints/intro-ET.pdf#page=2) gives uniform distribution for every starting point of an irrational rotation. The endpoints of a phase interval have zero measure. Thus every open phase interval is visited with frequency equal to its length. In particular there are arbitrarily small positive gaps between releases, even after discarding any finite prefix.

A fixed strictly positive lower bound on both hands' vacancy durations must eventually put both hands empty together. Instead, merge the release streams and catch halfway to the next release in each gap. With three props, catch the one that was already free before the release. By induction the two hands are occupied again before the next release. All events are isolated and 11 persists everywhere. The infimum of the catch margins is zero. Each particular catch has positive margin. Every bounded interval contains finitely many events.

Even the individual flight and hold lengths stay bounded away from zero in this example. Among three successive releases two use the same hand, so $W_{j-1}+W_j\ge a$. At three props the incoming flight lasts $W_{j-1}+W_j/2\ge a/2$. The new hold ends at that hand's next release, at least half its period after the midpoint catch. Thus it is the vacancy and the room to retime an exchange that can vanish in the limit. The calculation does not establish human feasibility.

### How often is the margin small?

For $0<d\le a$, a gap strictly below $d$ must join opposite hands. Each left release has a right neighbour within $d$ on either side with limiting frequency $d/b$ per side. Count both if both qualify. No third release fits inside such a pair. The number per unit time is $2d/(ab)$. Divide by the total release rate $1/a+1/b$ to obtain

$$\Pr_{\rm gaps}(W<d)=\frac{2d}{a+b}.$$

Here probability means limiting fraction over gaps. There is also mass $(b-a)/(a+b)$ exactly at $a$, since no gap exceeds the faster period. At midpoint timing, the fraction of catches with margin below $e$ is $4e/(a+b)$ for $0<e\le a/2$.

Now give both hands the same fixed vacancy $v\le a$. Each gap contributes overlap $(v-W)_+$ between the vacancies it separates. Same-hand vacancies cannot overlap. Integrating the short-gap count from zero to $v$ gives the limiting fraction of time all props are free,

$$P_{10}=\int_0^v\frac{2x}{ab}\,\mathrm{d}x=\frac{v^2}{ab}.$$

This is a hand-occupancy calculation. For three props a concrete routing also exists at $v=60$ ms. At each catch take the oldest free prop, starting with C free. Catches follow release order because the delay is constant. The previous release is available at the next catch, even when both hands were empty.

| Rule | Fraction of time in 10 | Further observation |
| --- | ---: | --- |
| Catch 60 ms after release | 1.299% | Two empty hands recur |
| Catch at each midpoint | 0 | 21.962% of catches have less than 60 ms margin |

The percentages use different denominators. In the first 100,000 gaps the fixed rule has 10,980 overlaps. The midpoint rule has 21,961 margins below 60 ms and a minimum near 0.000712 ms. These are prefix observations for the specified phase. The limit statements use equidistribution.

## Q59. The exact cost of separating the releases

Keep the same hand word, hence the same prop order with the three-prop rule. Allow a bounded change of each release time. How far must the hands depart from their rigid clocks to guarantee a release gap $w$?

Write $h=ab/(a+b)$ for the mean merged gap. For $0<w\le h$ the smallest possible uniform displacement bound is $w/2$. No bounded retiming can achieve $w>h$ because it preserves the mean rate.

For necessity, [the integer inequality](../lean/Juggling/Coordination.lean) in `necessaryMove` checks the displacement step on a tick grid. On a continuous clock the same addition applies. A pair originally $d$ apart can separate by at most twice the allowed displacement in addition to $d$. Take a sequence of gaps tending to zero.

For sufficiency, let $t_m$ be the merged release of zero-based rank $m$. The whole regular grid $mh$ lies within $h/2$ of the corresponding releases. Indeed, for a left release at $t$ the rank is $t/a+\lceil t/b-1/2\rceil$. For a right release it is $t/b-1/2+\lceil t/a\rceil$. In either case $m-t/h$ is a rounding error in $(-1/2,1/2)$. The half phase matters for the choice of grid origin.

Interpolate using $s=w/h$,

$$t'_m=(1-s)t_m+s m h.$$

Each release moves by less than $w/2$. Every new gap is $(1-s)W_m+w$. This attains the claimed uniform bound in the sense of a supremum. Midpoint catches now have infimum margin $w/2$. Bounded displacement preserves both hand rates and any labelled rates that existed, since it alters the count at a cut by only a bounded number of events. Taking the intervening catches at the new midpoints preserves their labels and order too.

At $s=1/2$ the new gaps still vary. The hands retain their original mean periods, and catch margins are bounded below by about 63.397 ms. At $s=1$ the merged rhythm is regular and the hand word remains aperiodic because its letter proportions have irrational ratio. The margin is about 126.795 ms. Thus the same two mean tempos and the same sequence of exchanges support zero, intermediate or maximal uniform timing latitude.

More directly, to guarantee a midpoint margin of 60 ms choose $w=120$ ms. The optimal release displacement budget is exactly 60 ms. For robust strict separation under catch errors including both endpoints of a closed 60 ms error interval, choose a larger margin if a positive residual gap is required. The construction uses the known nominal release times and ranks. It is not a feedback law for surprise events.

## Q60. What would count as harmonization?

A candidate condition is compatibility of labelled holds, free intervals and hand vacancies with a specified collective phrase. Three distinctions make it testable.

- Persistence asks whether the target holds at every instant. A time fraction of one alone can hide exceptional instants under other observation conventions.
- Tolerance asks which events may move, how far, and whether the same guarantee holds everywhere. Independently shifted whole rhythms in [Q49](harmonization.md) are a different perturbation from moving one catch between fixed releases.
- Adaptation asks what the performer knows at the time of a decision. A precomputed midpoint uses the next release. A positive fixed delay cannot guarantee interleaving against an unknown gap that can be arbitrarily short.

Compare recordings at matched hand rates with the same label order under rigid, partially adjusted and evenly spaced merged releases. First verify the assigned release times. Then compare vacancy overlaps, lower quantiles of catch margins, longest flights and missed returns. Preserve measured timestamp uncertainty and report possible ties separately. At finite timestamp resolution a short record need not distinguish irrational periods from sufficiently accurate rational approximations. A finite observed minimum cannot certify a positive bound for all time.

A further experiment could conceal or reveal the next release cue while holding the planned word fixed. Compare actual adjustments against the timing available before the cue. A change that preceded the cue cannot demonstrate a response to that cue. Ask observers separately about phrase boundaries, rests and perceived coordination. The arithmetic supplies no preference ranking.

## Reproduction and limits

Run in the studies directory with Python 3 and its standard library.

```sh
python3 -B -m unittest discover -s checks -p test_polytempo.py
set -o pipefail
python3 -B checks/polytempo.py | cmp - polytempo.json
```

[Label and duration checks](checks/polytempo.py) replay both hand choices through twelve releases and compare the pooled inequality with full intervals on three-gap cycles, including returns after several laps. The latter use the oldest free label, widths two through six ticks and every interior integer catch for three through nine props. The limiting-rate constructions and bounds are written proofs.

[The clock check](checks/polytempo_clocks.py) orders times by integer comparisons in $x+y\sqrt3$. In the [record](polytempo.json) a pair in the fixed-clock results denotes these coefficients in milliseconds. Each prefix uses one more release than gaps and sums full overlaps attributable to the recorded pairs. The stage elapsed pairs in the five-rate experiment instead use $x+y\sqrt2$ milliseconds. Decimal summaries are rounded for display. [Tests](checks/test_polytempo.py) also sort independently computed fine-grid times after ruling out collisions on that grid. A separate earliest-time schedule tests 59 and 60 ms displacement budgets on a finite grid. No physical trajectory simulation or human observations are included.
