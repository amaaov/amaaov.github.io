import { test, expect } from "@playwright/test";

test("the calculator updates all results and reports incompatible inputs", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  const results = page.getByRole("region", { name: "Calculated values" });
  await expect(results.getByTestId("objects")).toHaveText("3");
  await expect(page.getByRole("spinbutton", { name: "Objects", exact: true })).toHaveCount(0);
  await expect(page.getByRole("slider", { name: "Objects", exact: true })).toHaveCount(0);
  await expect(results.getByTestId("duration")).toHaveText("80 s");
  await page.getByRole("textbox", { name: "Total duration" }).fill("100");
  await page.getByRole("textbox", { name: "Dwell time (s)" }).fill("0.25");
  await expect(results.getByTestId("a")).toHaveText("50 s");
  await expect(results.getByTestId("average")).toHaveText("2.5");
  await page.getByRole("slider", { name: "Catches", exact: true }).press("ArrowRight");
  await expect(page.getByRole("spinbutton", { name: "Catches", exact: true })).toHaveValue("201");
  const heldTime = page.getByRole("textbox", { name: "Time in κ" });
  await heldTime.fill("20");
  await expect(page.getByRole("status")).toContainText("Time in κ");
  await heldTime.clear();
  await page.getByRole("textbox", { name: "Siteswap" }).fill("52");
  await expect(page.getByRole("status")).toContainText("Invalid siteswap");
  await expect(results.getByTestId("duration")).toHaveText("—");
  await page.getByRole("slider", { name: "Siteswap" }).press("ArrowRight");
  await expect(page.getByRole("textbox", { name: "Siteswap" })).toHaveValue("02");
  await expect(results.getByTestId("objects")).toHaveText("1");
  await expect(results.getByTestId("k")).toHaveText("100 s");
});

test("duration fields accept minutes and seconds and retain precise slider values", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  const results = page.getByRole("region", { name: "Calculated values" });
  const duration = page.getByRole("textbox", { name: "Total duration" });
  const slider = page.getByRole("slider", { name: "Total duration" });
  for (const value of ["1:30", "1.30", "1 30", "1 minute 30 seconds"]) {
    await duration.fill(value);
    await expect(results.getByTestId("duration")).toHaveText("90 s");
    await expect(slider).toHaveValue("90");
    await expect(duration).toHaveValue(value);
  }
  await duration.fill("1:60");
  await expect(duration).toHaveAttribute("aria-invalid", "true");
  await expect(duration).toHaveValue("1:60");
  await expect(results.getByTestId("duration")).toHaveText("—");

  await slider.evaluate((control) => {
    control.value = "90.25";
    control.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(results.getByTestId("duration")).toHaveText("90.25 s");
  await duration.clear();
  await page.getByRole("textbox", { name: "Time in α", exact: true }).fill("1 30");
  await page.getByRole("textbox", { name: "Time in ακ", exact: true }).fill("1.30");
  await expect(results.getByTestId("duration")).toHaveText("180 s");
});

test("441 shows the all-unheld time contributed by the quick pass", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  await page.getByRole("textbox", { name: "Siteswap" }).fill("441");
  await page.getByRole("textbox", { name: "Total duration" }).fill("1:30");
  const results = page.getByRole("region", { name: "Calculated values" });
  await expect(results.getByTestId("a")).toHaveText("1.5 s");
  await expect(results.getByTestId("dwell")).toHaveText("0.45 s");
  await expect(results.getByTestId("maximum")).toHaveText("3");
});

test("crossing twos remain short passes and dropping episodes get an explicit refusal", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  const siteswap = page.getByRole("textbox", { name: "Siteswap" });
  await siteswap.fill("(4x,2x)");
  await page.getByRole("spinbutton", { name: "Dwell (%)" }).fill("100");
  await expect(page.getByTestId("shortestFlight")).toHaveText("0.02 s");
  await expect(page.getByTestId("maximum")).toHaveText("2");
  await siteswap.fill("[2-2]");
  await expect(siteswap).toHaveValue("[2-2]");
  await expect(page.getByRole("status")).toContainText("Open the episode in Holding Topology Animator");
  await expect(page.getByTestId("shortestFlight")).toHaveText("—");
  await siteswap.fill("55500");
  await expect(page.getByTestId("objects")).toHaveText("3");
});

