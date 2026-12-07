import { expect, test } from "@playwright/test";
import { ADMIN } from "./env";
import { adminLogin } from "./helpers";

for (const width of [390, 768, 1440]) {
  test(`admin workspace is usable at ${width}px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await adminLogin(page);
    await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Needs your attention" })).toBeVisible();
    if (width === 390) {
      const trigger = page.locator('[data-slot="sidebar-trigger"]');
      await trigger.click();
      await page.getByRole("link", { name: "Users", exact: true }).click();
      await expect(page).toHaveURL(`${ADMIN}/users`);
      await expect(page.getByRole("dialog")).not.toBeVisible();
      expect((await trigger.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") {
        await page.getByRole("button", { name: "Switch to dark mode" }).click();
        await expect(page.locator("html")).toHaveClass(/dark/);
      }
      for (const route of [
        "/",
        "/users",
        "/jobs",
        "/files",
        "/notifications",
        "/account",
        "/showcase",
      ]) {
        await page.goto(`${ADMIN}${route}`);
        await expect(page.locator("main h1")).toBeVisible();
        await expect(page.locator('[data-slot="workspace-page-header"]')).toBeInViewport({
          ratio: 1,
        });
        const footer = page.getByRole("contentinfo");
        await expect(footer).toBeInViewport({ ratio: 1 });
        expect(await footer.evaluate((element) => element.getBoundingClientRect().bottom)).toBe(
          1000,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
        ).toBeLessThanOrEqual(1);
        if (["/users", "/jobs", "/files", "/notifications"].includes(route)) {
          await expect(footer.getByRole("navigation", { name: "Pagination" })).toBeVisible();
        } else {
          await expect(footer.getByRole("navigation", { name: "Pagination" })).toHaveCount(0);
        }
        const overflow = await page
          .locator("body")
          .evaluate((body) => body.scrollWidth - body.clientWidth);
        expect(overflow, `${route}, ${theme}, ${width}px`).toBeLessThanOrEqual(1);
      }
      await page.goto(`${ADMIN}/`);
      await page.screenshot({
        path: `test-results/workspace-${width}-${theme}.png`,
        fullPage: true,
      });
    }
  });
}

for (const width of [390, 768, 1440]) {
  test(`admin header stays visible while content scrolls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 600 });
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await expect(page.getByRole("heading", { name: /^Users/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Actions for/ }).first()).toBeVisible();
    const header = page.locator(".admin-workspace > header");
    const content = page.locator('[data-slot="workspace-content"]');
    const pageHeader = page.locator('[data-slot="workspace-page-header"]');
    const headerTop = await pageHeader.evaluate((element) => element.getBoundingClientRect().top);
    const footer = page.getByRole("contentinfo");
    await content.evaluate((element) => element.scrollTo(0, 500));
    await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(footer).toBeInViewport({ ratio: 1 });
    await expect(footer.getByRole("navigation", { name: "Pagination" })).toBeVisible();
    await expect(content.getByText(/Page \d+ of/)).toHaveCount(0);
    await expect(pageHeader).toBeInViewport({ ratio: 1 });
    expect(await pageHeader.evaluate((element) => element.getBoundingClientRect().top)).toBe(
      headerTop,
    );
    await expect(pageHeader.getByRole("searchbox", { name: "Search users" })).toBeVisible();
    await expect(header).toBeInViewport({ ratio: 1 });
    expect((await header.boundingBox())?.y).toBe(0);
    await header.getByRole("button", { name: /Switch to/ }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect((await header.boundingBox())?.y).toBe(0);
    await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(200);
    await expect(footer).toBeInViewport({ ratio: 1 });
    expect((await footer.boundingBox())?.y).toBeGreaterThan(400);
    await page.screenshot({ path: `test-results/header-scrolled-${width}.png` });
    if (width === 390) {
      await header.locator('[data-slot="sidebar-trigger"]').click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
    }
  });
}

test("footer pagination changes records, resets scrolling and clears on navigation", async ({
  page,
}) => {
  await adminLogin(page);
  await page.goto(`${ADMIN}/users`);
  const footer = page.getByRole("contentinfo");
  const content = page.locator('[data-slot="workspace-content"]');
  await expect(footer.getByText(/Page 1 of/)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Actions for/ }).first()).toBeVisible();
  const firstRow = await content.locator("tbody tr").first().textContent();
  await content.evaluate((element) => element.scrollTo(0, 500));
  await footer.getByRole("button", { name: "Next", exact: true }).click();
  await expect(footer.getByText(/Page 2 of/)).toBeVisible();
  expect(await content.evaluate((element) => element.scrollTop)).toBe(0);
  await expect(content.locator("tbody tr").first()).not.toHaveText(firstRow ?? "");
  await footer.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(footer.getByText(/Page 1 of/)).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search users" })
    .fill("workspace-pagination-no-match@example.invalid");
  await expect(footer.getByRole("status")).toHaveText("0 results");
  await expect(footer.getByText("Page 1 of 1")).toBeVisible();
  await page.getByRole("link", { name: "Account", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("Account");
  await expect(footer.getByRole("navigation", { name: "Pagination" })).toHaveCount(0);
  await expect(footer.getByText("Super Template Admin")).toBeVisible();
});

test("sidebar and workspace header/footer borders align in both sidebar states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await adminLogin(page);
  for (const route of ["/", "/users", "/account"]) {
    await page.goto(`${ADMIN}${route}`);
    await expect(page.locator("main h1")).toBeVisible();
    for (const collapsed of [false, true]) {
      if (collapsed) await page.locator('[data-slot="sidebar-trigger"]').click();
      await expect
        .poll(async () => {
          const sidebarHeader = await page.locator('[data-slot="sidebar-header"]').boundingBox();
          const header = await page.locator(".admin-workspace > header").boundingBox();
          return Math.abs((sidebarHeader?.height ?? -100) - (header?.height ?? 100));
        })
        .toBeLessThanOrEqual(1);
      await expect
        .poll(async () => {
          const sidebarFooter = await page.locator('[data-slot="sidebar-footer"]').boundingBox();
          const footer = await page.getByRole("contentinfo").boundingBox();
          return Math.abs((sidebarFooter?.y ?? -100) - (footer?.y ?? 100));
        })
        .toBeLessThanOrEqual(1);
      if (collapsed) await page.locator('[data-slot="sidebar-trigger"]').click();
    }
  }
});

test("dashboard attention links open the matching working views", async ({ page }) => {
  await adminLogin(page);
  await page.getByRole("link", { name: /failed jobs Review errors/ }).click();
  await expect(page).toHaveURL(/status=FAILED/);
  await expect(page.getByRole("tab", { name: "FAILED", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.goto(`${ADMIN}/`);
  await page.getByRole("link", { name: /unread notifications Catch up/ }).click();
  await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
});
