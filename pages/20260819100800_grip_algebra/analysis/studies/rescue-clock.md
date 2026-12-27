# When does a miss become unavoidable?

[Drop and zero](drop-zero.md) · [Loss clocks](drop-spread.md#q85-which-clock-dates-the-loss) · [Lean](../lean/Juggling/RescueClock.lean) · [Backlog](backlog.md#drops-and-the-empty-episode)

Three balls A, B and C are free. The first opportunity can take A or B. The second can take B or C. The last can take only A.

~~~text
slot                       1     2     3
eligible                  AB    BC     A
save all                   B     C     A
lose C                     A     B     -
lose B                     A     C     -
~~~

Catch B first and all three can be saved. Catch A first and one miss becomes certain. Either B or C can still be saved. Assigning the loss to a particular ball at this point would assert more than the observations warrant. The two first catches both change α to ακ.

## Q87. What does one choice cost?

Study one finite group of pending returns. Each slot accepts at most one eligible label. A label can be caught only once. Waiting is allowed. Eligibility may have gaps. Slots and eligibility are fixed before the first choice, and every assignment to distinct permitted slots is feasible. A catch removes the label from future choices and leaves the prop held. There are no new throws, admissions or deliberate exits. Slot time includes waits and can include multiple expirations. It differs from the [single-event clock](drop-zero.md#the-transitions-into-zero).

Call an uncaught return live while it still has a permitted slot, even if using that slot would sacrifice another return. Mark D at the first cut after its last unused opportunity has passed without a catch. A label with no initial opportunity is already outside at the first cut. Interpret that case as left censored if the earlier history is unknown.

At a cut let f count live returns and r be the largest number that can still be caught together. Write u = f−r. This is the minimum number of additional misses among live returns. It need not identify any particular prop. If D returns have already expired, then D+u is the minimum final number lost given the choices so far.

For the next slot write b = 1 for a catch and b = 0 for waiting. Let z count newly expired labels. Primes mean the next cut. Define the cost c = r−b−r′. Then

$$0 \leq c \leq 1,\qquad f=f'+b+z,\qquad u+c=z+u'.$$

The first inequality follows by prepending the chosen action to any remaining plan. For the other direction, waiting discards at most the one catch made in the current slot by an optimal plan. Taking x instead can also displace a later catch of x, but it saves x now. The net loss is at most one. Substituting f = r+u gives the balance equation. Thus D+u increases by exactly c. Summed to the end, final misses equal initial D+u plus the number of decisions costing one.

In the opening example, catching A costs one, with z = 0. Catching B next costs zero, with z = 1. The loss is now attributed to C. Counting both moments as separate drops would double the loss. Two props cannot exhibit this effect after a catch from a fully feasible start. At most one remains, and if it is still live it can be saved. Three slots are necessary for three saves. The example attains both minima.

### Which catch is costly?

Let w be the optimum after waiting and v the optimum over the same remaining slots with x removed. For an eligible x, catching x costs one precisely when both of these statements hold.

1. The current slot is essential. Waiting reduces r to w = r−1.
2. Every best plan on the remaining slots uses x. Removing x reduces w to v = w−1.

Indeed r−(1+v) = (r−w)+(w−v)−1, and each difference in parentheses is zero or one. [Lean](../lean/Juggling/RescueClock.lean) checks both cost bounds, this criterion and the balance equation for the declared counts. An eligible catch can never be worse than waiting in this model since 1+v ≥ w. It can be worse than another catch. In the example waiting and catching A each allow two saves in total.

### Entering zero

Give A the first slot and A or B the second. Wait twice.

| Cut | Sign | f | r | u | D | Minimum final losses |
|---|---|---:|---:|---:|---:|---:|
| Start | α | 2 | 2 | 0 | 0 | 0 |
| After first wait | α | 2 | 1 | 1 | 0 | 1 |
| After second wait | ∅ | 0 | 0 | 0 | 2 | 2 |

The first wait makes one miss inevitable without changing the sign. Two returns expire together at the second wait. Insert any number of empty slots between these opportunities and the time between the first unavoidable loss and the first named loss grows without bound. The same holds in elapsed time if the two opportunities can be arbitrarily far apart.

With n positive live returns, u is at most n−1 because one live return can be saved. All n sharing a single final slot attains the bound. If they all expire, the active sign becomes ∅ only when no prop is held. When B or C is caught after A in the opening example, the episode reaches κ and stays there. A failed task need never reach zero under these rules.

## Latest start for a rescue target

Number slots 1 through m. Given a fixed pool of n labels, how long can one wait before starting to save at least k of them? Here 1 ≤ k ≤ n. For a subset S of labels let N(S) be the distinct slots serving at least one label in S. Count slots once regardless of how many labels can use them.

The maximum possible saves is

$$r=\min_{S}\left(n-|S|+|N(S)|\right).$$

Every assignment saves at most n−|S| outside S and at most |N(S)| inside it. To see equality, choose a maximum assignment. Start with all unmatched labels. From reached labels visit every eligible slot, and from each reached assigned slot visit its owner. No reached slot can be vacant. A shortest path to one would allow shifting each owner to the next slot and adding the unmatched starting label. Every reached slot therefore has a distinct owner in the reached set S. Its assigned labels are exactly those owners. All labels outside S are assigned, proving equality. With a full assignment take S empty.

Apply the same formula after removing slots earlier than t. For each S put j = k−(n−|S|). Ignore j ≤ 0. The remaining requirement is at least j distinct neighbors at or after t. Hence the last usable starting slot equals the **minimum over S of the j-th latest slot in N(S)**. A missing j-th slot gives zero, meaning the target was impossible from the start. The slot itself remains usable. Waiting through it loses the target. For the opening example the latest starts for one, two and three saves are 3, 2 and 1.

This is a written matching argument. Lean checks the recursive decision bounds separately. The two finite implementations compare the subset formula with explicit assignments for every target.

## Q88. What needs to be recorded?

Consider two boards with the same labelled first and last opportunity, the same count of opportunities for each label and the same number of eligible labels at each slot.

~~~text
slot        1      2    3    4      5
I        ABCDE    AB    E    E    ABCDE
II       ABCDE    BE    A    E    ABCDE
~~~

Both give every label the same endpoints 1 and 5. Their per-label counts in alphabetical order are 3, 3, 2, 2, 4. In I, A through D compete for slots 1, 2 and 5, so only four saves are possible in total. C, B, E, wait, D achieves four. In II, C, B, A, E, D saves all five. Prepend the same slot for C alone to both boards. Both now permit all five catches. Waiting past that slot makes a miss inevitable in I alone. Both still have sign α and every label remains live.

Five labels and five slots are minimal for a disagreement about saving all. Indeed a failing board has some S with fewer neighbors than labels by the formula above. If S is the whole pool, the occupied slots are known from the slot counts and the other board fails too. If S has at most three labels it has at most two neighbors. Each member then has at most two opportunities and its full list is fixed by the endpoints and count, including an empty list. The same deficiency persists. A separating S therefore needs at least four labels and at least one outside label. Five slots are needed to save five labels. If every label has a contiguous window, its endpoints always specify all opportunities regardless of size.

## Return to recordings

For [Q85](drop-spread.md#q85-which-clock-dates-the-loss), start with one common time axis and a declared catch rule. Put certainly usable edges in a lower board and all possibly usable edges in an upper board. A lower assignment certifies feasibility only if its catches can be performed together. The upper board must cover every possible rescue. Under these assumptions the true maximum and latest start lie between the two computed values by inclusion. If the upper board fails, the target is impossible. If only the lower board fails, retain the uncertainty.

For each cut record the observed action, the remaining labels, the two boards, first unavoidable loss, each named expiry, observed contact and score stop separately. Include a late save to challenge any earlier declaration of impossibility. When a catch changes reach or blocks a later slot, compare action-dependent continuations before using the one-slot bound. For example, start with slots AB, A, C. Suppose catching A first blocks both later slots, while catching B first leaves them usable. The first choice saves one and the second saves three. This coupling is outside the proof. No human recordings were evaluated.

[Delayed recovery](recovery-phase.md) treats one action-dependent extension with a fixed spacing between catches. Each tick offers a new chance. Its waiting counts have a different meaning from named expirations here.

## Verification

The [Ruby calculation](checks/rescue_clock.rb) counts neighbors of every label subset. [Julia](checks/rescue_clock.jl) constructs the sets of labels catchable in successively longer prefixes and evaluates the suffixes separately. The [comparison](checks/check_rescue_clock.rb) checks all 74,963 binary boards for 0 through 4 labels and 0 through 4 slots. It compares initial and waiting optima, the remaining optimum with each label removed, and every target's latest start before accumulating totals.

The [frozen rows](rescue_clock.txt) list n, m, boards, boards allowing all n saves, eligible first catches on those boards, first catches costing one, such catches with every remaining label still live, and waits costing one with every label still live. The final column counts boards. The three preceding columns count board and catch pairs. With three props and three slots there are 247 fully feasible boards, 456 eligible first catches, 120 costly catches and 36 costly catches without an immediate named loss. These are counts of choices on binary boards, with no performer distribution assumed.

The [JavaScript tests](checks/rescue-clock.test.mjs) replay small cases using the existing grip and object relations, including the five-label pair outside the census. Run from this directory with the project's Lean toolchain.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/check_rescue_clock.rb
node --test checks/rescue-clock.test.mjs
python3.12 -B checks/verify.py | cmp - results.json
~~~
