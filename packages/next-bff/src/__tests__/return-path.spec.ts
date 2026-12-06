import { describe, expect, it } from "vitest";

import { resolveReturnPath } from "../return-path";

describe("resolveReturnPath", () => {
  it("keeps same-origin absolute paths", () => {
    expect(resolveReturnPath("/account?tab=files#top", "/")).toBe("/account?tab=files#top");
  });

  it.each([
    null,
    "",
    "https://evil.com",
    "//evil.com",
    "///evil.com",
    "/\\evil.com",
    "/\\\\evil.com",
    "javascript:alert(1)",
  ])("falls back for unsafe destination %s", (value) => {
    expect(resolveReturnPath(value, "/account")).toBe("/account");
  });

  it("treats encoded backslashes as inert same-origin paths", () => {
    expect(resolveReturnPath("/%5Cevil.com", "/account")).toBe("/%5Cevil.com");
  });
});
