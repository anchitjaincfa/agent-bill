import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const publicSurfaces = [
  "/",
  "/how-it-works",
  "/glossary",
  "/about-this-demo",
  "/blueprint",
  "/start",
  "/manage",
  "/__visual__/disclosure",
] as const;

async function expectNoViolations(page: Page): Promise<void> {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
}

for (const route of publicSurfaces) {
  test(`${route} has no automated WCAG A or AA violations`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expectNoViolations(page);
  });
}

test("computed foreground and background colors meet axe contrast ratios", async ({ page }) => {
  for (const route of ["/", "/__visual__/disclosure"] as const) {
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(result.violations, `${route} computed color contrast failures: ${JSON.stringify(result.violations, null, 2)}`).toEqual([]);
  }
});

test("hidden radio-card controls expose a visible focus cue", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await page.getByRole("button", { name: /clarify context/i }).click();

  const firstClarification = page.locator('input[type="radio"][name="financed"]').first();
  await firstClarification.focus();
  const clarificationFocus = await firstClarification.evaluate((input) => {
    const label = input.closest("label");
    if (!label) return { style: "none", width: 0 };
    const computed = getComputedStyle(label);
    return { style: computed.outlineStyle, width: Number.parseFloat(computed.outlineWidth) };
  });
  expect(clarificationFocus.style).not.toBe("none");
  expect(clarificationFocus.width).toBeGreaterThanOrEqual(2);

  for (let index = 0; index < 5; index += 1) {
    await page.getByRole("radiogroup").nth(index).getByRole("radio").first().check({ force: true });
  }
  await page.getByRole("button", { name: "Set priorities" }).click();
  await expect(page).toHaveURL(/\/priorities$/);

  const firstRank = page.locator('input[name="rank-annualPremium"]').first();
  await firstRank.focus();
  const priorityFocus = await firstRank.evaluate((input) => {
    const label = input.closest("label");
    if (!label) return { style: "none", width: 0 };
    const computed = getComputedStyle(label);
    return { style: computed.outlineStyle, width: Number.parseFloat(computed.outlineWidth) };
  });
  expect(priorityFocus.style).not.toBe("none");
  expect(priorityFocus.width).toBeGreaterThanOrEqual(2);
});