test("the siteswap slider includes hybrid patterns and calculated values use two decimals", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  const siteswap = page.getByRole("textbox", { name: "Siteswap" });
  const slider = page.getByRole("slider", { name: "Siteswap" });
  await slider.press("End");
  await expect(siteswap).toHaveValue("(0,5)!(5,0)!(0,5)!(1,0)!");
  await expect(slider).toHaveAttribute("aria-valuetext", "(0,5)!(5,0)!(0,5)!(1,0)!");
  await expect(page.getByTestId("objects")).toHaveText("4");

  const duration = page.getByRole("textbox", { name: "Total duration" });
  await siteswap.fill("([44],4)(0,0)([22],2)");
  await duration.fill("160");
  await expect(page.getByTestId("a")).toHaveText("66.67 s");
  await expect(page.getByTestId("k")).toHaveText("93.33 s");

  await siteswap.fill("441");
  await duration.fill("100");
  await expect(page.getByTestId("a")).toHaveText("1.67 s");
  await expect(page.getByTestId("ak")).toHaveText("98.33 s");
  await expect(page.getByTestId("average")).toHaveText("2.02");
});

test("catch pace, dwell percentage and the hold switch update the timing results", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  const results = page.getByRole("region", { name: "Calculated values" });
  await page.getByText("Other matching timings", { exact: true }).click();
  await expect(results.getByRole("list").getByText(/150 CPM/).first()).toBeVisible();
  await page.getByRole("textbox", { name: "Siteswap" }).fill("2");
  await page.getByRole("spinbutton", { name: "Catches per minute (CPM)" }).fill("180");
  await page.getByRole("spinbutton", { name: "Dwell (%)" }).fill("25");
  await page.getByRole("spinbutton", { name: "Catches", exact: true }).fill("120");
  await expect(results.getByTestId("catches")).toHaveText("0");
  await page.getByRole("checkbox", { name: "Treat a non-crossing 2 as a hold" }).uncheck();
  await expect(results.getByTestId("duration")).toHaveText("40 s");
  await expect(results.getByTestId("catchesPerMinute")).toHaveText("180 CPM");
  await expect(results.getByTestId("averageFlight")).toHaveText("0.5 s");
});

test("switching cascades keeps the catch pace while updating the held share per object", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  await page.getByRole("textbox", { name: "Total duration" }).fill("85");
  const results = page.getByRole("region", { name: "Calculated values" });
  await expect(results.getByTestId("catchesPerMinute")).toHaveText("141.18 CPM");
  await expect(results.getByTestId("windowCatchesPerMinute")).toBeHidden();
  await expect(results.getByTestId("heldPercent")).toHaveText("50%");
  await page.getByRole("textbox", { name: "Siteswap" }).fill("5");
  await expect(results.getByTestId("catchesPerMinute")).toHaveText("141.18 CPM");
  await expect(results.getByTestId("dwell")).toHaveText("0.64 s");
  await expect(results.getByTestId("heldPercent")).toHaveText("30%");
});

test("the charts reveal the quick pass and updates from a measured start phase on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/demo/holding_calculator/index.html");
  await page.getByRole("textbox", { name: "Siteswap" }).fill("441");
  await page.getByRole("textbox", { name: "Total duration" }).fill("1:30");
  await page.getByRole("link", { name: "View holding charts" }).click();
  const charts = page.getByRole("region", { name: "Holding over time" });
  const interval = page.getByRole("slider", { name: "Inspect time interval" });
  await interval.press("ArrowRight");
  await expect(interval).toHaveAttribute("aria-valuetext", "0.9 to 0.92 seconds, 3 unheld, α");
  await expect(charts.getByRole("listitem").filter({ hasText: "3 unheld" })).toContainText("1.67%");
  await page.getByText("How dwell changes holding").click();
  await expect(charts.getByRole("row").filter({ hasText: "50%" }).filter({ hasText: "1.67%" })).toBeVisible();

  await page.getByRole("spinbutton", { name: "Catches", exact: true }).clear();
  await page.getByRole("spinbutton", { name: "Catches per minute (CPM)" }).fill("150");
  await page.getByRole("spinbutton", { name: "Dwell (%)" }).fill("50");
  await page.getByRole("spinbutton", { name: "Start phase (beats)" }).fill("2");
  await page.getByRole("textbox", { name: "Total duration" }).fill("0.02 s");
  await expect(charts.getByText("Start phase 2 beats.", { exact: false })).toBeVisible();
  await expect(charts.getByRole("listitem").filter({ hasText: "3 unheld" })).toContainText("100%");
  await expect(page.getByTestId("catches")).toHaveText("1");
  await expect(page.getByTestId("windowCatchesPerMinute")).toHaveText("3,000 CPM");
});

