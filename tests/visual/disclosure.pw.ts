import { expect, test } from "@playwright/test";
import {
  assertDisclosureContract,
  assertOfferBadgePrintRendering,
  stabilizeVisuals,
  visualDisclosureHarnessPath,
} from "./harness";

test.describe("fictional disclosure rendering contract", () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto(visualDisclosureHarnessPath);
    expect(response?.status()).toBe(200);
    await stabilizeVisuals(page);
  });

  test("keeps exactly four disclosure channels visible on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1200 });
    await assertDisclosureContract(page);
  });

  test("keeps disclosure visible without horizontal overflow at 390 px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertDisclosureContract(page);
    const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  });

  test("prints the existing offer badge without a fifth watermark channel", async ({ page }) => {
    await assertDisclosureContract(page);
    await assertOfferBadgePrintRendering(page);
  });
});
