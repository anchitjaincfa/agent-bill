import { expect, test } from "@playwright/test";

test("completes the guarded flow and renders all eight scored offers", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByRole("heading", { name: /see the trade-offs/i })).toBeVisible();
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await expect(page).toHaveURL(/\/policy$/);
  await expect(page.getByTestId("persona-grid").locator("article, div.rounded-2xl")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await expect(page).toHaveURL(/\/extraction$/);

  const premium = page.getByLabel("Annual premium");
  await premium.fill("1500");
  await expect(page.getByTestId("edited-marker").first()).toBeVisible();
  await page.getByRole("button", { name: /clarify context/i }).click();

  for (const group of await page.getByRole("radiogroup").all()) {
    await group.getByRole("radio").first().check();
  }
  await page.getByRole("button", { name: "Set priorities" }).click();

  const priorityGroups = page.locator("fieldset").filter({ has: page.locator("input[name^='rank-']") });
  await priorityGroups.nth(0).getByText("1st", { exact: true }).click();
  await priorityGroups.nth(1).getByText("2nd", { exact: true }).click();
  await priorityGroups.nth(2).getByText("3rd", { exact: true }).click();
  await page.getByRole("button", { name: "Review acknowledgement" }).click();

  await page.getByTestId("disclosure-compare-acknowledgement").getByRole("checkbox").check();
  await page.getByRole("button", { name: "Show all eight offers" }).click();
  await expect(page.getByTestId("offer-card")).toHaveCount(8);
  await expect(page.getByTestId("edge-zero-must-have")).toBeVisible();
  await expect(page.getByTestId("disclosure-offer-card-badge")).toHaveCount(8);
  await expect(page.getByTestId("disclosure-score-explainer")).toHaveCount(1);

  await page.getByRole("link", { name: "Inspect details" }).first().click();
  await expect(page.getByRole("heading", { name: /sample$/ })).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  await page.goto("/switching");
  await expect(page.getByTestId("never-cancel-warning")).toContainText("Never cancel before confirmation");
  await page.getByRole("link", { name: /renewal timing/i }).click();
  await expect(page.getByRole("heading", { name: /work backward/i })).toBeVisible();
});
