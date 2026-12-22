# amaaov.github.io

[Articles](https://amaaov.github.io/pages.html) and [interactive demos](https://amaaov.github.io/demos.html) about juggling, music, software and performance.

## Mathematics of juggling

Start with the [three-ball cascade](https://amaaov.github.io/juggling.html). Change the dwell ratio while keeping the same siteswap and tempo. Compare the time both hands are empty with the predicted flight time and throw height.

- [Holding Topology](pages/20260819100800_grip_algebra.md) introduces grip algebra and the juggling state space.
- The [siteswap animator](demo/holding_topology_animator/) uses this [JavaScript parser](pages/20260819100800_grip_algebra/siteswap.js). The [physics calculator](demo/holding_calculator/) estimates the mechanical demands of the pattern.
- The [3D passing simulator](pages/20260824170700_holding_topology_passing/) includes club passing, feeds and triangles. [FM-1](demo/holding_topology_fm1/) turns siteswap patterns into music.
- The [analysis guide](pages/20260819100800_grip_algebra/analysis/README.md) explains how to reproduce the [model results](pages/20260819100800_grip_algebra/analysis/results/) from [scenario data](pages/20260819100800_grip_algebra/analysis/scenarios.csv) with Ruby and Julia. The [Lean 4 guide](pages/20260819100800_grip_algebra/analysis/lean/README.md) separates proofs from finite comparisons.

## Run locally

Serve the repository root with a static HTTP server, for example on a machine with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local juggling guide](http://127.0.0.1:8000/juggling.html). The guide and equations work without JavaScript. The simulators need it.

After editing a Holding Topology formula in either HTML edition, update the corresponding Markdown and regenerate the embedded MathML. Run the model and simulator tests with Node.js.

```sh
node usr/scripts/render_holding_math.mjs
node --test pages/20260819100800_grip_algebra/tests/*.test.js pages/20260824170700_holding_topology_passing/tests/*.test.js
```

See the [licence](LICENSE) and the credits in individual articles.
