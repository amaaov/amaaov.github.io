#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "$0")/../../lean"
work="${1:?Pass the absolute Juggling Lab probe directory}"
packages="$work/verified"
export NODE_PATH="$packages"
compare() {
  local saved="$1"
  shift
  echo "Replaying $saved"
  node "$@" | cmp - "validation/$saved.json"
}
node --test validation/*.test.mjs
compare word-results check_words.mjs
compare boundaries check_boundaries.mjs
for name in clocks coverings hands; do compare "$name" "check_$name.mjs"; done
( status=0; node check_external.mjs "$work" || status=$?; test "$status" = 1 ) | cmp - validation/external/observations.json
node validation/check_classics.mjs "$work"
compare word-samples check_word_samples.mjs "$work"
# The upstream baseline exits with 1 on a known discrepancy.
( status=0; node check_catalogues.mjs "$packages" || status=$?; test "$status" = 1 ) | cmp - validation/catalogues.json
compare catalogues-repaired check_catalogues.mjs "$packages" ./repaired.cjs
compare animators check_animators.mjs "$packages"
compare animators-long check_animators.mjs "$packages" --longer
compare animators-seam check_animators.mjs "$packages" --seam
compare short-timing check_short_timing.mjs "$work"
compare short-timing-long check_short_timing.mjs "$work" --longer
compare external/order-short check_contact_order.mjs "$work"
compare external/order-long check_contact_order.mjs "$work" --longer
compare generated check_generated.mjs "$work"
