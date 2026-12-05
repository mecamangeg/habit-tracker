import { test, expect } from "@playwright/test";

function key(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

test("last 7 days, fixing yesterday, rename and delete", async ({ page }) => {
  const now = new Date();
  const todayKey = key(now);
  const yesterdayKey = key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));

  await page.goto("/");
  await page.getByLabel("New habit").fill("Drink water");
  await page.getByRole("button", { name: "Add habit" }).click();
  const item = (name) =>
    page.getByRole("listitem").filter({ has: page.locator(".habit-name", { hasText: name }) });
  const row = item("Drink water");
  await expect(row.locator("button[data-day]")).toHaveCount(7);
  await expect(row.locator("button[data-day]").last()).toHaveAttribute("data-day", todayKey);

  const yesterday = row.locator(`button[data-day="${yesterdayKey}"]`);
  await yesterday.click();
  await expect(yesterday).toHaveAttribute("aria-pressed", "true");
  await expect(row.getByText("Streak: 1 day")).toBeVisible();
  await page.getByLabel("Done today: Drink water").check();
  await expect(row.getByText("Streak: 2 days")).toBeVisible();

  await page.reload();
  await expect(page.locator(`button[data-day="${yesterdayKey}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`button[data-day="${todayKey}"]`)).toHaveAttribute("aria-pressed", "true");

  page.once("dialog", (d) => d.accept("Water"));
  await row.getByRole("button", { name: "Rename" }).click();
  const water = item("Water");
  await expect(water.locator(".habit-name")).toHaveText("Water");
  await expect(water.locator(`button[data-day="${yesterdayKey}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(water.locator(`button[data-day="${todayKey}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(water.getByText("Streak: 2 days")).toBeVisible();

  await page.getByLabel("New habit").fill("Read");
  await page.getByRole("button", { name: "Add habit" }).click();
  const read = item("Read");
  page.once("dialog", (d) => d.accept("water"));
  await read.getByRole("button", { name: "Rename" }).click();
  await expect(page.locator("#message")).toHaveText("Another habit already has that name.");
  await expect(read.locator(".habit-name")).toHaveText("Read");

  page.once("dialog", (d) => d.dismiss());
  await water.getByRole("button", { name: "Delete" }).click();
  await expect(item("Water")).toHaveCount(1);
  page.once("dialog", (d) => {
    expect(d.message()).toContain("Are you sure");
    return d.accept();
  });
  await item("Water").getByRole("button", { name: "Delete" }).click();
  await expect(item("Water")).toHaveCount(0);
  await expect(item("Read")).toHaveCount(1);
});
