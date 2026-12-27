# One missing catch opportunity

[Rescue choices](rescue-clock.md) · [Lean](../lean/Juggling/RecoveryPhase.lean) · [Next tests](backlog.md#drops-and-the-empty-episode)

Remove one tick in every 31. A catcher ready every 30 ticks can be forced to wait once per catch. At spacing 31 the waits stop after at most one delay. At spacing 32 they recur once per 30 catches. A change of one tick on either side of the period separates three regimes.

## Q89. What feeds back?

Use a discrete clock, one hand and a fixed minimum spacing s ≥ 1 between catches. Every available tick offers one new catch. After a catch at t the hand next becomes ready at t+s. If ready but blocked it waits one tick and tries again. A catch therefore changes the time of the next test. A blocked tick during recovery incurs no extra wait. The system starts ready at an arbitrary phase.

This is a throughput experiment. It does not assign individual props or count D events. An opportunity can pass while the hand is recovering. To interpret it as a lost return one would need a label, a task and the remaining rescue opportunities from the [previous study](rescue-clock.md). A hand with no available catch at a tick need not be in the empty episode state.

Catching as early as possible maximizes catches in every finite prefix. The first catch is earliest. If the i-th greedy catch occurs no later than its counterpart in another plan, the hand also recovers no later, so the next greedy catch occurs no later. This comparison uses constant recovery and interchangeable opportunities. With every tick available, the hand catches every s ticks at rate 1/s. This regularity is present under steady input. If all opportunities are removed, catches stop.

### A single periodic gap

Block ticks congruent to zero modulo p ≥ 2. Compare the long-run catch rate with 1/s for the same hand. Put g = gcd(p,s). Until the first wait, ready ticks advance by s. Their phases visit exactly the p/g residues in the initial class modulo g. Dividing by g gives a step coprime to p/g, so a repeat requires a multiple of p/g steps.

- If g > 1, only the p/g starting phases in the blocked class ever wait. A single wait advances the phase by one into a clear class for good. The other phases never wait. All recover the full steady rate.
- If g = 1, every starting phase eventually waits. Reset time to that blocked decision. The first catch occurs at 1. The next blocked decision occurs after the least positive k satisfying p divides 1+ks. Such a k exists among 1 through p−1 because adding s visits every phase. This returns the decision process to its starting phase.

In the second case the cycle has k catches in T = 1+ks ticks. The **relative reduction** from the full rate is

$$1-\frac{k/T}{1/s}=\frac{1}{T}.$$

Since T is a positive multiple of p, the reduction is at most 1/p. Equality holds exactly when s divides p−1. For the reverse implication, k = (p−1)/s then gives the first possible positive multiple. There can be several maxima in a spacing sweep. The peak concerns a rate relative to the same spacing under steady drive.

| Period p | Spacing s | Ready waits in the long run | Catch rate | Relative reduction |
|---|---|---|---|---|
| 31 | 30 | One per 31 ticks | 1/31 | 1/31 |
| 31 | 31 | None | 1/31 | 0 |
| 31 | 32 | One per 961 ticks | 30/961 | 1/961 |
| 37 | 36 | One per 37 ticks | 1/37 | 1/37 |
| 37 | 38 | One per 1369 ticks | 36/1369 | 1/1369 |

The first two rows give the same catch rate with different delays and different baselines. At s = p+1 the next collision needs k = p−1 catches, so T = p². A short observation beginning at the first collision and ending before tick 961 cannot distinguish the next collision at 961 from a delay that never recurs. Period 37 tests the same prediction outside the initial example. This is a deterministic check of a formula.

## Q90. Moving one gap

Keep the same gap density and use a 62-tick clock. Compare missing phases {0,31} and {0,32}. At spacings 30 and 32 the first mask makes every starting phase encounter repeated waits. With the second mask both gaps fall on even ticks. An odd starting phase never waits. An even one waits once and then stays odd. This change leaves the number of blocked ticks fixed.

For **any fixed periodic mask** of period p ≥ 1, a full steady rate is possible exactly when at least one class modulo g = gcd(p,s) contains no blocked phase. At each ready tick, a catch preserves this class and a wait advances it by one. In a class containing a gap, some gap must be reached within p/g ready decisions unless a wait already occurred. A clear class permits catches forever. From initial class a, the total number of waits therefore equals the least nonnegative j for which a+j is clear modulo g. If no class is clear, the finite phase sequence eventually cycles with at least one wait per cycle. The greedy rate is then strictly below 1/s and the prefix comparison rules out full rate for every other plan too. The all-blocked case has zero catches.

The one-gap numerical bound does not apply unchanged to multiple gaps. For variable recovery or two hands, even the residue class need no longer stay fixed after a catch.

[Matched restarts](restart-clock.md) compare different initial waiting times on the same input. Even identical long-run rates can leave distinct catch times forever.

## Listening test

[Renderer](checks/recovery_audio.rb) · [Independent waveform checks](checks/check_recovery_audio.py)

Each click marks a ready wait. The five 5-second panels start ready at blocked phase zero. The playback clock assigns 5 milliseconds to each model tick. These synthetic clicks do not represent measured human timing. Click amplitudes use one common scale. There is no automatic playback.

| Seconds | Source | Check |
|---|---|---|
| 0–5 | s = 30 | A pulse every 31 ticks |
| 5–10 | s = 31 | One pulse at the start |
| 10–15 | s = 32 | A second pulse at local tick 961, 4.805 seconds into the panel |
| 15–20 | The single pulse from s = 31 with unit gain and lag 31 | Exact audio copy of the first panel |
| 20–25 | The same single pulse with gain −2 and lag 47 | Alternating polarity, bounded magnitude and clipping after growth |

The feedback instrument adds gain times its own delayed output to the sample and clamps to [−1,1]. It starts at zero in each panel. Sections one and four have **identical waveform samples** despite different raw observations. The delay of the filter alone determines the fourth section's rhythm. Use the raw and output columns in `recovery.csv` to distinguish them. Silence from rest stays silent. The fifth section stresses the numerical feedback only. A matching sound cannot identify the cause of a pattern. No mechanical resonance or human response was measured.

## Verification

[Lean](../lean/Juggling/RecoveryPhase.lean) proves the ready times before the first return, exclusion of a second wait after collision with a shared factor, restart at a blocked decision, the cycle lower bound and the divisibility condition for a cycle of length p. Phase coverage, throughput optimality and the general mask criterion have written arguments above.

[Ruby](checks/recovery_phase.rb) calculates the one-gap formula. [Julia](checks/recovery_phase.jl) follows every tick until phase and recovery counter recur for every starting phase. The [466 rows](recovery_phase.txt) cover p = 2 through 16 plus 30, 31 and 37, with s = 1 through 2p and 9,450 starting configurations. Columns give p, s, phases with no waits, one wait, recurring waits, then catches and ticks per rate calculation. For full recovery the final pair is normalized to 1 and s.

[JavaScript](checks/recovery_masks.mjs) compares the predicted number of waits with a direct walk from one decision to the next on all binary masks of lengths 1 through 8, s = 1 through 2p and every start. The [52,212 cases](recovery_masks.txt) are grouped by period into no waits, positive finite waits and recurring waits. Counting all masks includes repeated representations of shorter periods. These counts describe the design of the check.

Run from this directory. The audio step uses the separately installed `local/research-cycle` 0.2.0 helper or the portable copy. Its outputs are a mono WAV file and the matching CSV. A frame index divided by 24000 gives the audio time in seconds.

~~~sh
set -eo pipefail
(cd ../lean && lake build)
ruby checks/recovery_phase.rb | cmp - recovery_phase.txt
julia --startup-file=no --check-bounds=yes checks/recovery_phase.jl | cmp - recovery_phase.txt
node checks/recovery_masks.mjs | cmp - recovery_masks.txt
node --test checks/recovery-phase.test.mjs
out=../../../../tmp/research-review/signals
mkdir -p "$out"
ruby -r ../../../../.agents/skills/research-cycle/scripts/delay_probe.rb checks/recovery_audio.rb "$out"
python3.12 -B checks/check_recovery_audio.py "$out"
~~~
