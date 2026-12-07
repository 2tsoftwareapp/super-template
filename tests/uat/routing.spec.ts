import { expect, test } from "@playwright/test";

import { ADMIN, WEB } from "./env";

test.describe("route chrome", () => {
  test("web sign-in uses the metadata template and one semantic main", async ({ page }) => {
    await page.goto(`${WEB}/login`);
    await expect(page).toHaveTitle("Sign in · Super Template");
    await expect(page.locator("main")).toHaveCount(1);
  });

  test("web unknown route renders the root not-found state", async ({ page }) => {
    const response = await page.goto(`${WEB}/definitely-not-a-page`);
    expect(response?.status()).toBe(404);
    await expect(page.getByText("Page not found").first()).toBeVisible();
    await expect(page.locator("main")).toHaveCount(1);
  });

  test("admin sign-in uses the metadata template and one semantic main", async ({ page }) => {
    await page.goto(`${ADMIN}/login`);
    await expect(page).toHaveTitle("Sign in · Super Template Admin");
    await expect(page.locator("main")).toHaveCount(1);
  });
});
