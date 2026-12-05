import { expect, test, type Page } from "@playwright/test";

import { WEB } from "./env";
import { registerUser, webLogin } from "./helpers";

const FILE_NAME = "uat-upload.txt";

async function uploadFile(page: Page): Promise<void> {
  await page.setInputFiles('input[type="file"]', {
    name: FILE_NAME,
    mimeType: "text/plain",
    buffer: Buffer.from("hello from uat"),
  });
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await expect(page.getByRole("cell", { name: FILE_NAME })).toBeVisible();
}

async function downloadFile(page: Page): Promise<void> {
  const row = page.getByRole("row").filter({ hasText: FILE_NAME });
  const downloadPromise = page.waitForEvent("download");
  await row.getByRole("link", { name: "Download" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(FILE_NAME);
}

async function deleteFile(page: Page): Promise<void> {
  const row = page.getByRole("row").filter({ hasText: FILE_NAME });
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("cell", { name: FILE_NAME })).toHaveCount(0);
}

test.describe("web files", () => {
  test("uploads, downloads and deletes a file", async ({ page, request }) => {
    const user = await registerUser(request);
    await webLogin(page, user.email, user.password);

    await page.goto(`${WEB}/files`);
    await expect(page.getByRole("button", { name: /choose a file/i })).toBeVisible();
    await uploadFile(page);
    await downloadFile(page);
    await deleteFile(page);
  });
});
