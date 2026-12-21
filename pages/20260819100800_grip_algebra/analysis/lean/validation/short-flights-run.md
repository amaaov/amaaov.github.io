# Reproduce the short flight comparisons

Run from the [Lean directory](../README.md) with Node 22.14, Lean 4.19.0, Ruby and JDK 25. Prepare the separate absolute path `$work` using [the external setup](external/README.md#reproduce) through compilation. Recompile the probe if it predates the configurable sample rate. The [package script](external/packages.sh) fetches seven versioned archives, including the generator's lazyarray-lite dependency, verifies SHA-256 digests and extracts them in a new directory. No npm install is required. Review the external code before execution. Use an empty directory for a fresh extraction. Archives can also be supplied locally under the names in the script.

```sh
packages="$work/verified"
sh validation/external/packages.sh "$packages"
sh validation/external/compile.sh "$work"
lake build
ruby check_protocols.rb
node --test validation/*.test.mjs
```

The build checked 392 imported theorem declarations. Seven protocol comparisons and eleven tests passed.

## Enumeration and generators

```sh
node check_words.mjs > "$work/original.json"
cmp validation/word-results.json "$work/original.json"
node check_boundaries.mjs > "$work/second.json"
cmp validation/boundaries.json "$work/second.json"
node check_generated.mjs "$work" > "$work/full.json"
cmp validation/generated.json "$work/full.json"
```

All three files matched. [The generator comparison](../check_generated.mjs) streams Juggling Lab's output one ball count at a time. It keeps leading zeros significant, verifies every landing permutation and rejects duplicates. The `-f -rot -se` options keep repeated periods and rotations and omit transition sequences. [The state graph comparison](../check_boundaries.mjs) reconstructs the totals independently of those programs.

## Validation, orbit calculation and a temporary repair

```sh
export NODE_PATH="$packages"
result=0
node check_catalogues.mjs "$packages" > "$work/raw.json" || result=$?
test "$result" = 1
cmp validation/catalogues.json "$work/raw.json"
sed 's/reducePeriod(actions, actionEquality)/reducePeriod(actions, (a, b) => a.quantity === b.quantity \&\& actionEquality(a, b))/' "$packages/siteswap/index.js" > "$packages/repaired.cjs"
node check_catalogues.mjs "$packages" ./repaired.cjs > "$work/fixed.json"
cmp validation/catalogues-repaired.json "$work/fixed.json"
```

The unmodified run returned 1 for the recorded 20 discrepancies. Both outputs matched. The comparison uses [the full Lean acceptance list](decimal.lean) for the stated alphabet. The edited copy is a diagnostic control. No package in the site or external registry was changed.

## Animation and timing

```sh
node check_animators.mjs "$packages" > "$work/a.json"
cmp validation/animators.json "$work/a.json"
node check_animators.mjs "$packages" --longer > "$work/b.json"
cmp validation/animators-long.json "$work/b.json"
node check_animators.mjs "$packages" --seam > "$work/c.json"
cmp validation/animators-seam.json "$work/c.json"
node check_short_timing.mjs "$work" > "$work/short.json"
cmp validation/short-timing.json "$work/short.json"
node check_short_timing.mjs "$work" --longer > "$work/long.json"
cmp validation/short-timing-long.json "$work/long.json"
node check_contact_order.mjs "$work" > "$work/original-order.json"
cmp validation/external/order-short.json "$work/original-order.json"
node check_contact_order.mjs "$work" --longer > "$work/original-long.json"
cmp validation/external/order-long.json "$work/original-long.json"
git diff --check
```

All seven files matched. The two original runs used the default four midpoints per beat. The short flight comparison used twenty. The diff check was clean. These were headless checks. No browser interface or published article changed.
