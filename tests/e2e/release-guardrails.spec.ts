import { expect, test } from "@playwright/test";

const staticRoutes = ["/", "/how-it-works", "/glossary", "/about-this-demo", "/blueprint", "/start", "/manage", "/__visual__/disclosure"] as const;

test("public routes render and security headers deny indexing and outbound connections", async ({ page, request }) => {
  for (const route of staticRoutes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("#main-content"), route).toBeVisible();
  }

  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("connect-src 'self'");
  expect(headers["content-security-policy"]).toContain("form-action 'none'");
  expect(headers["x-robots-tag"]).toContain("noindex");
  expect(headers["cache-control"]).toContain("no-store");

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/User-agent: \*\s+Disallow: \//);
});

test("switching and renewal education remain directly accessible without session state", async ({ page }) => {
  await page.goto("/switching");
  await expect(page).toHaveURL(/\/switching$/);
  await expect(page.getByRole("heading", { name: /sequence for switching/i })).toBeVisible();

  await page.goto("/renewal");
  await expect(page).toHaveURL(/\/renewal$/);
  await expect(page.getByRole("heading", { name: /work backward from the confirmed date/i })).toBeVisible();
});

test("invalid portable UI storage is rejected and safely restored", async ({ page }) => {
  await page.goto("/start");
  await expect(page.getByRole("heading", { name: /see the trade-offs/i })).toBeVisible();
  await page.evaluate(() => {
    sessionStorage.setItem("agent-bill:flow-ui:v1", JSON.stringify({
      extraction: { annualPremiumCents: "not-a-number" },
      clarifications: { financed: "maybe" },
    }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("flow-notice")).toContainText("invalid", { timeout: 10_000 });
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await expect(page).toHaveURL(/\/policy$/);
});

test("representative browsing issues no cross-origin request or websocket", async ({ page }, testInfo) => {
  const configuredBase = String(testInfo.project.use.baseURL ?? "http://127.0.0.1:3000");
  const expectedHost = new URL(configuredBase).host;
  const external = new Set<string>();
  const inspect = (value: string) => {
    const parsed = new URL(value);
    if (["http:", "https:", "ws:", "wss:"].includes(parsed.protocol) && parsed.host !== expectedHost) external.add(value);
  };
  page.on("request", (request) => inspect(request.url()));
  page.on("websocket", (socket) => inspect(socket.url()));

  for (const route of ["/", "/start", "/how-it-works", "/__visual__/disclosure", "/switching", "/renewal"] as const) {
    await page.goto(route);
  }

  expect([...external], `Unexpected outbound traffic: ${[...external].join(", ")}`).toEqual([]);
});

test("coverage terms survive an off-on correction cycle", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await page.getByRole("button", { name: "Use this scenario" }).first().click();

  const limit = page.getByLabel("Bodily injury liability limit");
  const original = await limit.inputValue();
  expect(original).not.toBe("");
  const present = page.getByRole("checkbox", { name: /Bodily injury liability/i });
  await present.uncheck();
  await expect(limit).toBeDisabled();
  await present.check();
  await expect(limit).toBeEnabled();
  await expect(limit).toHaveValue(original);
});

test("acknowledgement keeps completed progress and marks compare current", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: /start the walkthrough/i }).click();
  await page.getByRole("button", { name: "Use this scenario" }).first().click();
  await page.getByRole("button", { name: /clarify context/i }).click();
  await expect(page.getByRole("radiogroup")).toHaveCount(5);
  for (const group of await page.getByRole("radiogroup").all()) {
    await group.getByRole("radio").first().check({ force: true });
  }
  await page.getByRole("button", { name: "Set priorities" }).click();
  const groups = page.locator("fieldset").filter({ has: page.locator("input[name^='rank-']") });
  await groups.nth(0).getByText("1st", { exact: true }).click();
  await groups.nth(1).getByText("2nd", { exact: true }).click();
  await groups.nth(2).getByText("3rd", { exact: true }).click();
  await page.getByRole("button", { name: "Review acknowledgement" }).click();

  const progress = page.getByRole("list", { name: "Comparison progress" });
  await expect(progress.getByRole("listitem").filter({ hasText: "Priorities" })).toContainText("✓");
  await expect(progress.getByRole("listitem").filter({ hasText: "Compare" })).toHaveAttribute("aria-current", "step");
});