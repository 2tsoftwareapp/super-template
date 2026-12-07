import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import type { PoolClient } from "pg";
import { describe, expect, it } from "vitest";

import { createDatabase } from "../client";
import { claimJobs, completeJob, enqueueJob, failJob } from "../jobs";

const databaseUrl = process.env.MIGRATION_TEST_DATABASE_URL;
const TABLES = ["users", "sessions", "password_resets", "files", "notifications", "jobs"];
const OLD_MIGRATIONS = [
  "0000_flawless_forge",
  "0001_tearful_sasquatch",
  "0002_cuddly_shinko_yamashiro",
  "0003_stiff_union_jack",
  "0004_common_human_fly",
  "0005_overjoyed_veda",
  "0006_giant_scarlet_witch",
];

async function apply(client: PoolClient, name: string) {
  const sql = await readFile(resolve(__dirname, "../../migrations", `${name}.sql`), "utf8");
  await client.query(sql.replaceAll("--> statement-breakpoint", ""));
}

async function seedLegacy(client: PoolClient) {
  await client.query(`
    INSERT INTO users (id, email, password_hash, display_name)
    VALUES ('00000000-0000-4000-8000-000000000001', 'migration@example.local', 'fixture', 'Migration');
    INSERT INTO sessions (user_id, refresh_token_hash, expires_at)
    SELECT id, 'fixture-session', now() + interval '1 day' FROM users;
    INSERT INTO password_resets (user_id, token_hash, expires_at)
    SELECT id, 'fixture-reset', now() + interval '1 day' FROM users;
    INSERT INTO files (uploader_id, storage_key, original_name, mime_type, size_bytes)
    SELECT id, 'migration.txt', 'migration.txt', 'text/plain', 4 FROM users;
    INSERT INTO notifications (user_id, type, title, body)
    SELECT id, 'system', 'Migration', 'Preserve me' FROM users;
    INSERT INTO jobs (type, payload) VALUES ('demo.echo', '{"message":"preserve me"}');
  `);
}

async function snapshot(client: PoolClient, prefixed: boolean) {
  const snapshots = [];
  for (const table of TABLES) {
    const name = prefixed ? `${table === "users" ? "m" : "t"}_${table}` : table;
    const rows = await client.query(`SELECT * FROM "${name}" ORDER BY id`);
    snapshots.push(rows.rows);
  }
  return snapshots;
}

describe.skipIf(!databaseUrl)("table classification migration (empty disposable database)", () => {
  it("preserves every row and index while keeping queue SQL operational", async () => {
    const { db, pool } = createDatabase(databaseUrl ?? "");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const name of OLD_MIGRATIONS) await apply(client, name);
      await seedLegacy(client);
      const before = await snapshot(client, false);
      const indexes = await client.query(
        "SELECT indexrelid FROM pg_index WHERE indrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace) ORDER BY indexrelid",
      );
      await apply(client, "0007_classified-table-names");
      expect(await snapshot(client, true)).toEqual(before);
      const after = await client.query(
        "SELECT indexrelid FROM pg_index WHERE indrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace) ORDER BY indexrelid",
      );
      expect(after.rows).toEqual(indexes.rows);
      await client.query("COMMIT");
      const queued = await enqueueJob(db, { type: "demo.echo" });
      const claims = await claimJobs(db, 10);
      const claim = claims.find((job) => job.id === queued.id);
      expect(claim).toBeDefined();
      if (!claim) throw new Error("New job was not claimed");
      await failJob(db, claim, "retry fixture");
      const legacy = claims.find((job) => job.id !== queued.id);
      if (!legacy) throw new Error("Legacy job was not claimed");
      await completeJob(db, legacy, { preserved: true });
      const statuses = await client.query("SELECT status FROM t_jobs ORDER BY status");
      expect(statuses.rows).toEqual([{ status: "DONE" }, { status: "PENDING" }]);
    } finally {
      client.release();
      await pool.end();
    }
  });
});
