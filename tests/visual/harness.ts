import { expect, type Page } from "@playwright/test";

export const visualDisclosureHarnessPath = "/__visual__/disclosure";

export const disclosureTestIds = [
  "disclosure-ribbon",
  "disclosure-offer-card-badge",
  "disclosure-compare-acknowledgement",
  "disclosure-score-explainer",
] as const;

export async function stabilizeVisuals(page: Page): Promise<void> {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0s !important;
        animation-delay: 0s !important;
        caret-color: transparent !important;
        scroll-behavior: auto !important;
        transition-duration: 0s !important;
      }
    `,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

export async function assertDisclosureContract(page: Page): Promise<void> {
  const actualIds = await page.locator('[data-testid^="disclosure-"]').evaluateAll((nodes) =>
    [...new Set(nodes.map((node) => node.getAttribute("data-testid")).filter(Boolean))].sort(),
  );
  expect(actualIds).toEqual([...disclosureTestIds].sort());

  for (const id of disclosureTestIds) {
    await expect(page.getByTestId(id).first()).toBeVisible();
  }

  const fictionalOffers = page.locator("[data-fictional-offer]");
  expect(await fictionalOffers.count()).toBeGreaterThan(0);
  for (let index = 0; index < await fictionalOffers.count(); index += 1) {
    await expect(fictionalOffers.nth(index)).toContainText(/DEMO - NOT A QUOTE/i);
    await expect(fictionalOffers.nth(index)).toContainText(/fictional/i);
  }

  await expect(page.locator('[data-disclosure-channel="print-watermark"]')).toHaveCount(0);
}

export async function assertOfferBadgePrintRendering(page: Page): Promise<void> {
  await page.emulateMedia({ media: "print" });
  const badge = page.getByTestId("disclosure-offer-card-badge").first();
  await expect(badge).toBeVisible();
  await expect(badge).toContainText("DEMO - NOT A QUOTE");
  await expect(badge).toContainText(/fictional carrier/i);
}
