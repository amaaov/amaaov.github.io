# Who holds the same poi?

Take a single instant, a fixed list of $n>0$ named props and exactly two possible holders. Count a poi once for each person who retains it, regardless of how many fingers or hands they use. A support elsewhere on the body counts if it retains the poi under the chosen rule. The head and knob belong to one prop. Assume exact answers, no restrictions on hand capacity and no constraints from earlier or later instants.

For changes within a hold, see [the spin observations](poi-windows.md). Counting distinct poi alone cannot identify a reversal.

## Counting distinct props

Let $A,B$ be the two sets, of sizes $a,b$. Write $s=|A\cap B|$ and $q=|A\cup B|$. The shared props occur twice in the sum, so $q+s=a+b$. The possible group counts are all integers in

$$\max(a,b)\le q\le\min(n,a+b).$$

For any such $q$, put $a+b-q$ labels in both sets, $q-b$ in A alone, $q-a$ in B alone and $n-q$ in neither. These are nonnegative and sum to $n$. This is inclusion-exclusion. The observation question concerns what one must inspect to recover the overlap.

For two props and one hold each, sharing gives $q=1$ and separate holds give $q=2$. Both individual signs are mixed in both cases. Combining signs on **disjoint** lists of props is a different operation. Here one must take the union by label before classifying it.

## Exact worst-case cost

One inspection chooses a label and reports its two holder bits. Both totals are given. The target is $q$, not the list of identities. If the range is a singleton, no inspections are needed. Otherwise $0<a,b<n$.

With A's list given, inspect the smaller of A and its complement. In A count the shared props and subtract that count from $a+b$. Outside A count the props held by B and add to $a$. The worst-case cost is exactly $\min(a,n-a)$.

To prove necessity, suppose $x$ unchecked labels belong to A and $y$ lie outside. B still holds $r$ unchecked labels. The remaining overlap can be any integer from $\max(0,r-y)$ to $\min(x,r)$. Two answers are possible exactly when both parts are nonempty and $0<r<x+y$. Before the smaller part is exhausted, an adversary can preserve this ambiguity. Answer yes if $r>1$ and no otherwise, while at least two labels will remain. Both parts still contain a label after fewer than the stated number of inspections. The two completions have different group counts.

With only the two totals given, the worst-case cost is $n-1$. The last pair of bits follows by subtraction. For the lower bound, answer the first $n-2$ queries in their chosen order using $a-1$ and $b-1$ holds. Each person has one hold left. The two remaining labels can receive these holds together or separately. That works even if the next query depends on previous answers.

## When only the sign matters

The three cases are $q=0$ for $\alpha$, $0<q<n$ for $\alpha\kappa$ and $q=n$ for $\kappa$. A nontrivial range with $a+b<n$ gives mixed in every completion. Otherwise the two costs above remain sharp for the sign. With totals alone, arrange the first $n-2$ answers to cover all those labels, possible since $(a-1)+(b-1)\ge n-2$. The final choice then separates all-held from mixed.

With A known, answer yes outside A and answer yes on the first $b-(n-a)$ queries inside A, then no inside A. A completion covering every label remains possible. Before $\min(a,n-a)$ queries there is still an unchecked outside yes and an unchecked inside no in that completion, since $b<a+(n-a)$. Swap them to produce a mixed completion with identical answers so far.

For three poi, compare $a=b=1$ with $a=2,b=1$. The first pair fixes the mixed sign but allows one or two retained props. In the second case ask about the one poi outside A. A yes gives three held and a no gives two. For four poi with $a=b=2$, one inspection cannot guarantee the sign even with A known.

## Order between observations

In the [throw matrix](../../../20261118_poi_workshops/data/heittomatriisi.tsv), HV-225 through HV-240 specify overlapping flights, HV-241 through HV-256 put events close together, HV-257 through HV-272 put the catch first, and HV-273 through HV-280 start both throws on the same beat. These are instructions. Only the first three groups concern the following exchange.

Start with one free and one held. The only events inside the window are capture of the first at $c$ and release of the second at $r$. Count intervals up to but excluding their right endpoint. All-held time is $\max(0,r-c)$ and all-free time is $\max(0,c-r)$. The rest is mixed. An exact tie changes the held identity with no time in either extreme. If both events are known only to lie strictly between the same two frames, both strict orders and a tie fit the endpoint states. Neither the order nor a positive minimum separation follows. For a single poi changing hands the overlap of two grips still counts as one held object.

## Scope of verification

[Lean](../lean/Juggling/Pair.lean) checks inclusion-exclusion, the count bounds, the remaining-overlap criterion, the adaptive budget with A known in the two-part counting game, and the three-label implication. The construction attaining every count, the totals-only and sign-specific arguments above are direct proofs on paper.

[Run the independent enumeration](checks/poi.mjs) from the repository root with `node pages/20260819100800_grip_algebra/analysis/studies/checks/poi.mjs`. Compare its output with [the saved results](poi.json). It enumerates both holder lists through nine labels. The minimax search branches on actual assignments, through five labels with totals alone and seven with A known up to relabelling. It also checks 81 pairs of event times against the video lab in complete-list mode, and four timed examples against both the calculator and the animator (share tolerance 1e-10). All are model checks.

The [grip matrix](../../../20261118_poi_workshops/grip-matrix.html) offers 13 occupied choices per exit. Nine receive paired timing options when combined with another such choice. This gives $2\cdot2\cdot13=52$ single-poi rows and $2(13^2+7\cdot9^2)=1472$ two-poi rows. The check compares the generated rows with the full download. A row is a choice of instructions. A continuous grip throughout either drill implies $\kappa$ by definition. Movement between rows needs its own observation.
