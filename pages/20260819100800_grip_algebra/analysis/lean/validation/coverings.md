# How long is the shortest covering walk?

Five letters give two choices. Visit every allowed set in 20 steps and let a ball wait seven steps, or spend 26 steps and bring every ball back within five. Seven letters have their own tradeoff. An extra ten steps buy a reduction from nine to seven in the worst wait.

| Labels | Allowed numbers held | Impossible deadline | Deadline and minimum period | All looser deadlines |
|---|---|---|---|---|
| 3 | 1 or 2 | below 3 | 3 or 4 gives 6 | 6 |
| 5 | 2 or 3 | below 5 | 5 or 6 gives 26 | 7 or more gives 20 |
| 7 | 3 or 4 | below 7 | 7 or 8 gives 80 | 9 or more gives 70 |
| 9 | 4 or 5 | below 9 | 9 gives 252 | 252 |

These minima concern periodic walks changing one contact per step, visiting every allowed labelled set. Any label absent at time t must occur by t+d, even across the join. Units are changes of contact. The model puts no physical bound on hand capacity and imposes no siteswap flight schedule. In particular a seven-label walk visits four-ball grips. Physical realization remains a separate problem.

The [Lean certificates](../Juggling/Certificates.lean) prove feasibility at the four five- and seven-label endpoints. The [deadline proof](../Juggling/Deadline.lean) gives the lower bound on waiting and the equivalence of successive odd and even deadlines. Excluding shorter periods at the tight deadline uses the argument and exhaustive finite search below. [Windows](../../studies/checks/Windows.lean) adds a kernel proof for the reduced five-label search, a conditional surplus inequality and executable seven-label exclusions. The full tour reductions and seven-label kernel exclusions remain open. The [results](coverings.json) include both seven-label paths as bit masks, with the low bit denoting label 1.

## Read the absent labels

Write n = 2r+1 and allow r or r+1 labels in hand. A walk alternates between the layers. Its period is even. Each absence begins with a release to the lower layer and ends at a catch, so its length is odd. The largest absence is therefore odd too. This explains why one extra step of slack makes no difference at an odd deadline.

Start just after a release. There are r+1 missing labels and the next n steps offer exactly r+1 catches. At deadline n, every one of those catches must bring back a different missing label. The rule applies after every release. Write only the catches, in order, as a circular word c of length m. The entire walk can be reconstructed.

1. Just before catch i the missing set is the length r+1 window starting at i.
2. Just after that catch it is the length r window starting at i+1.
3. The next release adds the label at i+r+1 to the missing set.

Conversely, take any circular word in which each r+1 consecutive letters are distinct. These formulas define an alternating closed walk. In step 3 the new missing label is outside the preceding r letters, so it was held. It returns after exactly n contact changes. Every allowed state occurs precisely when the windows of both sizes cover every subset of their respective sizes. A catch word records identities. Its digits are not siteswap heights.

For instance, on seven labels the word below starts by missing 1, 2, 3 and 4. The held set is 567. Catch 1 to get 1567, release 1 again, then catch 2. Thus two visits to 567 already have different successors.

```text
1234152673415634257162351246573164723547
```

This connects the [central levels problem](https://arxiv.org/abs/1912.01566) to [universal cycles for subsets](https://arxiv.org/abs/0809.3725). A Hamilton cycle alone gives no requested waiting bound. A universal cycle for one subset size alone need not cover the adjacent size. Here both window sizes must work on one word. These references motivate the question. The numerical exclusions below come from this project's search.

## Why some lengths can be skipped completely

Let M = binomial(2r+1,r), the number of sets in each layer. Covering takes m = M+e catches for some nonnegative excess e. Each label occurs f times in the catch word, with f depending on the label. Its occurrences belong to (r+1)f large windows counted with multiplicity. Among the M required large sets it occurs binomial(2r,r) times. Thus the number of extra large windows containing that label is

```math
(r+1)(f-C_r),\qquad C_r=\frac{1}{r+1}\binom{2r}{r}=\frac{M}{2r+1}.
```

The integer C_r is the difference of binomial(2r,r) and binomial(2r,r-1). The corresponding extra count for small windows is r(f-C_r). Therefore a label in even one extra window occurs at least once more than baseline in the word. Summing f-C_r over labels gives e. A single extra large window needs r+1 such labels. **Either e is zero, or e is at least r+1.** If equality holds, all additional large windows are the identical set of r+1 labels and every extra small window lies inside it.

For five labels this excludes 22 and 24 steps. For seven it excludes 72, 74 and 76. The remaining exceptional cases require actual searches.

## Exhaustive checks

[The enumerator](coverings.mjs) builds words left to right. The next label must avoid the previous r labels. Unused labels can be named in order of first appearance. This removes only renamings. Each new large window and its small suffix consume one occurrence apiece. A duplicate consumes one unit of the combined excess budget 2e. Append the initial r labels once more to test every join. Exactly 2m windows have now been counted, so at most 2e duplicates forces full coverage on both layers.

For seven labels at 78 steps, rotate one extra large window to the front and call its letters 1234. The equality case above permits skipping any branch with a repeated set outside this core. No further rotation assumption is made. The search found no solution at 70 or 78 steps. The 80-step witness needs no uniqueness assumption.

For five labels the search found no solution at 20 steps and 13 words at 26 steps up to renaming with a specified start. All 13 are distinct normalized rotations of 1231425312345. Hence the optimal walk for deadline five is unique up to relabelling and shifting the start. The [second search](../check_coverings.mjs) works directly on held sets, fixing the first pair and first capture. It finds 52 solutions at each of deadlines five and six, as expected from the two possible permutations of the initial pair and two of the remaining unnamed labels. It checks every closing edge and the waits across the join.

For three labels the circular word 123 attains the six-state lower bound. For five and seven, the 20- and 70-step witnesses attain the respective state-count bounds once the deadline is relaxed. These facts settle every integer deadline for these sizes in the stated model.

## Reproduce

From the Lean directory run the following commands.

```sh
lake build
node --test validation/coverings.test.mjs
node check_coverings.mjs | diff -u validation/coverings.json -
```

[The symmetry search](symmetry.md) settles the nine-label minimum at 252 and counts fourteen optimal seven-label catch words up to rotation and renaming. The Lean proof of the nine-label minimum uses a witness and a state count. The rotationally symmetric nine-label optima form one reversal pair. The existence of asymmetric optima remains open here.
