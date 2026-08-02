import { expect, test } from "@playwright/test";

test("completes the guarded flow and renders all eight scored offers", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByRole("heading", { name: /see the trade-offs/i })).toBeVisible();
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await expect(page).toHaveURL(/\/policy$/);
  await expect(page.getByTestId("persona-card")).toHaveCount(5);
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await expect(page).toHaveURL(/\/extraction$/);

  const premium = page.getByLabel("Annual premium");
  await premium.fill("1500");
  await expect(page.getByTestId("edited-marker").first()).toBeVisible();
  await page.getByRole("button", { name: /clarify context/i }).click();

  await expect(page.getByRole("radiogroup")).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await page.getByRole("radiogroup").nth(index).getByRole("radio").first().check({ force: true });
  }
  await page.getByRole("button", { name: "Set priorities" }).click();
  await expect(page).toHaveURL(/\/priorities$/);

  const priorityGroups = page.locator("fieldset").filter({ has: page.locator("input[name^='rank-']") });
  await priorityGroups.nth(0).getByText("1st", { exact: true }).click();
  await priorityGroups.nth(1).getByText("2nd", { exact: true }).click();
  await priorityGroups.nth(2).getByText("3rd", { exact: true }).click();
  const collisionMustHave = page.getByRole("checkbox", { name: "Collision", exact: true });
  await collisionMustHave.check();
  await page.getByRole("button", { name: "Review acknowledgement" }).click();

  const showOffers = page.getByRole("button", { name: "Show all eight offers" });
  await expect(showOffers).toBeDisabled();
  await page.getByTestId("disclosure-compare-acknowledgement").getByRole("checkbox").check();
  await expect(showOffers).toBeEnabled();
  await showOffers.click();
  await expect(page.getByTestId("offer-card")).toHaveCount(8);
  await expect(page.getByTestId("disclosure-offer-card-badge")).toHaveCount(8);
  await expect(page.getByTestId("disclosure-score-explainer")).toHaveCount(1);

  await page.getByRole("link", { name: "Change priorities" }).click();
  await expect(page).toHaveURL(/\/priorities$/);
  await page.reload();
  await expect(page).toHaveURL(/\/priorities$/);
  await expect(priorityGroups.nth(0).getByRole("radio").nth(0)).toBeChecked();
  await expect(priorityGroups.nth(1).getByRole("radio").nth(1)).toBeChecked();
  await expect(priorityGroups.nth(2).getByRole("radio").nth(2)).toBeChecked();
  await expect(collisionMustHave).toBeChecked();
  await page.getByRole("button", { name: "Review acknowledgement" }).click();
  await page.getByTestId("disclosure-compare-acknowledgement").getByRole("checkbox").check();
  await showOffers.click();
  await expect(page.getByTestId("offer-card")).toHaveCount(8);

  const orders = await page.getByTestId("offer-card").locator("text=/Order [1-8]/").allTextContents();
  expect(new Set(orders).size).toBe(8);
  const firstShortlist = page.getByRole("button", { name: "Shortlist", exact: true }).first();
  await firstShortlist.click();
  await expect(page.getByRole("button", { name: "Remove from shortlist", exact: true }).first()).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("link", { name: "Inspect details" }).first().click();
  await expect(page).toHaveURL(/\/offer\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1, name: /sample$/i })).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("link", { name: /back to all offers/i }).click();
  await page.getByRole("button", { name: /read the switching guide/i }).click();
  await expect(page.getByTestId("never-cancel-warning")).toContainText("Never cancel before confirmation");
  await page.getByRole("link", { name: /renewal timing/i }).click();
  await expect(page.getByRole("heading", { name: /work backward/i })).toBeVisible();
});
