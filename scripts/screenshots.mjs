/**
 * Re-captures the screenshots referenced by docs and README into
 * `docs/public/screenshots/` so pictures never drift from the UI.
 * Needs the stack running (`bun run dev:all`) and the admin seeded.
 *
 *   bun run docs:shots
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const ADMIN = process.env.UAT_ADMIN_URL ?? "http://localhost:3002";
const WEB = process.env.UAT_WEB_URL ?? "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.local";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
const OUT = "docs/public/screenshots";

const shots = [
  { url: `${ADMIN}/`, file: "admin-dashboard" },
  { url: `${ADMIN}/users`, file: "admin-users" },
  { url: `${ADMIN}/jobs`, file: "admin-jobs" },
  { url: `${WEB}/`, file: "web-home", theme: "light" },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
mkdirSync(OUT, { recursive: true });

await page.goto(`${ADMIN}/login`);
await page.locator("#email").fill(EMAIL);
await page.locator("#password").fill(PASSWORD);
await page.getByRole("button", { name: /sign in/i }).click();
await page.waitForURL(`${ADMIN}/`);

for (const theme of ["light", "dark"]) {
  if (theme === "dark") {
    // The real toggle persists via localStorage, so it survives page.goto.
    await page.getByRole("button", { name: /switch to dark mode/i }).click();
    await page.waitForTimeout(300);
  }
  for (const { url, file, theme: locked } of shots) {
    if (locked && locked !== theme) continue;
    await page.goto(url);
    await page.waitForTimeout(900);
    const suffix = theme === "dark" ? "-dark" : "";
    await page.screenshot({ path: `${OUT}/${file}${suffix}.png` });
    console.log(`${file}${suffix}.png`);
  }
}

await browser.close();
