import { expect, test } from "@playwright/test";
import {
  assertDisclosureContract,
  assertPrintChannel,
  stabilizeVisuals,
} from "./harness";

test.describe("fictional disclosure visual contract", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await stabilizeVisuals(page);
  });

  test("keeps all in-flow disclosure layers visible on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1200 });
    await assertDisclosureContract(page);
    await expect(page).toHaveScreenshot("disclosure-desktop.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("keeps standalone fictional markers visible on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertDisclosureContract(page);
    await expect(page).toHaveScreenshot("disclosure-mobile.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("adds the independent print watermark channel", async ({ page }) => {
    await assertDisclosureContract(page);
    await assertPrintChannel(page);
    await expect(page).toHaveScreenshot("disclosure-print.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});
