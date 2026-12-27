import { test, expect } from "@playwright/test";

test("the essay and its catalogue credit the same Commons works", async ({ page }) => {
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pages/20260714120000_post_simulacrum_self_service_without_contact_en.html");
  await page.locator(".materials-summary").click();
  const credits = await page.evaluate(() => {
    const rows = new Map();
    for (const img of document.querySelectorAll('img[src*="commons.wikimedia.org/"]')) {
      const url = img.closest("a").href;
      const item = img.closest("figure, li");
      const label = item.querySelector(".plate-caption, .materials-meta");
      const credit = label.innerText.split(" · ").slice(item.matches("figure") ? 1 : 0).join(" · ");
      const licence = label.querySelector('a[href*="creativecommons.org/"]')?.href;
      const fits = label.getBoundingClientRect().right <= innerWidth && label.offsetHeight > 0;
      if (!rows.has(url)) rows.set(url, []);
      rows.get(url).push({ credit, licence, fits });
    }
    return [...rows.values()];
  });
  expect(credits).toHaveLength(12);
  for (const pair of credits) {
    expect(pair).toHaveLength(2);
    expect(pair[0]).toEqual(pair[1]);
    expect(pair[0].fits).toBe(true);
    expect(pair[0].credit).toMatch(/public domain|CC BY|CC0/i);
    if (pair[0].credit.includes("CC BY")) expect(pair[0].licence).toContain("/licenses/by");
  }
});
