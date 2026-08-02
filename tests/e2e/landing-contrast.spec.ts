import { expect, test } from "@playwright/test";

test("landing CTAs keep explicit foreground colors", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Start the fictional demo", "Open the demo"]) {
    const link = page.getByRole("link", { name });
    await expect(link).toBeVisible();
    const colors = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
    // Regression guard for the unlayered `a { color: inherit }` bug: each CTA
    // paints its own opaque background, so identical computed colors hide text.
    expect(colors.foreground, `${name} foreground must not equal its painted background`).not.toBe(colors.background);
  }
});