test("mechanical inputs and fatigue observations update the limits and results", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html");
  await page.getByRole("textbox", { name: "Siteswap" }).fill("5");
  await page.getByRole("link", { name: "Height and force" }).click();
  const mechanics = page.getByRole("region", { name: "Height and force" });
  await mechanics.getByRole("spinbutton", { name: "Mass per object (g)" }).fill("100");
  await expect(mechanics.getByTestId("throwHeight")).toHaveText("2.4 m");
  await expect(mechanics.getByTestId("meanContactForce")).toHaveText("3.27 N");
  await expect(mechanics.getByTestId("peakForceMinimum")).toHaveText("4.91 N");
  await mechanics.getByRole("spinbutton", { name: "Height limit (m)" }).fill("2");
  await expect(mechanics.getByText("The highest throw exceeds the height limit.", { exact: false })).toBeVisible();
  await expect(mechanics.getByText(/model stays in ακ at 90\.36% dwell/)).toBeVisible();
  await mechanics.getByText("Fatigue observations", { exact: true }).click();
  await mechanics.getByRole("spinbutton", { name: "Peak force before run (N)" }).fill("6");
  await mechanics.getByRole("spinbutton", { name: "Peak force after run (N)" }).fill("4");
  await mechanics.getByRole("textbox", { name: "Time to observed break (s)" }).fill("0:37");
  await expect(mechanics.getByTestId("capacityChange")).toHaveText("-33.33%");
  await expect(mechanics.getByTestId("observedBreak")).toHaveText("37 s");
  await expect(mechanics.getByText("The post-run force reading falls below", { exact: false })).toBeVisible();
});

test("different throws in 441 have accessible heights on the mobile chart", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/demo/holding_calculator/index.html");
  const siteswap = page.getByRole("textbox", { name: "Siteswap" });
  await siteswap.fill("441");
  const slider = page.getByRole("slider", { name: "Inspect throw in the cycle" });
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", /Throw 1 .*apex 0.49 mm/);
  await page.getByText("Throw heights and flight times").click();
  await expect(page.getByRole("row").filter({ hasText: "1.77 m" })).toHaveCount(2);
  await siteswap.fill("02");
  await expect(page.getByText("This pattern has no throws.")).toBeVisible();
});

test("the animator runs as a standalone demo with a desktop inspector", async ({ page }) => {
  await page.goto("/demos.html");
  await page.getByRole("link", { name: "Holding Topology Animator" }).click();
  await expect(page.getByRole("heading", { name: "Holding Topology Animator" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  const separator = page.getByRole("separator", { name: "Settings width" });
  await expect(separator).toBeVisible();
  await separator.press("ArrowLeft");
  await expect(separator).toHaveAttribute("aria-valuenow", "296");
  await page.getByText("Find or generate siteswap").click();
  await expect(page.getByRole("button", { name: "Find by mask" })).toBeVisible();
});

for (const { article, language, settings } of [
  { article: "20260819100800_grip_algebra_en.html", language: "en", settings: "Settings" },
  { article: "20260819100800_grip_algebra.html", language: "ru", settings: "Настройки" },
]) {
  test(`the ${language} article embeds a working localized animator on a phone`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 375, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/pages/${article}#simulator`);
    const embed = page.locator("iframe");
    await embed.scrollIntoViewIfNeeded();
    const animator = embed.contentFrame();
    await expect(animator.locator("html")).toHaveAttribute("lang", language);
    await expect(animator.locator("canvas#toss-court")).toBeVisible();
    await expect(animator.locator("#accessible-state")).toContainText("ακ");
    const before = (await embed.boundingBox()).height;
    await animator.getByRole("button", { name: settings }).click();
    await expect(animator.locator("#dwell-control")).toBeVisible();
    await expect.poll(async () => (await embed.boundingBox()).height).toBeGreaterThan(before);
    await animator.locator("#pattern-source").fill("02");
    await expect(animator.locator("#accessible-state")).toContainText("κ");
    await expect(page.locator(".formula math").first()).toBeAttached();
    await page.reload();
    await expect(animator.locator("#pattern-source")).toHaveValue("02");
    expect(errors).toEqual([]);
  });
}
