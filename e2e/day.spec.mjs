import { test, expect } from "@playwright/test";

const STALE = "That day can no longer be changed.";

test("refused names show their reason, and the page moves to the new day by itself", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 5, 10, 23, 59, 0) });
  await page.goto("/");

  const item = (name) =>
    page.getByRole("listitem").filter({ has: page.locator(".habit-name", { hasText: name }) });
  const add = async (name) => {
    await page.getByLabel("New habit").fill(name);
    await page.getByRole("button", { name: "Add habit" }).click();
  };

  // (a) a name already used, ignoring capitals
  await add("Read");
  await expect(item("Read")).toHaveCount(1);
  await add("read");
  await expect(page.locator("#message")).toHaveText("Another habit already has that name.");
  await expect(page.getByLabel("New habit")).toHaveValue("read");
  await expect(page.locator(".habit-name", { hasText: /^Read$/ })).toHaveCount(1);
  await expect(page.locator("#list > li")).toHaveCount(1);

  // (b) a blank name in the Rename dialog
  page.once("dialog", (d) => d.accept("   "));
  await item("Read").getByRole("button", { name: "Rename" }).click();
  await expect(page.locator("#message")).toHaveText("Please type a name first.");

  // (c) tick today, then let midnight pass
  await page.getByLabel("Done today: Read").check();
  const days = page.locator("#list > li").first().locator("button[data-day]");
  await expect(days.last()).toHaveAttribute("data-day", "2026-06-10");
  await expect(page.getByLabel("Done today: Read")).toBeChecked();
  await page.clock.runFor(2 * 60 * 1000);
  await expect(days.last()).toHaveAttribute("data-day", "2026-06-11");
  await expect(page.getByLabel("Done today: Read")).not.toBeChecked();
  await expect(page.locator('button[data-day="2026-06-10"]')).toHaveAttribute("aria-pressed", "true");

  // (d) the oldest day drawn falls out of range without the page noticing
  const oldest = page.locator('button[data-day="2026-06-05"]');
  await expect(oldest).toHaveCount(1);
  await page.clock.setSystemTime(new Date(2026, 5, 12, 12, 0, 0));
  await oldest.click();
  await expect(page.locator("#message")).toHaveText(STALE);
  await expect(days.last()).toHaveAttribute("data-day", "2026-06-12");
  await expect(page.locator('button[data-day="2026-06-05"]')).toHaveCount(0);
});
