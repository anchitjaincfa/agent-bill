import { expect, test } from "@playwright/test";

const validState = {
  schemaVersion: 1,
  sessionId: "123e4567-e89b-42d3-a456-426614174000",
  currentStep: "compare",
  comparisonAcknowledged: true,
  selectedCurrentSampleId: "urban-renter-low-limits",
  priorities: {
    mustHaveCoverages: [],
    weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
  },
  selectedPolicyIds: [],
  updatedAt: "2026-08-01T12:00:00.000Z",
};

test("redirects a deep link to the next required step", async ({ page }) => {
  await page.goto("/compare");
  await expect(page).toHaveURL(/\/policy$/);
  await expect(page.getByTestId("flow-notice")).toContainText("earlier choices");
});

test("recovers from corrupt client-side state", async ({ page }) => {
  await page.goto("/start");
  await page.evaluate(() => sessionStorage.setItem("agent-bill:sample-session:v1", "{not-json"));
  await page.reload();
  await expect(page.getByTestId("flow-notice")).toContainText("unreadable session data");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await expect(page).toHaveURL(/\/policy$/);
});

test("renders all-zero, zero-must-have, and tie explanations", async ({ page }) => {
  await page.goto("/start");
  await page.evaluate((state) => sessionStorage.setItem("agent-bill:sample-session:v1", JSON.stringify(state)), validState);
  await page.goto("/compare?state=all-zero");
  await expect(page.getByTestId("edge-all-zero")).toBeVisible();
  await page.goto("/compare?state=zero-must-have");
  await expect(page.getByTestId("edge-zero-must-have")).toBeVisible();
  await page.goto("/compare?state=ties");
  await expect(page.getByTestId("edge-ties")).toBeVisible();
});

test("continues across navigation when sessionStorage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function setItem() { throw new DOMException("blocked", "SecurityError"); };
  });
  await page.goto("/start");
  await expect(page.getByTestId("flow-notice")).toContainText("storage is unavailable");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await expect(page).toHaveURL(/\/extraction$/);
  await expect(page.getByRole("heading", { name: /correct the pre-parsed inputs/i })).toBeVisible();
});
