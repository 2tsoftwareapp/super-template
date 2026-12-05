import { expect, test, type Page } from "@playwright/test";

import { ADMIN } from "./env";
import { UAT_PASSWORD, adminLogin } from "./helpers";
import { uniqueEmail } from "./env";

function userRow(page: Page, email: string) {
  return page.getByRole("row").filter({ hasText: email });
}

async function createUser(page: Page, email: string): Promise<void> {
  await page.getByRole("button", { name: /new user/i }).click();
  await page.locator("#new-email").fill(email);
  await page.locator("#new-name").fill("UAT Managed User");
  await page.locator("#new-password").fill(UAT_PASSWORD);
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

async function findUser(page: Page, email: string) {
  await page.locator('input[type="search"]').fill(email);
  const row = userRow(page, email);
  await expect(row).toBeVisible();
  return row;
}

async function openActions(page: Page, email: string): Promise<void> {
  await userRow(page, email)
    .getByRole("button", { name: `Actions for ${email}` })
    .click();
}

async function renameUser(page: Page, email: string): Promise<void> {
  await openActions(page, email);
  await page.getByRole("menuitem", { name: /edit/i }).click();
  await expect(page).toHaveURL(/\/users\/[0-9a-f-]+/);
  await page.locator("#displayName").fill("Renamed UAT User");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("button", { name: /back to users/i }).click();
  await findUser(page, email);
  await expect(userRow(page, email)).toContainText("Renamed UAT User");
}

async function blockUser(page: Page, email: string): Promise<void> {
  await openActions(page, email);
  await page.getByRole("menuitem", { name: "Block" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Block user" }).click();
  await expect(userRow(page, email)).toContainText("BLOCKED");
}

async function deleteUser(page: Page, email: string): Promise<void> {
  await openActions(page, email);
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete user" }).click();
  await expect(userRow(page, email)).toHaveCount(0);
}

test.describe("admin users", () => {
  test("creates, edits, blocks and deletes a user", async ({ page }) => {
    const email = uniqueEmail();
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await createUser(page, email);
    await findUser(page, email);
    await renameUser(page, email);
    await blockUser(page, email);
    await deleteUser(page, email);
  });
});
