import { eq } from "drizzle-orm";

import { createDatabase } from "./client";
import { hashPassword } from "./password";
import { jobs, notifications, users, type UserRow } from "./schema";

type Db = ReturnType<typeof createDatabase>["db"];

const DEMO_EMAIL = "demo@example.local";
const DEMO_PASSWORD = "DemoUser123!";
const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@example.local").trim().toLowerCase();

const PEOPLE = [
  { email: DEMO_EMAIL, displayName: "Demo User", role: "USER", status: "ACTIVE" },
  { email: "mai.nguyen@example.local", displayName: "Mai Nguyen", role: "USER", status: "ACTIVE" },
  { email: "tuan.tran@example.local", displayName: "Tuan Tran", role: "USER", status: "ACTIVE" },
  { email: "linh.pham@example.local", displayName: "Linh Pham", role: "USER", status: "ACTIVE" },
  { email: "bao.le@example.local", displayName: "Bao Le", role: "USER", status: "ACTIVE" },
  { email: "hana.vu@example.local", displayName: "Hana Vu", role: "USER", status: "BLOCKED" },
  { email: "moderator@example.local", displayName: "Moderator", role: "ADMIN", status: "ACTIVE" },
] as const;

const HOUR = 60 * 60 * 1000;

/**
 * Showcase data on top of `seed`: demo users in both states, notifications for
 * the admin (some unread), and jobs in every status — including a FAILED row so
 * the retry flow is demoable out of the box. Safe to re-run: skipped once the
 * demo user exists.
 */
async function seedNotifications(db: Db, admin: UserRow | undefined, demo: UserRow | undefined) {
  if (admin) {
    await db.insert(notifications).values([
      {
        userId: admin.id,
        type: "user.registered",
        title: "New user registered",
        body: `${DEMO_EMAIL} just created an account.`,
      },
      {
        userId: admin.id,
        type: "job.failed",
        title: "Job exhausted retries",
        body: "demo.fail failed 5/5 attempts — open Jobs to retry it.",
      },
      {
        userId: admin.id,
        type: "system",
        title: "Welcome to the admin console",
        body: "Demo data was seeded: users, notifications and jobs in every status.",
        readAt: new Date(),
      },
    ]);
  }
  if (demo) {
    await db.insert(notifications).values({
      userId: demo.id,
      type: "system",
      title: "Welcome aboard",
      body: "Your demo account is ready — sign in on the web app at :3000.",
    });
  }
}

async function seedJobs(db: Db): Promise<void> {
  await db.insert(jobs).values([
    {
      type: "demo.echo",
      payload: { message: "hello from the seed" },
      status: "DONE",
      attempts: 1,
      result: { echoed: "hello from the seed" },
    },
    {
      type: "demo.fail",
      payload: {},
      status: "FAILED",
      attempts: 5,
      lastError: "demo failure (intentional)",
    },
    {
      type: "demo.echo",
      payload: { message: "scheduled for later" },
      status: "PENDING",
      runAt: new Date(Date.now() + 24 * HOUR),
    },
  ]);
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to seed");
  }

  const { db, pool } = createDatabase(databaseUrl);

  try {
    const [existing] = await db.select().from(users).where(eq(users.email, DEMO_EMAIL)).limit(1);
    if (existing) {
      console.log("demo data already seeded");
      return;
    }

    const passwordHash = hashPassword(DEMO_PASSWORD);
    await db.insert(users).values(PEOPLE.map((person) => ({ ...person, passwordHash })));

    const [admin] = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
    const [demo] = await db.select().from(users).where(eq(users.email, DEMO_EMAIL)).limit(1);
    await seedNotifications(db, admin, demo);
    await seedJobs(db);

    console.log(`demo data seeded — sign in as ${DEMO_EMAIL} / ${DEMO_PASSWORD} on the web app`);
  } finally {
    await pool.end();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
