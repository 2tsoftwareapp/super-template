import { describe, expect, it } from "vitest";

import { firstSearchParam } from "../search-params";

describe("firstSearchParam", () => {
  it("uses the first repeated value", () => {
    expect(firstSearchParam(["/account", "/files"])).toBe("/account");
  });

  it("passes through single and missing values", () => {
    expect(firstSearchParam("/account")).toBe("/account");
    expect(firstSearchParam(undefined)).toBeUndefined();
  });
});
