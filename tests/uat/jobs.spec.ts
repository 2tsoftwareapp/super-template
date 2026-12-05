import { expect, test, type Page } from "@playwright/test";

import { ADMIN } from "./env";
import { adminLogin } from "./helpers";

async function enqueueEcho(page: Page, message: string): Promise<void> {
  await page.getByRole("button", { name: /enqueue job/i }).click();
  await page.locator("#job-payload").fill(JSON.stringify({ message }));
  await page.getByRole("dialog").getByRole("button", { name: "Enqueue" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

async function openFirstJobDetails(page: Page): Promise<void> {
  const row = page.getByRole("row").filter({ hasText: "demo.echo" }).first();
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: /actions for job/i }).click();
  await page.getByRole("menuitem", { name: /view details/i }).click();
}

test.describe("admin jobs", () => {
  test("enqueues an echo job and inspects its payload", async ({ page }) => {
    const message = `uat-${Date.now()}`;
    await adminLogin(page);
    await page.goto(`${ADMIN}/jobs`);
    await enqueueEcho(page, message);
    await openFirstJobDetails(page);
    await expect(page.getByText(message)).toBeVisible();
  });
});
