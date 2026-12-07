import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const appRoot = fileURLToPath(new URL("..", import.meta.url));

it("the compiled API reaches configuration validation without breaking ESM dependencies", () => {
  execFileSync("bun", ["run", "build"], { cwd: appRoot, stdio: "pipe" });
  const boot = spawnSync(process.execPath, ["dist/main.js"], {
    cwd: appRoot,
    env: { NODE_ENV: "test", API_PORT: "invalid" },
    encoding: "utf8",
    timeout: 5000,
  });
  expect(boot.error).toBeUndefined();
  expect(boot.status).toBe(1);
  expect(boot.stderr).toContain("Invalid environment");
  expect(boot.stderr).not.toContain("ERR_INVALID_ARG_VALUE");
}, 10000);
