import { getTableName, is, Table } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import * as schema from "../schema";

const TABLE_NAMES = [
  "m_users",
  "t_files",
  "t_jobs",
  "t_notifications",
  "t_password_resets",
  "t_sessions",
];

describe("physical database names", () => {
  it("classifies every application table by its data lifecycle", () => {
    const names = Object.values(schema)
      .filter((value) => is(value, Table))
      .map(getTableName)
      .sort();

    expect(names).toEqual(TABLE_NAMES);
    for (const name of names) {
      expect(name).toMatch(/^(m|t|w)_[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/);
      expect(Buffer.byteLength(name)).toBeLessThanOrEqual(63);
    }
  });
});
