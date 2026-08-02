import { expect, test } from "@playwright/test";

test("shows exactly the four designed disclosure channels", async ({ page }) => {
  await page.goto("/__visual__/disclosure");
  await expect(page.getByTestId("visual-disclosure-harness")).toBeVisible();
  await expect(page.getByTestId("disclosure-ribbon")).toHaveCount(1);
  await expect(page.getByTestId("disclosure-offer-card-badge")).toHaveCount(1);
  await expect(page.getByTestId("disclosure-compare-acknowledgement")).toHaveCount(1);
  await expect(page.getByTestId("disclosure-score-explainer")).toHaveCount(1);
});
