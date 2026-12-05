import { expect, test, type Page } from "@playwright/test";

import { ADMIN, WEB } from "./env";
import { adminLogin, registerUser, webLogin } from "./helpers";

async function composeNotification(page: Page, email: string, title: string): Promise<void> {
  await page.getByRole("button", { name: /compose/i }).click();
  await page.locator("#recipient-search").fill(email);
  const select = page.locator("#userId");
  await expect(select).toContainText(email, { timeout: 10_000 });
  await select.selectOption({ label: email });
  await page.locator("#title").fill(title);
  await page.locator("#body").fill("UAT notification body");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

async function markNotificationRead(page: Page, title: string): Promise<void> {
  const card = page.locator('[data-slot="card"]').filter({ hasText: title });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: /mark read/i }).click();
  await expect(card.getByText("Read")).toBeVisible();
}

test.describe("notifications", () => {
  test("admin sends to a searched recipient and the user marks it read", async ({
    page,
    request,
  }) => {
    const user = await registerUser(request);
    const title = `UAT notice ${Date.now()}`;

    await adminLogin(page);
    await page.goto(`${ADMIN}/notifications`);
    await composeNotification(page, user.email, title);

    await webLogin(page, user.email, user.password);
    await page.goto(`${WEB}/notifications`);
    await markNotificationRead(page, title);
  });
});
