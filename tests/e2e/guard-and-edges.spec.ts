import { expect, test } from "@playwright/test";

test("redirects a deep link to the next required step", async ({ page }) => {
  await page.goto("/compare");
  await expect(page).toHaveURL(/\/policy$/);
  await expect(page.getByTestId("flow-notice")).toContainText("earlier choices");
});

test("recovers from corrupt client-side state", async ({ page }) => {
  await page.goto("/start");
  await page.evaluate(() => sessionStorage.setItem("agent-bill:sample-session:v1", "{not-json"));
  await page.reload();
  await expect(page.getByTestId("flow-notice")).toContainText("unreadable session data");
});

test("renders explicit edge-state explanations", async ({ page }) => {
  await page.goto("/start?state=storage-unavailable");
  await expect(page.getByRole("heading", { name: /see the trade-offs/i })).toBeVisible();
});
