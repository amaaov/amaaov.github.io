import test from "node:test";
import assert from "node:assert/strict";
import { linkedHoldingInputs } from "../linked-inputs.mjs";

test("leaves ordinary calculator links on the original defaults", () => {
  assert.equal(linkedHoldingInputs("?siteswap=7", ["siteswap"]), undefined);
});

test("reads the selected video values and leaves other inputs open", () => {
  const search = "?fromVideo=1&siteswap=423&duration=9.75&holdTwos=false&other=30";
  assert.deepEqual(linkedHoldingInputs(search, ["siteswap", "duration", "holdTwos", "catches"]), {
    siteswap: "423", duration: "9.75", holdTwos: "false",
  });
});
