# Which claims add information?

Audit of the [125 H/R entries](catalogue.csv), [first 31 questions](questions.csv), earlier [holding derivations](../FORMAL_DERIVATIONS.md) and selected outside results. The [34 families](families.csv) organize topics. Their count measures neither priority nor mathematical independence. These are comparisons of statements and witnesses, with a targeted literature check. There is no exhaustive priority search or machine proof of independence.

Before counting a result, fix the objects, allowed moves, time weights, symmetry quotient, observation and target. A change of symbols or units that preserves all six is a restatement. For an implication, record its direction and the extra assumption. For a proposed distinction try two inputs with equal data under one reading and unequal data under the other. Keep an example under the claim it tests unless it also separates two quantities. An open formalization, a closed mathematical question and a new experimental measurement have different kinds of value.

## Direct reuse and shared proofs

| Entries | Assessment | What to keep |
| --- | --- | --- |
| Q01, H001, `Questions.ReturnTime`, `solvedReturnTime` | Same quantified recurrence conclusion | One result, [`Excursion.returnTime`](../lean/Juggling/Excursion.lean). The finite expectation argument is separate. |
| H002, H003 | Direct exports of `sumNear` and `uniqueProfile` in the same file | Two supporting lemmas. Uniqueness of the full profile supplies more information than the value at one. |
| H004, H005, Q28, Q31 | Shared three-object polynomial, different assumptions | See below. H004 requires a nonempty starting set. The former algebraic expression evaluated to −1 at zero objects. The [corrected model](proofs/Holding.lean) assigns zero mixed probability there. |
| H006 and [`packetMargin`](../lean/Juggling/Retention.lean) | Same condition at buffer zero on feasible packets | Substitute $s=0$, releases at most $q$, catches at most $n-q$. Subtract the prefix releases from both inequalities. The natural-number subtraction needs feasibility. |
| H008 and [observation recovery](../lean/Juggling/Reconstruction.lean) | Common triangle bound | H008 uses any distance satisfying the triangle inequality. Counting erasures as well as wrong readings adds a specific observation channel. |
| H025–H026 and Q19 | Similar question, different observables | Q19 additionally fixes cyclic autocorrelation. E and C test local words and bursts. A shared spectrum alone does not specify the local word counts. |
| H028–H029 | Threshold and optimization | The optimal spare time is nonnegative exactly when the feasible interval is nonempty for nonnegative waits and full phase coverage. Keep the optimum as the stronger answer. |
| H051, H052, H053, H064 | Nested cases and a shared square expansion | H052 with equal dwells gives H051. H053 with deviations $+1,-1$ also gives H051. H064 uses the same centered square in a rotational model. H052 allows unequal dwell, H053 arbitrary zero-sum deviations. |
| H005, H036, H082 | Same squared deviation after centering | $((a+b)/2)^2-ab=(a-b)^2/4$. Use $a=p,b=1-p$ and scale by three for H005. Use the two survival factors for H036. The opposite-beam deficit in H082 is four times this difference. The physical premises do not transfer. |
| H087, H100 | One budget with different resolution | Multiply the stationary power bound by the nonnegative elapsed time, then use $R\le1$. H100 loses reflectivity detail and admits an integrated impulse premise. |
| H091, R024 | One clock obstruction | R024 gives the exact remainder six in the same five-second interval. H091 states nondivisibility and the exact 70-slot product. |

The [audit examples](proofs/Audit.lean) type-check Q01 directly with H001, derive the equal-dwell case from H052, rewrite H005 as the three-object polynomial and test the zero-object correction. Only these specified links were added to the formal audit. Similarity of two titles was never used as evidence of equivalence.

## Counterexamples and remaining hypotheses

