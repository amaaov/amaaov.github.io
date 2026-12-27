# Q65. How uneven can returns be under a deadline?

[Return model](return-order.md#q64-which-repeating-orders-are-possible) · [Earlier census](frontier.md#returns) · [Exact examples](return_spread.json) · [Backlog](backlog.md#return-order-and-intervening-catches)

Five props, five releases, no immediate recapture. Each absence can span at most five other catches. The mean is three. Putting half the waits at one and half at five would give variance four. Five slots cannot split in half. The sharp answer is 16/5, attained by 5, 1, 1, 3, 5. Even below that maximum, variance 12/5 is impossible.

## Decision and domain

Resolved for periodic, marked, single exchanges with a common integer ceiling on intervening catches. The result gives the sharp maximum and its multiplicity, an exact finite procedure for all attainable variances and overtake counts, and the observation needed to recover the order without prop names. The proof uses the [two-hand assumptions](return-order.md#q62-what-does-an-extra-prop-buy). A time limit in seconds, hand-specific constraints, tied events or a requirement that every label return to its original place within the written period changes the problem.

Index each release by i and the following catch by i. The release returns at catch F(i) = i + Kᵢ. Kᵢ counts strictly intervening catches. Fix written period p ≥ 1 and integer mean m = n−2 ≥ 1. Let u be 0 if immediate recapture is allowed and 1 otherwise. Require u ≤ Kᵢ ≤ D with u ≤ m ≤ D. The calculations include the purely arithmetic control m = u = 0. Distinct written rotations count separately. A shorter repeating word is allowed.

By the permutation criterion, the sum must be pm and the return indices must be distinct modulo p. Indeed these conditions give each catch exactly one source on the infinite line. One release and one catch per step keep the number of open intervals constant. Summing the durations in steps gives m open intervals after each catch. Assigning prop labels to the hands and open intervals then gives a realization, possibly with a longer labelled period.

## The exact maximum

If D = u the word is constant. Otherwise put d = D−u and divide p(m−u) = hd + r with 0 ≤ r < d. Then

$$\max \operatorname{Var}(K)=(m-u)(D-m)-\frac{r(d-r)}{p}.$$

First ignore the return indices. Moving a unit from the smaller of two interior values to the larger increases their sum of squares strictly, including when the two start equal. Thus every maximizer must have h copies of D, one u+r if r is positive and all remaining values u. Averaging (K−u)(D−K) gives the difference between the endpoint bound and the variance. Only the residual entry contributes, giving the displayed correction.

### Attainment and number of words

Translate every landing back by u. A low entry now fixes its site, a high entry advances by d, and a residual entry advances by r. Work modulo p. The high step partitions the sites into g = gcd(p,d) cycles, each of length L = p/g. Divide h = aL + b with 0 ≤ b < L.

- If r = 0 then p divides hd, so b = 0. Choose any a complete cycles to carry the high entries. There are exactly binomial(g,a) choices. A high entry forces every successor on its cycle to be high because a low successor would give a collision.
- If r > 0, choose a complete cycles and one further cycle. Starting at a site s of the latter, place b consecutive high entries along the d step and put the residual at s+bd. It returns to s because bd+r is divisible by p. This includes b = 0, when the residual fixes its own site after translation. There is room because h < p. All other sites are low.

In the second case the cycle containing the residual must follow high steps from its image s back to the residual. It cannot visit a low site or repeat a vertex before closing. Therefore it has exactly b high entries. Every other moving cycle is a full high cycle. The residual site can be any of p positions and the a full cycles can be chosen from the other g−1. The exact count is p times binomial(g−1,a). This proves necessity and sufficiency, including deadlines longer than the period. When D reaches u+p(m−u), the formula recovers the [uncapped maximum](return-order.md#q65-how-uneven-can-returns-become).

## Every attainable variance

Store the ages of the m open releases just after each catch. A release i still open after catch j has age j+1−i. These ages are distinct members of 1 through D. Use the smaller of D and u+p(m−u) as the effective ceiling. For each possible initial age set, start with weight one at variance numerator zero and overtake count zero. Repeat p times.

1. Insert age zero for the new release. Choose one age k ≥ u to catch.
2. Remove it, increment every survivor and discard the transition if any age exceeds the ceiling.
3. Add p(k−m)² to the numerator and the number of ages greater than k to the overtake count. Add multiplicities when the resulting set and both totals agree.

Keep only paths ending at their own initial set. Sum their weights by the two totals. Divide the numerator by p² to read population variance. The support after summing over overtake counts is exactly the requested variance set.

Each legal word fixes its initial set, including starts several periods earlier. Conversely, repeat a closed path in both directions. Each positive age traces uniquely back to its insertion at zero, and the ceiling forces eventual removal. Thus the removed ages specify the actual waits in catch order. Each path gives one marked word and no word is counted twice. The construction is finite, with up to binomial(D,m) age sets before tracking totals. Large inputs can be expensive.

For the opening case the numerators are 0, 10, 20, 30, 40, 50, 70 and 80. The missing 60 would require squared deviations summing to 12. Five deviations in {−2,−1,0,1,2} can do this only with three magnitudes of two and two zeros. Three signed twos cannot sum to zero. This hole already exists before testing the landing permutation.

## What variance measures about overtakes

An overtake is a pair i < j with F(j) < F(i). Count each pair once by putting i in one marked period and allowing j beyond it. At a catch the overtaken releases are exactly the older releases still open. This proves the overtake increment in the procedure.

Let A be the sum of open ages just after a catch. An open interval of age e has e−1 later releases so far. Subtract the younger ones still open to count later releases already caught. Across all open intervals, each pair of open intervals is subtracted once. The number of overtakes straddling this catch cut is therefore A−m(m+1)/2. Each pair straddles F(i)−F(j) cuts. Summing over one period, including translated copies at the seam, and using the [age identity](return-order.md#q65-how-uneven-can-returns-become) gives

$$\sum_{\text{overtakes}} (F(i)-F(j)) = p\operatorname{Var}(K)/2.$$

The release distances sum to the same value. At a cut after catch c, list the future destinations of the m still-open releases in increasing order t₁ through tₘ. Before tₗ there are tₗ−c−1 future catches, of which l−1 belong to those same open releases. The rest are later releases that return first. Thus the number of inversions straddling the release cut is the sum of tₗ−c−l. Each pair straddles j−i such cuts. Each wait K contributes residual distances K down to 1 to the sum of tₗ−c, giving the same total as the age calculation.

The two words 1, 3, 5, 2, 4 and 1, 4, 2, 5, 3 both have variance two. Each has total release distance five and total catch distance five. They have three and four overtakes respectively. The variance fixes both weighted totals while leaving the number of pairs ambiguous.

## Which observations survive losing the labels?

Keep m and the marked sequence Aⱼ of post-catch age sums. At catch j the removed age is k = m + Aⱼ₋₁ − Aⱼ, since each survivor gains one. Assign k to release j−k modulo p. The seam uses the last recorded sum. Check nonnegativity, the declared bounds and uniqueness of release residues. Replay the word and compare absolute sums too. Adding a constant to all readings preserves the differences but can make the record impossible.

The two example words give sums (7,9,7,6,6) and (6,8,8,6,7). Both give the same pooled age counts (5,4,3,2,1). Pooled ages recover the histogram and variance. Ordered age sums recover the whole marked release word and thus every overtake. This assumes actual ages can be observed. Counts of free props alone do not supply them.

## Verification

Run in the studies directory with Python 3.12. The Ruby comparison also uses Julia.

```sh
set -eo pipefail
python3.12 -B -m unittest discover -s checks -p 'test_return*.py'
python3.12 -B checks/return_spread.py | cmp - return_spread.json
ruby checks/check_frontier.rb
python3.12 -B checks/verify.py | cmp - results.json
```

The [age-set calculation](checks/return_spread.py) uses a different representation from the [release-word tests](checks/test_return_spread.py). The tests enumerate every bounded list for p = 1 through 6, D = 1 through 8 and both recapture rules. They reject colliding return residues, compare joint multiplicities, check both weighted identities on lifted pairs, recover each word from age sums and check the maximizing count and witness. The domain covers 2,405 nonempty variance bins and 34,398 words counting repeated appearances under different bounds. The [frozen examples](return_spread.json) include several seam crossings. The [existing Lean results](../lean/Juggling/CatchAge.lean) cover age accounting. The maximum, joint count, overtake identities and inverse above have written proofs and finite checks.
