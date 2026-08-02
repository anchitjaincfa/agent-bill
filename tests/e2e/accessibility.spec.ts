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

test("stateful critical surfaces have visible focus cues and no automated WCAG A or AA violations", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await page.getByRole("button", { name: /clarify context/i }).click();

  const firstClarification = page.locator( + %q~input[type=radio][name=financed]~ + ).first();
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
  await expectNoViolations(page);

  const firstRank = page.locator( + %q~input[name=rank-annualPremium]~ + ).first();
  await firstRank.focus();
  const priorityFocus = await firstRank.evaluate((input) => {
    const label = input.closest("label");
    if (!label) return { style: "none", width: 0 };
    const computed = getComputedStyle(label);
    return { style: computed.outlineStyle, width: Number.parseFloat(computed.outlineWidth) };
  });
  expect(priorityFocus.style).not.toBe("none");
  expect(priorityFocus.width).toBeGreaterThanOrEqual(2);

  const priorityGroups = page.locator("fieldset").filter({ has: page.locator( + %q~input[name^=rank-]~ + ) });
  await priorityGroups.nth(0).getByText("1st", { exact: true }).click();
  await priorityGroups.nth(1).getByText("2nd", { exact: true }).click();
  await priorityGroups.nth(2).getByText("3rd", { exact: true }).click();
  await page.getByRole("button", { name: "Review acknowledgement" }).click();
  await expect(page).toHaveURL(/\/acknowledge$/);
  await expectNoViolations(page);

  await page.getByTestId("disclosure-compare-acknowledgement").getByRole("checkbox").check();
  await page.getByRole("button", { name: "Show all eight offers" }).click();
  await expect(page).toHaveURL(/\/compare$/);
  await expect(page.getByTestId("offer-card")).toHaveCount(8);
  await expectNoViolations(page);

  await page.getByRole("link", { name: "Inspect details" }).first().click();
  await expect(page).toHaveURL(/\/offer\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1, name: /sample$/i })).toBeVisible();
  await expectNoViolations(page);
});
