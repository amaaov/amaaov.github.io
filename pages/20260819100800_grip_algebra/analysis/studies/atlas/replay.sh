#!/usr/bin/env bash
# No network. Supply absolute paths to compiled Mathlib and the optional probes.
set -eo pipefail
cd "$(dirname "$0")/../.."
M="${1:?Pass an absolute path to the Mathlib v4.19.0 checkout}"
export JULIA_DEPOT_PATH="${JULIA_DEPOT_PATH:-${TMPDIR:-/tmp}/grip-algebra-julia-depot}"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
(cd ../../.. && bundle exec polyrun --suite analysis parallel-minitest -- bundle exec ruby spec/analysis.rb)
julia --startup-file=no --check-bounds=yes julia/test/runtests.jl
(
  export GRIP_RESULTS_DIRECTORY="$stage"
  ruby ruby/generate.rb
  julia --startup-file=no julia/run_analysis.jl
  julia --startup-file=no julia/generate.jl
)
diff -qr -x assessment.md results "$stage"
(cd lean && lake build && ruby check_protocols.rb && node check_simulators.mjs)
if [[ -n "$2" ]]; then
  bash studies/atlas/comparisons.sh "$2"
else
  echo 'No external probe directory. Simulator fixture comparisons skipped.'
fi
node --test ../tests/*.test.js
cd studies
ruby check_proofs.rb "$M"
ruby limits/check.rb "$M" | cmp - limits/catalogue.md
(cd limits; python3.12 -B test_limits.py; python3.12 -B sweep.py | cmp - results.json)
python3.12 -B checks/verify.py | cmp - results.json
python3.12 -B checks/signs.py | cmp - signs.csv
python3.12 -B checks/observation_order.py | cmp - observation_order.csv
python3.12 -B checks/trade_overlap.py | cmp - trade_overlap.csv
node checks/signs.mjs
node checks/grip-clocks.mjs --test
python3.12 -B checks/transition_check.py
for name in criteria check_frontier check_drop_zero check_rescue_clock check_restart_clock; do
  ruby "checks/$name.rb"
done
for name in contact_rhythm recovery_phase rest_cost; do
  ruby "checks/$name.rb" | cmp - "$name.txt"
  julia --startup-file=no --check-bounds=yes "checks/$name.jl" | cmp - "$name.txt"
done
julia --startup-file=no --check-bounds=yes checks/rest_cost.jl --fractional | cmp - rest_fraction.txt
bash atlas/gate.sh