Every R entry has a specific negative target. Several reuse the positive result's own construction. R006 uses H027 directly and R011 uses the limit in H040. R008 combines parts of H025 and H026. R019 takes the geometric series of H080 at unit scale. R023 specializes H034. R001, R003, R007, R010, R012–R018 and R020–R022 test assumptions or parameter choices in the corresponding families. Preserve the counterexamples as regression cases. For R009 the formal witness checks an absent triple and positive arithmetic. The fitted probability also needs the transition counts. R002 separates marginals from dependence. R004, R005 and R025 target different losses of information, respectively mean, cut compatibility and lane identity.

The remaining catalogue groups should be compared by the following distinctions before proposing another hypothesis.

- H007 and H016 use inventory balance. H011–H013, H018 and H020 use route or cut conservation. A stock equation alone cannot certify destinations. H014 bounds a quadratic cost and H015 tests interval feasibility. H009, H017 and H019 concern ordering, transient capacity and positive flight time respectively.
- H010, H050 and H059–H060 separate total impulse, stop duration, overlap and peak. H021 and H092 use integer division for span and prefix errors. H022 is a necessary spacing budget. H023–H024 test a period and a particular merged order. H030 fixes total time while changing the longest gap.
- H031–H034 give fixed point, transient, flux and rescaling of the same chain. H035 and H037–H040 distinguish finite survival products, their constant-rate cases and an infinite product. H032 and H069 both iterate an affine map. One compares two starts and the other proves convergence under contraction.
- H041–H049 and H054–H058 change the measured quantity or constraint between trajectory, energy, rate, reach and tracking. H061–H063 and H065–H068 require separate force or response assumptions. H070–H080 distinguish accumulation, restitution, event time and energy limits. Geometric sums recur across those models.
- H081 and H083 use the same invariant with different directions and thresholds. H084–H086 change what crosses the boundary. H088–H090 distinguish impulse cancellation, displacement and retained energy. H093 excludes exact coincidence. H094–H096 compare a finite signal delay, a cycle identity and the unconstrained point model. H097–H099 change the reservoir constraints.

These are family-level review findings. Entries without an identified equivalence have no implied claim of novelty.

## Known results and project scope

