import { expect, test } from "@playwright/test";

test("rejects a wrapped export with invalid UI state", async ({ page }) => {
  const payload = {
    format: "agent-bill-flow-session",
    version: 1,
    core: {
      format: "agent-bill-sample-session",
      version: 1,
      exportedAt: "2026-08-01T12:00:00.000Z",
      state: {
        schemaVersion: 1,
        sessionId: "123e4567-e89b-42d3-a456-426614174000",
        currentStep: "policy",
        comparisonAcknowledged: false,
        selectedCurrentSampleId: null,
        priorities: null,
        selectedPolicyIds: [],
        updatedAt: "2026-08-01T12:00:00.000Z",
      },
    },
    ui: {
      extraction: { annualPremiumCents: "not-a-number" },
      clarifications: { financed: "maybe" },
    },
  };
  await page.goto("/manage");
  await page.getByLabel("Export JSON").fill(JSON.stringify(payload));
  await page.getByRole("button", { name: "Validate and import" }).click();
  await expect(page.getByTestId("manage-message")).toContainText("not a valid Agent Bill");
});

test("fictional offer containers expose stable disclosure markers", async ({ page }) => {
  const state = {
    schemaVersion: 1,
    sessionId: "123e4567-e89b-42d3-a456-426614174000",
    currentStep: "compare",
    comparisonAcknowledged: true,
    selectedCurrentSampleId: "urban-renter-low-limits",
    priorities: { mustHaveCoverages: [], weights: { annualPremium: 3, deductible: 1, mustHaveMatch: 0 } },
    selectedPolicyIds: [],
    updatedAt: "2026-08-01T12:00:00.000Z",
  };
  await page.goto("/start");
  await page.evaluate((value) => sessionStorage.setItem("agent-bill:sample-session:v1", JSON.stringify(value)), state);
  await page.goto("/compare");
  await expect(page.locator("[data-fictional-offer]")).toHaveCount(8);
  await expect(page.locator("[data-fictional-offer] [data-testid='disclosure-offer-card-badge']")).toHaveCount(8);
});
