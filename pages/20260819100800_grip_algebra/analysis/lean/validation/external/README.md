# External simulator comparison

The [runner](../../check_external.mjs) exercises two independent animation engines without rendering pixels. The [saved run](observations.json) contains the disagreement lists, counts and selected labelled traces. The inputs and timing are fixed below. No third-party sources or binaries are part of the Lean project.

## What disagreed

[gswap](https://github.com/yDgunz/gswap/tree/d14a538a4b8e90293a381a6c2dea0784a509624c) accepted 37 invalid decimal words. Its [validator](https://github.com/yDgunz/gswap/blob/d14a538a4b8e90293a381a6c2dea0784a509624c/js/Pattern.js#L84-L104) inspects twice the maximum height in beats. For `0022`, the first four landing times are 0, 1, 4 and 5. The repeated zeros then collide at 4 and 5. The mean is exactly one. The validator also accepts both invalid synchronous pairs. The source explicitly leaves synchronous validation unimplemented.

For 45 of 112 valid positive decimal inputs, the repeating release sequence differed from the requested word even after allowing rotation. For example, the observed `13` cycle has four successive slots containing `[1]`, `[3,1]`, `[3]` and `[]`. The rotated input `31` reproduced its requested heights. The [initialization and next-throw code](https://github.com/yDgunz/gswap/blob/d14a538a4b8e90293a381a6c2dea0784a509624c/js/Juggler.js) schedules the first props on successive beats and advances a shared counter on catches. For `13` the first prop returns when the second already has a throw scheduled. A possible repair would initialize from the periodic landing state and advance by beat, checking successive slots against the input.

[Lean examples](../../Checks.lean) establish that the double release can satisfy `Realization.Fits` while failing `Realization.replays`. The former allows multiplexing. The latter checks just the positive heights per beat of a vanilla input with zero represented by an empty slot. Apply both checks. A successful contact comparison alone would have missed all 45 changes.

## What agreed

- Lean supplied every nonempty decimal word of length at most four with heights 0 through 5, plus the four synchronous pairs with each side either `2` or `2x`. [Juggling Lab v1.6.6-java](https://github.com/jkboyce/jugglinglab/tree/28a141ad37ae1101f9b0f5dc73f4b024bee231b8) matched all 1,558 acceptance decisions. Both engines matched counts on mutually accepted inputs.
- Juggling Lab returned 421 cycles, including 214 pattern entries from its [siteswap list](https://github.com/jkboyce/jugglinglab/blob/28a141ad37ae1101f9b0f5dc73f4b024bee231b8/patterns/jboyce_siteswap%20list.jml), `2T` and two passing examples. Only the pattern field before the first semicolon was taken from the list. Repeated entries count separately. All 332 decimal cycles reproduced their words.
- gswap returned 114 cycles, covering all 112 valid decimal words without zero and the two valid synchronous pairs. Words containing zero were tested at the validator only in gswap. Its animation code assigns times to props directly and the adapter assumes positive release heights.
- Lean accepted every returned labelled route. Contacts matched each engine's own routes at 22,424 sampled instants in Juggling Lab and 3,968 in gswap. Juggling Lab held `2` and threw `2T`. gswap threw `2`. Both threw `(2x,2x)`.

## How the traces were compared

The [Java probe](JugglingLabProbe.java) expands the throw matrix by the order of the JML path permutation. It calls `isHandHoldingPath` with the inverse mapping on successive loops. The [gswap adapter](gswap.mjs) observes branches in `Juggler.update`, reads times and hands, and uses the next release of the same prop for its destination. It uses circular dwell motion and replaces jQuery's vector copies with `Object.assign`. It waits 12 beats and looks for a repeated labelled timing state within 256 beats. Steps of 1/8 and 1/32 beat gave identical observations.

Both use half a beat of dwell. Juggling Lab uses two beats per second and zero spread between simultaneous catches. At eight ticks per beat, Lean compares the four odd ticks per beat, away from event boundaries. Each saved row lists prop, beat, height, source lane, target lane and hold flag. The trace lists contact flags by prop. This leaves event endpoints, default timing, body motion, collisions in space, other releases of the software and full grammar equivalence untested.

## Reproduce

From the Lean directory, use Lean 4.19.0, Node 22, a JDK (tested with 25), curl, tar and a POSIX shell. The JAR versions are from the upstream [Java build](https://github.com/jkboyce/jugglinglab/blob/28a141ad37ae1101f9b0f5dc73f4b024bee231b8/pom.xml). Prepare a separate working directory. Review external code before running it.

```sh
work=$(mktemp -d)
mkdir "$work/jlab" "$work/gswap"
curl -fsSLo "$work/jlab.tgz" https://codeload.github.com/jkboyce/jugglinglab/tar.gz/28a141ad37ae1101f9b0f5dc73f4b024bee231b8
curl -fsSLo "$work/gswap.tgz" https://codeload.github.com/yDgunz/gswap/tar.gz/d14a538a4b8e90293a381a6c2dea0784a509624c
tar -xzf "$work/jlab.tgz" --strip-components=1 -C "$work/jlab"
tar -xzf "$work/gswap.tgz" --strip-components=1 -C "$work/gswap"
curl -fsSLo "$work/commons.jar" https://repo.maven.apache.org/maven2/org/apache/commons/commons-math3/3.6.1/commons-math3-3.6.1.jar
curl -fsSLo "$work/ortools.jar" https://repo.maven.apache.org/maven2/com/google/ortools/ortools-java/9.4.1874/ortools-java-9.4.1874.jar
lake build
sh validation/external/compile.sh "$work"
node check_external.mjs "$work" > "$work/result.json"
```

The runner exits with status 1 if it finds differences. The pinned versions produced that status. To verify the exact findings independently of the exit status, run

```sh
cmp validation/external/observations.json "$work/result.json"
```

## Four external programs and two local controls

[When Simulators Disagree](../../../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/en.html#experiment) replays a [separate comparison](../check_panel.mjs) on every valid string of one through four digits from 1 through 5. There are 112 such strings. The [112 entries in the classics catalogue](../README.md#preset-comparisons) are a different collection.

The two pinned programs above are joined by [JMLib 2.0.1](https://www.npmjs.com/package/jmlib/v/2.0.1) and [Juggling Tools 1.1.0](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0). The site animator and FM-1 share project conventions. Their browser and C snapshots appear separately and do not enter the external agreement totals. FM-1 runs as host-compiled firmware code, without hardware. All six rows replay recordings. There is no live request to an external animator.

The [adapters](animators.mjs) read movement and catch flags from JMLib and hand coordinates from Juggling Tools with thrown holds switched off. Samples use the midpoints of the four quarters of each beat. Five engines use half a beat of dwell. JMLib quantizes dwell, giving 6/12, 4/8, 5/10 or 4/9 of a beat. We use its frame containing each midpoint and also check every native frame against the corresponding Lean clock. None of these readings measures real contacts or certifies equality between samples.

Lean checks route consistency, ball count, sampled contacts and whether the heights reproduce the input up to rotation. A changed input can still have internally consistent contacts. For a successful replay the first matching phase aligns the recorded sequence to the written word. Otherwise the original recorded start is retained. The [comparison](../../../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/panel.mjs) sorts whole per-ball binary histories before assigning letters. It keeps multiplicity, permits one fixed renaming, and compares over a common period. Heights omit the hold flag. The second view keeps it. The last compares sampled sets of held balls, ignoring hand and geometry.

Of 672 schedules, all passed the route and contact checks. All four external programs agreed on heights for 67 inputs and on the heights with holds for 39. The same 39 had equal sampled contact histories. Relative to Juggling Lab, JMLib differed on exactly the 15 strings containing a cyclic 12. Juggling Tools agreed on every input. For gswap the 45 changed sequences and the treatment of twos both matter.

Removing repetitions and grouping rotations gives 30 families. All four programs agreed on sampled histories throughout four families, on some inputs in thirteen families, and on none in thirteen. These are exhaustive counts in a small input domain with fixed settings. The software sample is purposive and excludes passing, synchronous and multiplex trials in this comparison.

After preparing `work` as above, use a C11 compiler and a fresh directory for the [pinned packages](packages.sh). Run from the Lean directory.

```sh
packages=$(mktemp -d)
sh validation/external/packages.sh "$packages"
node validation/check_panel.mjs "$work" "$packages" > "$work/panel.json"
cmp "$work/panel.json" ../../../20261221163750_the_mathematics_of_juggling/experiments/when_simulators_disagree/recordings.json
```
