import { expect, test } from "@playwright/test";

test("landing CTAs preserve explicit utility contrast", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Start the fictional demo", "Open the demo"]) {
    const link = page.getByRole("link", { name });
    await expect(link).toBeVisible();
    const colors = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
    expect(colors.foreground, `${name} foreground must differ from its background`).not.toBe(colors.background);
  }
});
