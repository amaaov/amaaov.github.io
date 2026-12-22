import assert from "node:assert/strict";
import test from "node:test";
import { latexToMathMl, splitLeadingMathPunctuation } from "../formula.js";

test("renders occupancy snapshot S(t)", () => {
  const math = latexToMathMl("S(t)=01");
  assert.match(math, /<math/);
  assert.match(math, />S</);
  assert.match(math, />01</);
});

test("keeps quantified aggregation operators at text size", () => {
  const quantified = latexToMathMl("\\forall i\\in O,\\exists j\\in O");
  assert.match(
    quantified,
    /<mo form="prefix" stretchy="false" largeop="false" movablelimits="false">∀<\/mo>/,
  );
  assert.match(
    quantified,
    /<mo form="prefix" stretchy="false" largeop="false" movablelimits="false">∃<\/mo>/,
  );

  const aggregation = latexToMathMl("\\bigvee_{i\\in O}b_i");
  assert.match(
    aggregation,
    /<mo stretchy="false" largeop="false" movablelimits="false">∨<\/mo>/,
  );
  assert.equal(aggregation.includes("⋁"), false);
});

test("renders state-to-state arrow", () => {
  const math = latexToMathMl("S(t_0)\\to S(t_1)");
  assert.match(math, /→/);
  assert.match(math, /t/);
});

test("renders event-labelled arrows and typed viability horizons", () => {
  const event = latexToMathMl("P(H_i\\xrightarrow{e}H_j)");
  assert.match(event, /→/);
  assert.match(event, />e</);
  assert.equal(event.includes(">xrightarrow<"), false);

  const viability = latexToMathMl(
    "C_{D,I\\to A}(x)=\\{\\gamma:I\\to D:\\exists t\\in I,t>0,\\gamma(t)\\in A\\},I\\subseteq[0,\\infty)",
  );
  assert.match(viability, /γ/);
  assert.match(viability, /∞/);
  assert.match(viability, /⊆/);
  assert.match(viability, /&gt;/);
  assert.equal(viability.includes(">gamma<"), false);
  assert.equal(viability.includes(">infty<"), false);
});

test("renders derivative of lean", () => {
  const math = latexToMathMl("\\dot x(t)");
  assert.match(math, /<mover/);
  assert.match(math, />x</);
});

test("renders inverted-pendulum sketch", () => {
  const math = latexToMathMl("\\ddot{\\theta}\\approx\\frac{g}{\\ell}\\theta+\\frac{u}{m\\ell^2}");
  assert.match(math, /<mfrac/);
  assert.match(math, /θ/);
  assert.match(math, /ℓ/);
});

test("renders boxed process claim", () => {
  const math = latexToMathMl("\\boxed{\\text{balance is a transition process}}");
  assert.match(math, /<menclose/);
  assert.match(math, /balance is a transition process/);
});

test("renders viability set with braces", () => {
  const math = latexToMathMl("V(x)=\\{\\text{viable}\\}");
  assert.match(math, /\{/);
  assert.match(math, /viable/);
});

test("renders viability cardinality", () => {
  const math = latexToMathMl("|V(x)|\\gg 0");
  assert.match(math, /≫/);
});

test("punctuation after inline math stays with the formula so a line cannot open on a comma", () => {
  assert.deepEqual(splitLeadingMathPunctuation(", K"), { glued: ", ", rest: "K" });
  assert.deepEqual(splitLeadingMathPunctuation(" когда"), { glued: "", rest: " когда" });
});
