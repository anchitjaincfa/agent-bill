import { expect, test } from "@playwright/test";

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}
function luminance([red, green, blue]: readonly number[]): number {
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}
function contrast(left: readonly number[], right: readonly number[]): number {
  const [bright, dark] = [luminance(left), luminance(right)].sort((a, b) => b - a);
  return (bright + 0.05) / (dark + 0.05);
}
function rgb(value: string): number[] {
  const values = value.match(/[\\d.]+/g)?.slice(0, 3).map(Number);
  if (!values || values.length !== 3) throw new Error(`Expected an RGB color, received ${value}`);
  return values;
}

test("landing CTAs preserve explicit utility contrast", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Start the fictional demo", "Open the demo"]) {
    const link = page.getByRole("link", { name });
    await expect(link).toBeVisible();
    const colors = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
    expect(contrast(rgb(colors.foreground), rgb(colors.background)), `${name} contrast ratio`).toBeGreaterThanOrEqual(4.5);
  }
});
