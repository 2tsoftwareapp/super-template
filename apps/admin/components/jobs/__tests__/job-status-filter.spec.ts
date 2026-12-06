import { describe, expect, it } from "vitest";

import { parseJobStatusFilter } from "../job-status-filter";

describe("parseJobStatusFilter", () => {
  it("keeps supported filters and falls back for unknown values", () => {
    expect(parseJobStatusFilter("PENDING")).toBe("PENDING");
    expect(parseJobStatusFilter("bogus")).toBe("");
    expect(parseJobStatusFilter(undefined)).toBe("");
  });
});
