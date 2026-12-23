# Holding Numerology

Open the [generator](index.html) and switch between `72227` and `27272`. Keep **Hold 2s** on and set the dwell ratio to 0.40. Each arrangement has four props and the same landing map. Put the sevens together across the seam and the hands empty for a fifth of a beat in five. Separate them and that interval disappears. The mean stays at 1.52 held. Throw the twos and both words spend a fifth of the entire loop with empty hands.

The [arithmetic lab](arithmetic.html) follows the scheduled returns. Choose a multiplier in the generator to carry the digits across. Try `21` and `12` as separate layers, then stack them. They balance only if the schedule allows exchange between the layers at the appropriate slots. A conflict in a plan and a lost prop during a performance are different observations. The [methods](METHODS.md) give the model, proofs and limits for mixed scores, layer cancellation and the loss experiment.

## What the digits can select

Count n written beats from zero, keeping all leading zeros. Each height h at i reserves slot i+h modulo n. A zero reserves its own empty slot. In a closed vanilla word each slot occurs once. Summing the heights counts the occupied beat intervals, so for b props the sum is nb. Decimal reduction preserves the residue modulo nine, with a positive multiple of nine reducing to nine. Thus the length and prop count already fix the digital root. Three copies of `3` give a different root from one copy.

[Chung and Graham](https://fanchung.ucsd.edu/wp/pjs.pdf#page=1) give the modular condition and describe landing states. In this generator a prime cycle uses a different queue of future landing slots at every written beat. Integer primality concerns the decimal value. With five written digits, the palindromes passing both tests are `16661`, `72227`, `72727` and `94949`. Of the 236 closed YYYYMMDD dates in 2000–2099, eight pass both tests, beginning with `20380111`. Moving the year to the end as MMDDYYYY rotates the word and preserves closure. Integer primality can change. In `2026`, the zero and six claim slots eight apart. No eight-digit date containing this contiguous block works. The shortest three-prop extensions are `202617`, `202626`, `202671` and `202680`. Those suffixes are free beats.

## Two heights

Let the two heights be a and a+d with d positive. Mark the larger positions M on the n-cycle. At multiplier k remove the common shift ka from the targets. Unmarked positions stay fixed. Marked positions move by kd. The two sets fill the circle exactly once if and only if M + kd = M.

Let p be the least positive shift preserving the marks. Division with remainder shows every preserving shift is a multiple of p, since its remainder would also preserve the marks. In particular p divides n and is the shortest spelling. Hence k works exactly when p divides kd, equivalently when k is a multiple of p/gcd(p,d). A closed two-height word stays closed for **every** positive integer multiplier. This includes zero as the lesser height. Three distinct heights already allow exceptions, as in [531 doubled](arithmetic.html#s=531&k=2).

[TwoHeights.lean](../../pages/20260819100800_grip_algebra/analysis/lean/Juggling/TwoHeights.lean) checks the marked-set equivalence and scaling implication directly for arbitrary finite periods. The divisibility and counting arguments here are written proofs.

For a fixed pair of heights put g = gcd(n,d). Addition by d visits exactly one residue class modulo g from each starting point, since d/g is invertible modulo n/g when n/g exceeds one. A closed word therefore repeats a freely chosen g-slot block n/g times. There are 2^g − 2 words using both heights. For a fixed number of higher throws the count is zero unless that number is divisible by n/g. Otherwise choose the corresponding positions in the block. At length five the five possible pairs differ by five. Each contributes 30 nonconstant words.

Reordering and scaling differ. **Every rearrangement** of a multiset works exactly when all heights are congruent modulo n. Equal residues translate every slot together. For unequal residues u and v, put u at zero and v at position u−v modulo n. Those two returns coincide. Thus `2424` survives every multiplier while `2244` needs an even one.

## How many openings?

Fix held twos and a common dwell D = 2r beats. Exclude negative flight times. For a word without zeros, hands can empty just after beat j only if j and its predecessor are both throws. Otherwise a two still occupies a hand. After two throws, the next slot receives a flight because its unique predecessor cannot be the preceding two. This gives max(0, 1−D) beats of complete release per cyclic pair of successive throws. For D at least one a ball is always held.

For heights 2 and 2+d take the g-slot block above with w higher throws in c circular runs, using both heights. It has w−c adjacent throw pairs. The empty-hand fraction is (w−c) max(0, 1−D) / g. The number of written words in this group is

```text
g × choose(w−1,c−1) × choose(g−w−1,c−1) / c.
```

Choose the start of one marked run and split w throws and g−w holds into c positive lengths each. Alternating these lengths constructs the block. Each indexed block has c possible marked starts, even when it has a shorter period. This counts rotations separately whenever their digits differ.

## Two readings

Assume a closed nonempty vanilla word with no ones, held twos and constant dwell 0 ≤ D ≤ 2. Count beats at each held count q, using half-open intervals. Write T and Z for counts of twos and zeros and A, B and C for cyclic counts of 22, 20 and 00. Include the last-to-first pair. Let H(D) be the histogram in beats, ordered by q = 0, 1, 2.

The [neighbour formulas](../../pages/20260819100800_grip_algebra/analysis/lean/validation/word-structure.md#counting-without-following-trajectories) have a useful converse. At D = 0 only twos starting here or one beat earlier contribute. At D = 1 add the incoming flight due next, unless the next slot is empty or the previous two already supplies it. That leaves one plus the current two indicator minus the next zero indicator. At D = 2 the held count is the number of occupied slots among the next two. Counting pairs gives

```text
D     q = 0        q = 1         q = 2
0     n−2T+A       2T−2A         A
1     Z−B          n−Z−T+2B      T−B
2     C            2Z−2C         n−2Z+C
```

For D = j+f, j = 0 or 1 and 0 ≤ f ≤ 1, the first fraction 1−f of each beat uses the earlier row and the remaining f uses the later row. Every catch advances by f from an integral boundary. This proves linear interpolation of each total. Conversely the weighted sums of the outer rows give 2T and 2(n−Z). Read A and C directly, then subtract the middle row's last entry from T to get B. At fixed n the five counts are thus necessary and sufficient for equality of the whole held-count curve. Keep the prop count fixed when comparing time with all props held.

Two exact observations suffice. Choose an integer W greater than n. At D = 1 ± 1/(W+1), multiply each duration by W+1. The two results are H(0)+W H(1) and H(2)+W H(1). In each bin the quotient on division by W is the middle count and the two remainders give the outer counts. [Readings.lean](../../pages/20260819100800_grip_algebra/analysis/lean/Juggling/Readings.lean) verifies this arithmetic step and proves that equal pairs of observations force equal values of T, Z, A, B and C under the stated bin formulas and counting bounds. The derivation of those formulas from the contact model is a written argument. The generator uses W = 49, giving r = 0.49 and 0.51. It computes exact hundredths of a beat before rounding any percentages.

One fixed setting cannot work for every word. Through D = 1, `0044` and `0404` agree but their last rows differ. From D = 1 onward, `2266` and `2626` agree but their first rows differ. All four words close. Even the whole curve loses the order of events. At r = 0.40, [2292999](index.html#s=2292999) and [2299299](index.html#s=2299299) both spend 0.4, 4 and 2.6 beats with zero, one and two held. Their empty intervals begin on beats 5 and 6 versus 3 and 6.

## Further results

[Which scores survive every multiplier?](TRIPLES.md) derives the count for three heights and bounds the shortest period by 24 for any universal decimal score. There are 783 nonempty classes up to rotation and repetition. The [catalogue](data/continuation.json) gives every representative.

[How far apart should two dwell settings be?](PRECISION.md) compares 2,500 pairs on words through length 15. The exact decoder at 49% and 51% separates some profiles by just 0.02 beat. At 16% and 92% the smallest difference is 0.64 beat, even when the allowed lengths extend to 25. The proof and rounding tests use known length and the three held-count bins.

## Continuation

- Can decimal scores attain the first exact ambiguities constructed with unrestricted heights? The 17% and 83% experiment needs at least 204 beats. Test whether the free slots can be matched using only heights 3 through 9.
- What is the optimal pair when scores through 36 beats are allowed? At 36 beats a pair of profiles differs by just 0.12 beat at 17% and 93%. Compare candidate settings against the run bounds before searching for words.
- Do the two seven-beat rhythms produce different timing errors after the first opening? Alternate the order of trials, keep tempo and the reading of twos fixed, and record the actual dwell of each catch. Compare deviations at the second opening and retain missed openings. No trials are reported here.

## Reproduce

The two offline pages adapt the supplied Number studies generator and Grip arithmetic lab. Edit `src/`, then run `node demo/holding_numerology/build.mjs` from the repository root. Open the two generated HTML files together. The generator's offline download contains the generator alone. Store both files side by side for local navigation. Patterns are saved only on request in the current browser.

From `demo/`, run `npm run test:numerology` and `./node_modules/.bin/playwright test holding_numerology`. Run `lake build` in [the proof directory](../../pages/20260819100800_grip_algebra/analysis/lean/). The mathematical checks use Node and Python standard libraries. The staging budget uses Ruby.

- [continuation.mjs](tests/continuation.mjs) regenerates the catalogue, separation grid and rounding counts. From the repository root run `node demo/holding_numerology/tests/continuation.mjs | cmp - demo/holding_numerology/data/continuation.json`. The full calculation uses a larger in-memory table than the unit tests.
- [families.mjs](tests/families.mjs) regenerates [the family counts and traces](data/families.json) on stdout. It checks all 1,473,210 words using exactly two distinct decimal digits at lengths 2–14, including 3,328 closed words, across 19,159,920 word/multiplier cases. The histogram comparison covers 21,212 closed nonempty words through length six at ten dwell settings, skipping negative flights, for 174,944 comparisons.
- [audit.mjs](tests/audit.mjs) compares the lab, generator and [Python enumeration](tests/census.py) through length five, then checks stacks, offsets, losses and mixed frames against separate calculations. The [census](data/census.csv) and [multiplier classes](data/scale-classes.csv) count written words. Bit k−1 represents multiplier k. [Worked examples](data/examples.json) include conflicting plans.
- [Engine tests](tests/engine.test.mjs) check dates, prime filters, landing queues and fine-grid flight counts. [Repository comparisons](tests/compare-in-repo.mjs) use the article's own schedule and metrics. The model describes scheduled contact. Reach, spatial collisions, fatigue and actual loss need independent observations.
