import { expect, test } from "@playwright/test";

import { uniqueEmail, WEB } from "./env";
import { registerUser } from "./helpers";

const PASSWORD = "Uat-Password-123!";

test.describe("web auth", () => {
  test("unauthenticated visit to /account redirects to /login with a return path", async ({
    page,
  }) => {
    await page.goto(`${WEB}/account`);
    await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
  });

  test("register validates input, then creates an account", async ({ page }) => {
    const email = uniqueEmail();
    await page.goto(`${WEB}/register`);

    await page.locator("#name").fill("UAT User");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill("short");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page.locator("text=/8|characters/i").first()).toBeVisible();

    await page.locator("#password").fill(PASSWORD);
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByRole("heading", { name: /your account/i })).toBeVisible();
  });

  test("login rejects a wrong password, accepts the right one", async ({ page }) => {
    const email = uniqueEmail();
    await page.goto(`${WEB}/register`);
    await page.locator("#name").fill("UAT User");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(PASSWORD);
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/account/);

    await page.getByRole("button", { name: /sign out/i }).click();
    await expect(page).toHaveURL(`${WEB}/`);
    await page.goto(`${WEB}/account`);
    await expect(page).toHaveURL(/\/login/);

    await page.locator("#email").fill(email);
    await page.locator("#password").fill("Wrong-Pass-123!");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.locator("text=/invalid|error|failed/i").first()).toBeVisible();

    await page.locator("#password").fill(PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/account/);
  });

  test("login ignores an external backslash return path", async ({ page, request }) => {
    const credentials = await registerUser(request);
    const maliciousNext = encodeURIComponent("/\\evil.com");
    await page.goto(`${WEB}/login?next=${maliciousNext}`);
    await page.locator("#email").fill(credentials.email);
    await page.locator("#password").fill(credentials.password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/account/);
  });

  test("login uses the first repeated return path without crashing", async ({ page, request }) => {
    const credentials = await registerUser(request);
    await page.goto(`${WEB}/login?next=/account&next=/files`);
    await page.locator("#email").fill(credentials.email);
    await page.locator("#password").fill(credentials.password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/account/);
  });

  test("forgot-password submits and confirms", async ({ page }) => {
    await page.goto(`${WEB}/forgot-password`);
    await page.locator("#email").fill(uniqueEmail());
    await page.getByRole("button", { name: /reset|send|submit/i }).click();
    await expect(page.locator("text=/sent|check|email/i").first()).toBeVisible({ timeout: 15_000 });
  });
});
