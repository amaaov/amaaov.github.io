# How much replay does one grip change require?

[Q79 and its grip model](grip-modes.md#q79-can-you-locate-the-changes-without-reading-every-grip) · [Frozen cases](grip_modes.json) · [Further measurements](backlog.md#club-grips-and-recorded-changes)

For the three clubs in 111717, one replay saves six readings. A rolling recording can save the same six if it retains the last seven beats, including the boundary. Six beats save only five readings. The gap comes from one club's release times.

## Decision and scope

Q79 is resolved for a known marked period, exact readings, independent labelled routes and arbitrary changes of grip at fixed contact times. The conclusions below concern the worst case over minimum-change assignments. They cover two separate ways to restrict access to a recording. The general proofs are written arguments. The executable checks cover finite instances.

Each route has L releases in time order. Edge i goes from release i to the next release of the same club. The last edge crosses the seam to release zero. A known permutation on each edge predicts the next grip. A discrepancy costs one, regardless of which alternative grip replaces the prediction. Recover the entire assignment of release grips, including the changes. A reading gives one exact grip at one release. Keep all answers. Time spent watching, pausing and computing is free.

A fixed mode of the composite permutation determines a closed assignment without changes. If there is exactly one, it costs zero readings. If there are several, one reading distinguishes them by invertibility. Their change locations alone are already known to be empty.

## Reduction to one unknown edge

Suppose there is no fixed mode. Deleting any one edge leaves a path. Choose any mode at any vertex and propagate in both directions along the path. The deleted edge must disagree, since otherwise the composite would have a fixed mode. This proves that one discrepancy is necessary and sufficient. It also proves that the first reading, wherever taken, leaves all L edges possible.

Number the edges cyclically starting at that first reading. A further reading at offset j compares the two predictions obtained by going forwards and backwards from the first reading. They are distinct, since equality would close the unedited route. One answer puts the discrepancy among the first j edges, the other in the remaining suffix. Subsequent possibilities form an interval in this order. A query outside the interval's internal cuts cannot split it.

Once the edge is identified, the first reading determines every grip. For L greater than one the cost of locating just the edge is the same, since any successful search must read at least once. For L = 1 the edge is known without reading, but recovering its mode takes one reading.

## A bounded number of passes

Let p count all forward passes, including the first. Each starts at the same marked beginning. Within a pass one may skip any releases and choose the next reading after seeing the previous answer. A replay restarts the same recording.

With q readings **after** the first, the largest searchable number of edges is

$$C(q,p) = \sum_{i=0}^{\min(q,p)} {q \choose i}.$$

The sharp cost is one plus the least q with C(q,p) at least L.

To prove the upper bound on capacity, allow the observer to finish p full circuits from the first reading, even if it came late. This only extends the available recording. Each circuit now presents cuts in increasing offset order. A split leaves either earlier cuts, requiring another circuit, or later cuts, still available on this circuit. Thus the two branches can hold at most C(q−1,p−1) and C(q−1,p) possibilities. With no readings or no circuits left at most one possibility can remain.

Conversely, start at release zero. For any interval with at least two candidates and length at most the sum of those two capacities, take as many earlier candidates as the first capacity permits while leaving at least one later candidate. The earlier branch can restart on the next pass. The later branch can continue immediately. Induction attains the sum, with both boundary capacities equal to one. Pascal's identity gives the formula.

At one pass the capacity is q+1. With at least q passes it is 2 to the power q. For six edges, two passes and three comparisons have capacity seven. Two comparisons can handle only four edges even with unrestricted access. For eight edges, two passes and three comparisons fall one short.

For a concrete six-release plan, read positions 0 and 3. If the discrepancy is on edges 0–2, replay and read 1 and, if needed, 2. Otherwise read 5 on the first pass. That either identifies the seam or leaves edges 3 and 4, distinguished by reading 4 on replay. The numbers here index releases of one club.

## A rolling window

One forward pass now permits instant inspection of any release at most W ticks behind the furthest time reached. The boundary is inclusive. Looking back never resets the clock. Take strictly increasing times t₀ through t₍L−1₎. A reading can always be made as early as its time and prior readings allow.

Test a budget of q comparisons after reading release zero. Set b = 0. While b is short of the last index and comparisons remain, spend one comparison. With r further comparisons left, choose the largest j greater than b satisfying

$$j-b \le 2^r, \qquad t_j-t_{b+1} \le W.$$

Read j. If the prediction from b fails, the discrepancy lies on the j−b edges just crossed. All internal cuts remain in the window, so ordinary bisection finishes in at most r readings. Otherwise set b = j and continue. Reaching the final release on this branch identifies the seam. The first budget that succeeds gives the minimum cost after adding the initial reading.

### Why starting later cannot help

Follow any successful strategy on an assignment whose discrepancy is at the seam. After the first reading let a and b be the least and greatest indices read. The internal edges from a up to b have been excluded. Every edge outside that interval remains possible by propagation. An uninspected release outside the span must still be accessible. Otherwise the two alternatives putting the discrepancy on its incoming or outgoing edge agree everywhere else and cannot be separated.

A useful next reading expands the span on one side by d edges. The other answer must distinguish those d alternatives with r remaining binary comparisons, so d is at most 2 to the power r. Expanding to the right as far as j also requires the first skipped release b+1 to remain accessible at j. If j = b+1 this holds automatically.

Compare with the proposed strategy after the same number of readings. Its right endpoint g, measured from zero, is at least the other strategy's span b−a initially. Suppose this holds before an expansion.

- If a = 0, only rightward expansion helps. Starting from g at least b, the target j is either already covered or closer, with its first skipped release at least as late as b+1.
- If a is positive, release zero is still unresolved. On the seam branch it must remain accessible even after a useful expansion, unless the expansion itself reads zero. In either case the entire new span lies within W ticks of time zero. From g the proposed strategy can therefore reach at least the new span length, since it needs at most d more positions and all earlier indices fit the window.

This proves the comparison by induction. A successful strategy must span all L−1 internal edges on the seam assignment. The greedy test reaches that span whenever any strategy can, even if its first reading was chosen freely.

### Where the seventh beat matters

The middle route of 111717 releases at beats 4, 5, 12, 13, 14 and 15. With three comparisons after the first reading, a window shorter than seven beats forces the first comparison to stop at beat 5. The remaining two comparisons can advance at most two and then one positions on the seam branch. This leaves an internal edge unresolved. With seven beats, read 4, 12, 14 and 15 on that branch. At 12 the skipped release at 5 is still available. The other two routes already fit a two-beat window.

The [recorded totals](grip_modes.json) for integer windows of zero, one, two through six, and seven beats are respectively 18, 15, 13 and 12 readings. Wider windows cannot improve on the unrestricted lower bound of 12.

## Combining routes and restricting changes

For either access model, merge the individual plans by time, independently on each pass. Process pending lookbacks immediately. The common clock never needs to wait for an unobserved future answer. Conversely the possible assignments form a product. On each query an adversary can select a branch of greatest remaining cost for that route. Advancing the shared clock cannot make any other route cheaper than if it could choose its own clock. Each reading can therefore reduce the sum of remaining worst-case costs by at most one. This proves additivity.

A list of permitted pairs for each edge can change the answer. Take binary modes, two identity steps and a swap. Requiring all three transitions to follow their rules prevents closure. Requiring all three to preserve the mode leaves two constant assignments with a known seam discrepancy. One reading determines the assignment. Requiring two interchanges followed by preservation forces three discrepancies. These are synthetic controls.

For any supplied finite lists, the [reference search](checks/grip_search.py) enumerates allowed cyclic assignments, retains all minimum-cost rows and reports infeasibility if none remain. It tries every informative next release, partitions the remaining rows by the actual observed mode, takes the worst branch and minimizes over choices. Each split strictly reduces the candidate set. One remaining row costs zero. An unresolved state with no informative move costs infinity. Skipping an uninformative reading preserves all options. Starting the next pass early or delaying an available reading cannot improve access. This gives an exact small-instance procedure even when the one-edge reduction fails. The search grows exponentially and the examples supply no measured transition lists.

## Checks and remaining evidence

The [capacity and window algorithms](checks/grip_access.py) use the proofs above. The [independent tests](checks/test_grip_access.py) search actual assignments without fixing the first observation. They compare one through four passes for binary routes of lengths 1–12, every sequence of gaps 1 or 3 through length 7 at every integer window through the full span, the three ternary routes and a joint search on two interleaved routes. The [reproduction commands](grip-modes.md#reproduction) also check the frozen output.

The local [protocols](../siteswap_protocols.csv) describe throw routes and dwell. The [human observation template](../julia/human_observations_template.csv) has no paired release modes. The [poi matrix](../../../20261118_poi_workshops/grip-matrix.tsv) describes a different prop and movement. None establishes attainable club transitions. The [remaining work](backlog.md#club-grips-and-recorded-changes) concerns measurements and observation errors. No claim of priority or measured human performance follows from this resolution.
