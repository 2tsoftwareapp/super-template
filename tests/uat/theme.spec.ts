import { expect, test, type Page } from "@playwright/test";

import { ADMIN, WEB } from "./env";

/**
 * Regression: `body` may carry a translucent bg (admin uses bg-muted/40). If
 * <html> has no opaque --background, that alpha blends over the white canvas
 * and dark mode renders light gray. These assertions pin the fix.
 */

interface SurfaceSnapshot {
  htmlAlpha: number;
  tokenLightness: number;
  bodyFont: string;
}

async function snapshot(page: Page): Promise<SurfaceSnapshot> {
  return page.evaluate(() => {
    const html = document.documentElement;
    const bg = getComputedStyle(html).backgroundColor;
    const alpha = bg.match(/\/\s*([\d.]+)\s*\)?$/);
    const token = getComputedStyle(html).getPropertyValue("--background").trim();
    const light = token.match(/\(\s*([\d.]+)/);
    const raw = light ? Number.parseFloat(light[1]) : Number.NaN;
    return {
      htmlAlpha: alpha ? Number.parseFloat(alpha[1]) : 1,
      tokenLightness: Number.isNaN(raw) ? -1 : raw > 1 ? raw / 100 : raw,
      bodyFont: getComputedStyle(document.body).fontFamily,
    };
  });
}

for (const app of [
  { name: "web", url: WEB },
  { name: "admin", url: ADMIN },
]) {
  test.describe(`${app.name} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`${app.url}/login`);
      await page.waitForLoadState("networkidle");
    });

    test("tokens resolve and the root background is opaque", async ({ page }) => {
      const snap = await snapshot(page);
      expect(snap.htmlAlpha, `${app.name} <html> must have an opaque --background`).toBe(1);
      expect(snap.tokenLightness).toBeGreaterThan(0.9);
      expect(snap.bodyFont).toContain("Be Vietnam Pro");
    });

    test("dark tokens render a dark surface", async ({ page }) => {
      await page.evaluate(() => document.documentElement.classList.add("dark"));
      const dark = await snapshot(page);
      expect(dark.tokenLightness, "dark --background must be dark").toBeLessThan(0.5);
      expect(dark.htmlAlpha).toBe(1);
    });

    test("restored dark mode does not produce hydration errors", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error" && /hydrat|server rendered/i.test(message.text())) {
          errors.push(message.text());
        }
      });
      await page.addInitScript(() => localStorage.setItem("theme", "dark"));
      await page.reload();
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).toHaveClass(/dark/);
      expect(errors).toEqual([]);
    });

    test("form controls are themed, not browser defaults", async ({ page }) => {
      const input = page.locator("input#email");
      await expect(input).toBeVisible();
      const inputBorder = await input.evaluate((el) => getComputedStyle(el).borderColor);
      expect(inputBorder).not.toBe("rgba(0, 0, 0, 0)");
      expect(inputBorder).not.toBe("rgb(0, 0, 0)");

      const submit = page.getByRole("button", { name: /sign in/i });
      const bg = await submit.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(bg).not.toBe("rgba(0, 0, 0, 0)");
    });
  });
}

for (const theme of ["light", "dark"]) {
  test(`admin uses the default neutral palette in ${theme} mode`, async ({ page }) => {
    await page.goto(`${ADMIN}/login`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      theme === "dark",
    );
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas color sampling is unavailable");
      return [
        "background",
        "foreground",
        "card",
        "popover",
        "primary",
        "primary-foreground",
        "secondary",
        "muted",
        "muted-foreground",
        "accent",
        "border",
        "input",
        "ring",
        "sidebar",
        "sidebar-foreground",
        "sidebar-accent",
        "sidebar-accent-foreground",
      ].map((token) => {
        context.fillStyle = "#000";
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = style.getPropertyValue(`--${token}`).trim();
        context.fillRect(0, 0, 1, 1);
        const channels = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
        return { token, spread: Math.max(...channels) - Math.min(...channels) };
      });
    });
    for (const { token, spread } of colors) {
      expect(spread, `${theme} --${token} must be achromatic`).toBeLessThanOrEqual(1);
    }
  });
}

test.describe("web theme toggle", () => {
  test("toggle flips the surface and persists across reload", async ({ page }) => {
    await page.goto(`${WEB}/login`);
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: /switch to dark mode/i }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect((await snapshot(page)).tokenLightness).toBeLessThan(0.5);

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: /switch to light mode/i }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });
});