- **Q02.** [Gregor, Mička and Mütze](https://arxiv.org/abs/1912.01566) construct a Hamilton cycle for the middle $2\ell$ levels of dimension $2m+1$. Put $\ell=m-s$ for the ranks $s+1$ through $2m-s$. In even dimension the alternating binomial sum on those ranks is nonzero, precluding a cycle through every vertex once. Implementing this in Lean remains a separate task.
- **Q03.** [Buhler, Eisenbud, Graham and Wright, Theorems 2–3](https://mathweb.ucsd.edu/~ronspubs/94_01_juggling.pdf#page=12) give the permutation test and the marked-period count. Their fewer than $b+1$ balls is our at most $b$. Counting least periods modulo rotation changes the problem.
- **Q04–Q09.** Q04 gives a queue equivalence and Q05 asks about event cuts. Q06 uses the [rank-selected complex](README.md#a-filled-square-changes-the-question). A deadline, a single visit to each vertex and a trivial stabilizer in Q07–Q09 are extra conditions absent from Q02. Existence of a Hamilton cycle does not settle them.
- **Q10–Q18, Q22.** Research leads with different quantifiers and scheduling assumptions. No deduction of a pinwheel, passing or number-theoretic result from the local tests. **Q20–Q21** remain empirical questions. **Q23–Q24** collect physical interpretations of H081–H090 and H094–H099. The catalogue contains conditional algebra rather than measurements.
- **Q25.** The count of admissible linear multipliers is already recorded in [Wanless, section 6, item 1](https://users.monash.edu.au/~iwanless/papers/transurveyBCC.pdf#page=11). Substitute the landing multiplier $k=a+1$. The radical description repackages the same prime-power product.
- **Q26–Q27.** [Cavenagh, Donovan and Demirkale, sections 6–7](https://arxiv.org/pdf/1607.04429#page=13) study distance from a linear orthomorphism over a prime cyclic group and use $k^2-k+1$ in a trade construction. This polynomial becomes $a^2+a+1$. The substitution alone gives no new polynomial. The cited passages do not supply the project's full composite-order degree distributions, saturation proof or product witnesses. Historical priority for those refinements is unresolved.
- **Q28–Q29.** Comparing the limiting mixed fraction with an independent model repeats the polynomial below. Separating α from κ, varying phase and measuring the rational correction ask for more. A common starting phase and an infinite-time mean cannot certify finite recognition from an unknown starting phase.

## Words and erased positions

Q26 counts alternative words $D$. Q30 counts supports $A$ of three positions hiding an alternative. With distinct heights and a fixed origin [the counting proof](hybrids.md#q30-what-do-three-missing-heights-hide) gives $A=D-B$, where $B$ counts supports admitting both orientations. If three does not divide the period, $A=D$. On affine rows of a fixed period divisible by three, $B=n/3$ so either statistic determines the other.

The [joint counts and witnesses](trade_overlap.csv) settle when these interpretations first separate among all rows. At period nine `012345678` and `013742685` both have three ambiguous supports but have six and three alternative words respectively. At period fifteen compare

```text
0 1 2 3 4 6 10 7 5  9 12 14  8 11 13
0 1 2 3 4 6 10 7 5 13  8  9 12 14 11
```

Both have five alternatives. The first has five ambiguous supports and the second four. These are the first possible periods for their respective directions. Even periods are excluded by the sum of the inventory. Below fifteen only three and nine remain among odd multiples of three. Subtracting the initial height modulo the period preserves all changes and supports. The [independent permutation scan](checks/trade_overlap.py) checks every normalized row at both lengths and tries both orientations on every triple. The witnesses at fifteen establish separation without a claim about the maximum there.

## What changes in the observation problem?

For three balls, H005 expands to $3p(1-p)$ under independent equal marginals. Q31 gives the same answer when only pairwise independence and equal marginals hold. Q28 realizes this weaker condition with dependent clocks. At duty one third, the mixed limit stays at two thirds even when κ is impossible. The polynomial is shared. The scope and the separate boundary shares are what distinguish the results.

On a nonempty domain the mixed indicator is exactly the Boolean not-all-equal predicate. [Kyrillidis et al., Table 1 and Appendix, PDF page 16](https://akyrillidis.github.io/pubs/Conferences/FourierSAT.pdf#page=16) give its expansion with nonzero nonconstant terms at every even degree and none at odd degrees. Converting their signed output to an indicator preserves those degrees. Products of signed bits expand into joint held indicators and conversely. Thus the unrestricted Q31 order is an application of this known expansion. The [parity witnesses](signs.md) give the matching lower bound in observation language.

The [closed-walk extension](closed_observations.md) adds an event clock, a capacity and a sharp correction for simultaneous changes. The structural reason is classical. Across a connected bipartite graph the two endpoint classes have equal visit counts on a closed walk. Adding a two-bit edge to the single-flip graph creates a triangle when all one- and two-bit moves within the cap are allowed. Compare [Yogeshwaran, Theorem 9.1.8](https://www.isibang.ac.in/~d.yogesh/Course_Notes/Graph_Theory_B2_Notes.pdf#page=68) on ordinary unsigned incidence rank. That result alone does not give the labelled lower-bound walks or the ambiguity bound. Both are additions to this project. External priority remains unverified.

## How to evaluate the next claim

Record its nearest earlier statement, the changed assumption and either a derivation or a separating pair. An exact implication with a changed interpretation belongs under the earlier result. A new measurement needs its own protocol and uncertainty. The [scheduled extension](scheduled_shares.md) constructs new witnesses at fixed dwell and capacity. The upper bound reuses the earlier inclusion-exclusion calculation. What changes is the matching construction with valid routes, together with a twelve-beat lower bound under a fixed hand partition. Priority for these refinements remains unresolved.
