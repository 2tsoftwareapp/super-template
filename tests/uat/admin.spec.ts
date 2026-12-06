import { expect, test } from "@playwright/test";

import { ADMIN, ADMIN_EMAIL, API, uniqueEmail } from "./env";
import { adminLogin } from "./helpers";

test.describe("admin console", () => {
  test("admin signs in and sees the dashboard", async ({ page }) => {
    await adminLogin(page);
    for (const name of [/users/i, /jobs/i, /files/i, /notifications/i]) {
      await expect(page.getByRole("link", { name }).first()).toBeVisible();
    }
    for (const stat of [/^users$/i, /pending jobs/i, /failed jobs/i, /unread/i]) {
      await expect(page.getByText(stat).first()).toBeVisible();
    }

    await page.goto(`${ADMIN}/definitely-not-a-page`);
    await expect(page.getByText("Page not found").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /users/i }).first()).toBeVisible();
    await expect(page.locator("main")).toHaveCount(1);
  });

  test("a regular account is refused", async ({ page, request }) => {
    const email = uniqueEmail();
    const created = await request.post(`${API}/auth/register`, {
      data: { email, password: "Uat-Password-123!", displayName: "UAT" },
    });
    expect(created.status()).toBe(201);

    await page.goto(`${ADMIN}/login`);
    await page.locator("#email").fill(email);
    await page.locator("#password").fill("Uat-Password-123!");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.locator("text=/admin|forbidden|denied/i").first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("users page lists the seeded admin", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await expect(page.getByRole("heading", { name: /users/i })).toBeVisible();
    await expect(page.locator(`text=${ADMIN_EMAIL}`)).toBeVisible();
    await expect(page.getByRole("cell", { name: /active/i }).first()).toBeVisible();
  });

  test("users table fits a mobile viewport without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await page.locator('input[type="search"]').fill(ADMIN_EMAIL);
    await expect(page.locator(`text=${ADMIN_EMAIL}`)).toBeVisible();

    const overflow = await page
      .locator('[data-slot="table-container"]')
      .evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("new user opens a create dialog", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await page.getByRole("button", { name: /new user/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  });

  test("jobs page renders tabs and the queue", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/jobs`);
    await expect(page.getByRole("heading", { name: /jobs/i })).toBeVisible();
    for (const tab of [/all/i, /pending/i, /processing/i, /done/i, /failed/i]) {
      await expect(page.getByRole("tab", { name: tab })).toBeVisible();
    }
  });
});
