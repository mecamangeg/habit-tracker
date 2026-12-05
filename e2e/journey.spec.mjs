import { test, expect } from "@playwright/test";

test("add, tick, close and reopen keeps the habit", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/");
  await page.getByLabel("New habit").fill("Drink water");
  await page.getByRole("button", { name: "Add habit" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Drink water" })).toBeVisible();
  const box = page.getByLabel("Done today: Drink water");
  await box.check();
  await expect(box).toBeChecked();
  await expect(page.getByText("Streak: 1 day")).toBeVisible();

  const state = await context.storageState();
  await context.close();

  const context2 = await browser.newContext({ storageState: state });
  const page2 = await context2.newPage();
  await page2.goto("/");
  await expect(page2.getByText("Drink water")).toBeVisible();
  await expect(page2.getByLabel("Done today: Drink water")).toBeChecked();
  await expect(page2.getByText("Streak: 1 day")).toBeVisible();
  await context2.close();
});
