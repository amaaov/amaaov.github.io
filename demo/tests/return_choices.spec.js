import { test, expect } from "@playwright/test";

test("the first catch can force a miss before any ball drops", async ({ page }) => {
  await page.goto("/demo/holding_topology_animator/index.html#rescue");
  const board = page.locator("#rescue");
  const click = name => board.getByRole("button", { name, exact: true }).click({timeout: 3000});
  const result = board.getByRole("status");
  await click("Catch A");
  await expect(result).toContainText("ακ");
  await expect(result).toContainText("Dropped 0");
  await expect(result).toContainText("Minimum final misses 1");
  await click("Catch B");
  await expect(result).toContainText("Dropped 1 (C)");
  await click("Undo");
  await click("Undo");
  for (const x of ["B", "C", "A"]) await click("Catch " + x);
  await expect(result).toContainText("κ");
  await expect(result).toContainText("Minimum final misses 0");
  await board.getByRole("combobox").selectOption("pair");
  await click("Wait");
  await expect(result).toContainText("α ·");
  await expect(result).toContainText("Minimum final misses 1");
  await click("Wait");
  await expect(result).toContainText("∅ ·");
  await expect(result).toContainText("Dropped 2 (A, B)");
  await click("Start over");
  await expect(result).toContainText("Minimum final misses 0");
});

test("Russian rescue controls fit a phone and allow a wait", async ({ page }) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto("/demo/holding_topology_animator/ru.html#rescue");
  const board = page.locator("#rescue");
  await board.getByRole("button", {name: "Пропустить"}).click({timeout: 3000});
  await expect(board.getByRole("status")).toContainText("α ·");
  expect(await board.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("restarting an empty episode can leave recovery time", async ({ page }) => {
  await page.goto("/demo/holding_calculator/index.html#restart");
  const clock = page.locator("#restart");
  const result = clock.locator("[aria-live]");
  await expect(result).toContainText("961", {timeout: 3000});
  await clock.getByLabel("Catch spacing").fill("31");
  await expect(result).toContainText("No further waits");
  await clock.getByLabel("Catch spacing").fill("30");
  await expect(result).toContainText("every 31 ticks");
  await clock.getByLabel("Pause").fill("29");
  await expect(result).toContainText("Recovery left 0");
  await clock.getByLabel("Catch spacing").fill("1");
  await expect(result).toContainText("Recovery left 0");
});

test("the atlas leads from a question to the matching experiment and back", async ({ page }) => {
  const atlas = "/pages/20260819100800_grip_algebra/analysis/studies/atlas/index.html";
  for (const [question, id] of [["Q87", "rescue"], ["Q91", "restart"]]) {
    await page.goto(atlas + "#" + question);
    await page.getByRole("link", { name: /Try the/ }).click({timeout: 3000});
    await expect(page.locator("#" + id)).toBeVisible();
    await page.locator("#" + id + " a").click();
    await expect(page).toHaveURL(new RegExp("#" + question + "$"));
    await expect(page.locator("#label")).toContainText(question);
  }
});
