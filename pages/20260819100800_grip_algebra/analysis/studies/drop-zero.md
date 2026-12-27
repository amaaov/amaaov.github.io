# When the last return is lost

[Holding Topology](../../../20260819100800_grip_algebra.md#retention-state) · [Signs](signs.md) · [Proofs](../lean/Juggling/DropZero.lean) · [Open work](backlog.md#drops-and-the-empty-episode)

One ball leaves the hand. Both hands are empty. There is still a catch to make. Later the hands are just as empty and that catch is gone. Which observation changed?

## Q80. Two domains for the same ball

Keep a fixed inventory U of N labelled props and a changing set O of props in the current task. For the episode studied here each label is in exactly one of three states.

- H. Held in the task, called tained in the article.
- F. Free with a live obligation to return, called leased.
- X. Outside the episode. Retain the exit event separately to distinguish a failed return from deliberate removal.

Write H and F also for the sets of labels in those states, h and f for their sizes. The active set is O = H ∪ F. The sign of O is the existing pair of existence tests

$$S_O=([f>0],[h>0]).$$

- α or a, 10. At least one return is live and no prop is held.
- κ or k, 01. At least one prop is held and no return is outstanding.
- ακ or ak, 11. Both kinds are present.
- ∅, 00. Neither kind is present. The episode has no active prop.

On a fixed nonempty domain every prop either satisfies the grip rule or fails it. The two existential statements cannot both be false. Zero becomes reachable by allowing membership to change. X is a status of an individual prop relative to the task. The sign 00 concerns the whole active set. A hidden prop with unknown status must remain an uncertainty in the observation.

Read the inventory separately. If retired props remain physically unheld, the inventory sign is S_U = ([N>h],[h>0]). After the last ball falls, S_U is α and S_O is ∅. If someone holds a retired prop elsewhere, measure their actual grip under the inventory rule. The assumption about X then needs revision. Restricting the observation to one participant in a pass can give zero locally while the group remains active.

The existing [grip algebra](../../holding.js) already has an empty sign. The [object relation](../../object_relation.js) keeps the return obligation. The [court](../../toss.js) filters abandoned positions out of its live count. The choice of domain explains why these observations can differ.

## When does the drop happen?

Specify the intended return, permitted corrections and deadline first. With a fixed task and known dynamics, consider the set of permitted continuations that can still achieve that return. A throw opens a lease. A catch fulfils it. A drop ends the lease on failure. In a feasibility model record the first loss of every permitted continuation, with a stated convention at the deadline. Appending a successful rescue to a permitted prefix would already have supplied a continuation at the earlier time.

In a recording the last possible rescue may be unknown. Report the last confirmed live time and first confirmed loss as a bracket. A missed cue can still admit a late catch. A planned bounce can preserve the lease through floor contact. Removing a prop deliberately while held is a dump. If the task ends at a first mistake, record that stop separately from the fate of the remaining props. Ending the observation alone gives a cut with unknown future.

A simultaneous rescue of every prop can be impossible even when each can still be saved separately. Two balls needing the same last available catch slot give a simple example. A task-level failure therefore need not imply that either individual lease is already empty. The [intervention study](continuation.md) separates competing recoveries.

## The transitions into zero

Take one event at a time. The algebra allows multiple props in a hand and imposes no hand capacity, reach or flight-time constraints. Record the state immediately after each event, including a repeated sign. The four letters specify the only permitted changes in the closed episode.

- T, throw. H becomes F.
- C, catch. F becomes H.
- D, drop. F becomes X.
- M, deliberate removal or dump. H becomes X.

Throws and catches keep the active count fixed. Each D or M reduces it by one. For any prefix, with letters also denoting event counts,

$$h=h_0-T+C-M,\qquad f=f_0+T-C-D,\qquad |O|=|O_0|-D-M.$$

A drop has exactly four possible sign effects.

- α becomes ∅ when the last free prop leaves and no prop is held.
- α stays α when another free prop remains and no prop is held.
- ακ becomes κ when the last free prop leaves and a hold remains.
- ακ stays ακ when a hold and another free prop remain.

A loss can thus produce κ without a catch. A lone held prop can leave directly by M, giving κ to ∅ without a drop. A single event cannot take ακ to ∅. A simultaneous packet retiring all active props can. If exits and admissions coincide, compare the state before and after the entire packet. An intermediate zero introduced only by serializing the packet has no observed duration.

There are three different reasons to record the same empty endpoint. An episode may be waiting to start, it may have ended by choice, or it may have lost its final return. Keep entry cause, time and pending task separately. A siteswap digit 0 refers to one slot. Other props may still be held or due elsewhere, as in the [55500 test](../../tests/object_relation.test.js). In the closed model no event can leave zero. Reopening the task with a pickup X to H gives κ. Admitting an incoming free prop gives α. Both need an explicit source. A fresh admission can start a new episode even if the physical label is reused.

## What changes in the topology and the measurements?

For a fixed choice of n active labels the grip states form the old n-dimensional cube. Each exit removes a coordinate and enters a different cube. For N available labels the family has 3 to the power N labelled states. Choosing the active subset and its binary grip gives the same count. There is one empty state, 2 to the power N minus one states of each pure sign, and the remaining states are mixed. The two-prop case has nine states, split 1, 3, 3 and 2. A fixed inventory of two held-or-free props has only four states. Its bit string 00 means both are free, giving the sign 10. The two zeros of an episode sign are existence flags, not individual grip bits. At zero active labels the cube is a single vertex.

The empty sign is neutral when composing groups by logical OR. It is absorbing in time only when the allowed moves exclude admissions. In a closed episode every cycle stays within one active subset because the active count can only decrease. A return to the same sign after a drop does not restore the retired coordinate.

From h holds and f leases the shortest route to zero has h+f events if dumping is allowed. Each exit removes at most one label. If only failed leases may exit, each initial hold first needs a throw, giving 2h+f. These are counts in the unrestricted event model. Travel time and hand capacity can change feasibility.

On a fixed observation window of positive length include a fourth duration share. Then

$$P_{\alpha}+P_{\kappa}+P_{\alpha\kappa}+P_{\emptyset}=1.$$

For example, hold one ball for one beat, keep its return live for two beats and observe one further beat after its loss. The active record has one beat of κ, two of α and one of ∅. Keeping the physically unheld ball in the inventory gives three beats of α instead. Truncating at the loss gives α share 2/3 of the active time. The three answers use different denominators or different sets. With no active time, the conditional shares are undefined. A single instantaneous visit to zero can count as an event with zero duration.

## Q81. Can the signs count drops?

Assume a known initial inventory of n held props, only the four isolated events above, no admission and a complete active sign after **every** event through the first zero. No prop names, counts or event letters are observed. The target is the total number of D events.

For n at most three, the total is uniquely determined for every finite length. For every n at least four, the shortest ambiguous histories have n+2 events. The [Lean proof](../lean/Juggling/DropZero.lean) covers arbitrary lengths.

### Why the endpoint matters

Start with three held props. TC and TD both give κ, ακ, κ. The first ends with three held, the second with two. Stopping there loses the difference. Observing through zero imposes an extra constraint.

Track h plus the number of drops so far. A move acting on a held prop decreases this quantity by one. A move acting on a leased prop increases it by one. Two histories starting together therefore keep equal values if the source kind always agrees.

For at most three props, the possible mixed counts (h,f) are (1,1), (2,1) and (1,2). Two matching histories cannot simultaneously occupy (2,1) and (1,2). To see this, entering mixed from κ leaves exactly one free, and entering from α leaves exactly one held. To stay mixed from (2,1) one must act on a held prop. From (1,2) one must act on a free prop. From (1,1) one must leave mixed. These transitions preserve the exclusion. Exiting mixed to κ always acts on a free prop, and exiting to α on a held prop. At a pure sign the source kind is already given. This proves the invariant by induction. At zero both held counts vanish, so the drop totals agree.

Repeated signs carry information. With two props, TDM gives κ, ακ, κ, ∅ and TCMM gives κ, ακ, κ, κ, ∅. If we keep only changes of sign, the histories agree despite one drop versus none. The exact event clock is essential.

### Four props

Read each column after its event. The pairs are (held, free).

~~~text
event        start    1      2      3      4      5      6
history I             T      T      D      D      M      M
counts        4,0    3,1    2,2    2,1    2,0    1,0    0,0
history II            T      M      M      C      M      M
counts        4,0    3,1    2,1    1,1    2,0    1,0    0,0
active sign     k     ak     ak     ak      k      k      0
inventory       k     ak     ak     ak     ak     ak      a
~~~

Both readings agree throughout. The first history has two drops. The second has none. For n ≥ 4 keep the extra props held during the first four events and finish both histories with n−2 deliberate removals. The ambiguity survives.

To see minimality, a complete record has D+M = n and T = C+D. Its length is n+D+2C. Two different drop totals at a common length must differ by at least two. The construction attains the resulting lower bound n+2. With no deliberate exits every prop must eventually drop in a closed history to zero. The ambiguity requires that both exit causes are allowed.

## Evidence and limits

The [Ruby calculation](checks/drop_zero.rb) merges count prefixes by sign history. The [Julia calculation](checks/drop_zero.jl) follows individual prop states and branches on every allowed event type. Prop names do not affect a move here, so one eligible representative per event suffices. The [census](drop_zero.txt) records n, event count, number of complete event words, distinct active sign traces, traces with multiple possible drop totals and the largest difference in its first six columns. The [four remaining columns](drop-spread.md#q83-which-case-is-typical) measure ambiguity by word and with active counts. It covers n from zero through six and lengths n through n+6. At four props and six events, 40 words yield 32 traces. Exactly one trace is ambiguous.

The [JavaScript checks](checks/drop-zero.test.mjs) replay the two histories against the existing relation functions. In the court example 76 at its recorded break, two abandoned props remain visible with zero live props. The deliberate 2- ends in zero too. An unreadable input can also produce a blank fallback. Keep input validity and event provenance separate. These are simulator conventions. They cannot date a physical loss.

Run from this directory with the project's Lean toolchain on PATH.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/check_drop_zero.rb
node --test checks/drop*.test.mjs ../../tests/object_relation.test.js ../../tests/siteswap_episode.test.js
python3.12 -B checks/verify.py | cmp - results.json
~~~

To test the physical interpretation, annotate a clean release, a late rescue, a permitted bounce, a failed return, a deliberate exit and a restart. Retain both inventory and episode signs, disputed loss intervals and the raw observation clock. Compare the inferred loss time under each declared task rule. The claim that most juggling definitions omit zero remains an open literature question. The [first comparison](drop-spread.md#q86-what-already-exists) includes a variable landing schedule. A prevalence review would need a defined corpus and separate coding for explicit zero, implicit empty sets, scope restricted to active performance and genuinely missing cases.
