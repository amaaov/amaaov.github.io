# Demo Playwright suite

Shared browser tests for interactive demos.

## Setup

```bash
cd demo
npm install
npm run install-browsers
```

## Run

```bash
cd demo
npm test
```

Covers:

- `trainer`
- `chord_progressions`
- `running_entropy`
- `scenes/kompone/kompone`
- `holding_topology_fm1`
- `holding_topology_animator`
- `holding_calculator`

Run `npm run test:holding` from `demo/` to check the calculator formulas and report line, branch, and function coverage for its calculation modules. The tests compare the calculator with independently expanded event intervals. `npm test` runs those checks before Playwright.
