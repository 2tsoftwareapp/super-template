import { expect, type APIRequestContext, type Page } from "@playwright/test";

import { ADMIN, ADMIN_EMAIL, ADMIN_PASSWORD, API, WEB, uniqueEmail } from "./env";

export const UAT_PASSWORD = "Uat-Password-123!";

async function submitAdminLogin(page: Page): Promise<void> {
  await page.locator("#email").fill(ADMIN_EMAIL);
  await page.locator("#password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
}

export async function adminLogin(page: Page): Promise<void> {
  await page.goto(`${ADMIN}/login`);
  await submitAdminLogin(page);
  try {
    await expect(page).toHaveURL(`${ADMIN}/`, { timeout: 8_000 });
  } catch {
    // The API rate-limits repeated logins per IP+email; wait out the window once.
    await page.waitForTimeout(65_000);
    await submitAdminLogin(page);
    await expect(page).toHaveURL(`${ADMIN}/`, { timeout: 15_000 });
  }
}

export async function registerUser(
  request: APIRequestContext,
): Promise<{ email: string; password: string }> {
  const email = uniqueEmail();
  const response = await request.post(`${API}/auth/register`, {
    data: { email, password: UAT_PASSWORD, displayName: "UAT User" },
  });
  expect(response.status()).toBe(201);
  return { email, password: UAT_PASSWORD };
}

export async function webLogin(page: Page, email: string, password: string): Promise<void> {
  await page.goto(`${WEB}/login`);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/account/);
}
