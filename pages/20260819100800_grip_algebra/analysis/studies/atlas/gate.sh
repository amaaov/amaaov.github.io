#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "$0")"
python3.12 -B test_atlas.py
node --test graph.test.cjs
cd ../../../../..
ruby usr/scripts/check_article_delivery.rb \
  --budget pages/20260819100800_grip_algebra/analysis/studies/atlas/delivery.json \
  --reports tmp/holding-atlas/delivery
