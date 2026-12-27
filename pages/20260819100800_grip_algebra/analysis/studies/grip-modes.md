# When does the grip come back?

[Holding Topology](../../../20260819100800_grip_algebra.md#beyond-a-binary-grip) · [Spin during a hold](poi-windows.md) · [Questions](questions.csv) · [Next tests](backlog.md#club-grips-and-recorded-changes)

Watch one marked club. At each release record the hand and also how it holds the club. The second reading can change while the first stays the same. Even a perfect record of which hand holds which club leaves that distinction open.

## Q78. Do release grips return with the labelled clubs?

Take three abstract grip modes A, B and C. Try a rule that swaps A with B after a throw of height 1 and B with C after a 7. Each swap leaves the third mode alone. Apply the rule from release to the next release of the same club. It summarizes a whole flight and hold. It says nothing about when the grip was acquired.

Compare two siteswaps, 111177 and 111717. Release one club on each integer beat, alternating hands. A throw of height h feeds the release h beats later. Catch it half a beat before that release, as in the [quarter-dwell examples](../siteswap_protocols.csv). The hands have the same timetable in both patterns. During each beat they hold nothing for the first half and one club for the second half. Each throw goes to the opposite hand.

Both heights advance one place modulo six, so each release has exactly one predecessor. Follow one club. It visits all six positions once in order, advancing 4 × 1 + 2 × 7 = 18 beats before returning to the same position. Three clubs cover the 18 slots. The six-beat shift permutes the clubs, and the 18-beat shift restores every label and hand. Each club makes four short throws and two long ones. The times at which a particular club is held can differ between scores.

Write X for the first swap and Y for the second. Read operations left to right.

- In 111177 the route gives XXXXYY. Pairs cancel, so every mode returns. The three clubs have 3³ = 27 independent starting assignments.
- In 111717 the route gives XXXYXY. Cancel XX and start in A. The remaining XYXY takes A through B, C and C to B. It sends B to C and C to A. No mode returns after one or two such passages. All return after three, at 54 beats.

A club starting elsewhere in the word sees a cyclic rotation. Moving the start across a step simply relabels the modes by that step's bijection. Thus the fixed-mode counts and return times are unchanged.

### How much depends on the chosen rule?

For any marked, closed, labelled schedule, follow the releases of each prop in order, including the seam. Give each step a known permutation of k modes. Assume independently selectable initial modes and no constraints coupling props. Write f for the number of fixed modes of the composite permutation on a route. Each fixed mode at the first release extends uniquely around the route and every closed assignment starts with one. Multiply the f values across routes to count assignments. The count includes assignments of shorter period.

With two modes the only permutations are identity and interchange. They commute, so any two routes with matching height multiplicities give the same composite under a common height-only rule. Three is the smallest alphabet that can separate the two scores here. The restriction to permutations matters. A rule that resets to a specified mode can erase the previous one.

Of the 36 ordered pairs of permutations on three modes, 12 let both scores close at 18 beats and 12 let neither close. Six favour each score. To see the split, both products are even, hence either identity or a three-cycle. Commuting pairs agree. Among noncommuting pairs there are three possibilities.

- Two distinct swaps give the example above in six ways.
- With X a swap and Y a three-cycle, XXXXYY is a three-cycle. XYXY is identity because conjugating Y by X reverses it. These six choices reverse the result.
- With X a three-cycle and Y a swap, the products reduce to X and YXY. Both are three-cycles.

The [enumeration](grip_modes.json) covers all four binary pairs and all 36 ternary pairs. It gives no probability distribution for human grips.

## Q79. Can you locate the changes without reading every grip?

[Resolved under the following assumptions](grip-access.md). The extended proof covers limited replays, rolling windows and the distinction between finding discrepancies and recovering grip modes.

Require the release grips to repeat after the marked period. Charge one edit when a club's next release mode differs from the prescribed image. Allow any replacement at any step, without altering timing or contact. An edit counts a discrepancy between two readings. A performer could make several adjustments between them.

On a route of L releases with no fixed mode, zero edits are impossible. Choose any one edge to edit and any mode at its destination. Propagate through the other L−1 edges. The omitted edge must disagree, since agreement would give a fixed mode. Each assignment identifies its own edited edge and destination mode. There are exactly kL optimal assignments. A route with f positive needs zero edits and contributes f choices. Multiply choices and add edit counts across routes.

For 111717 under the two swaps, closing at 18 beats takes exactly three edits. The number of optimal assignments is (3 × 6)³ = 5,832. All give the same labelled hand contacts, even though their release grips differ.

### A recording with a known start

Recover the complete minimum-edit assignment. One reading reveals the exact mode at one chosen release. The score, labels, rules and phase are known. A route with one fixed mode needs no reading. With more than one fixed mode, any one reading suffices since the maps are invertible.

On a route with no fixed mode, every **predetermined** set of readings must cover all L releases. Omit a vertex. One assignment edits its incoming edge. Restore the prescribed value there and leave all other readings intact. The discrepancy moves to the outgoing edge by injectivity. For a one-vertex route, any mode is possible and one reading is necessary.

With **adaptive** access to the recording the sharp worst case is

$$1 + \lceil \log_2 L \rceil.$$

Read one mode. Each of the L edges can still be the unique edit. From the known mode propagate forward and backward without edits. At any other vertex these two predictions disagree, since agreement would close the whole route. The reading tells which arc from the starting vertex contains the edit. Each further reading gives at most two answers. Bisecting the remaining ordered edge list attains the binary lower bound. Once the edge is known, the first reading determines every other mode along the unedited path.

These costs add across independent routes. For a lower bound an adversary can retain the larger candidate group on each queried route independently. For the upper bound finish one route at a time. Thus the three routes of 111717 need 18 predetermined readings or 12 adaptive ones in the worst case. The latter may require going backwards in the recording. The same task on 111177 needs three readings either way.

### One live pass

Suppose each release can be inspected only when it occurs, over a single marked period. Even an adaptive observer needs L readings in the worst case on a route with no fixed mode. Consider the run with its only discrepancy on the seam, from last release to first. If the observer skips the first release, moving the discrepancy to the first outgoing edge changes only the skipped value. If the observer first skips a later release, consider instead two runs agreeing with the observed prefix. Put the discrepancy immediately before the skipped vertex in one and immediately after it in the other. The unedited prefix determines the same starting mode in both, and backward propagation from that mode makes the suffix identical. The observer skips the same vertex and cannot distinguish the two runs. For L = 1 the single unknown mode still requires inspection.

Place the discrepancies at the seams of all three routes to force all 18 readings in one live pass. A recording saves six readings here because the observer can return to an earlier release.

## What to measure on a club

The supplied title “Learn Reverse & Staff Grips” prompted the distinction. The footage and terminology remain unverified. A, B and C have no assigned technique names. First mark contact region along the club and hand orientation relative to its directed axis separately. Check whether the named grips overlap on those dimensions before choosing categories. Record the club, hand, capture, release, intervening loss of contact and any occlusion. Leave uncertain readings unknown.

For repeated throws of a given height, compare destinations from the same starting mode. Several destinations contradict a deterministic height-only rule. Two starting modes reaching the same destination contradict invertibility. Check hand, spin and time held before attributing a discrepancy to an intentional adjustment. Estimate permitted changes on separate trials before using the edit count to predict anything about effort. No trajectory, clearance or performer data enter the calculation.

## Reproduction

Run in this directory with Python 3.12.

```sh
python3.12 -B -m unittest discover -s checks -p 'test_grip*.py'
python3.12 -B checks/grip_modes.py | cmp - grip_modes.json
python3.12 -B checks/verify.py | cmp - results.json
```

The [route calculation](checks/grip_modes.py) follows destination releases. The [tests](checks/test_grip_modes.py) compare labelled paths against the stored 3, 441 and 531 protocols. They enumerate all 729 assignments on a six-release route for each ternary rule pair and each score, then search both the unrestricted and forward-only observation trees for the specified 111717 case. The general arguments above are written proofs.
