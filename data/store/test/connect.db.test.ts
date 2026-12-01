import { sql } from "drizzle-orm";
import { afterAll, describe, expect, test } from "vitest";

import { connect, IDLE_SECONDS } from "../src/connect";

const url = process.env.HOST_TEST_DATABASE_URL;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The test database's address, with a name its connections carry, so the test can count them. */
function named(name: string): string {
  const address = new URL(url!);
  address.searchParams.set("application_name", name);
  return address.toString();
}

describe.skipIf(!url)("connections to the database", { timeout: 30_000 }, () => {
  const observer = url ? connect(url) : null;
  afterAll(() => observer?.close());

  /** How many connections carrying this name the database holds open, seen from another connection. */
  async function openCount(name: string): Promise<number> {
    const rows = await observer!.db.execute<{ open: number }>(
      sql`select count(*)::int as open from pg_stat_activity where application_name = ${name}`,
    );
    return rows[0]!.open;
  }

  test("an idle connection closes after a few seconds, so none is left open through a quiet spell", async () => {
    const name = `idle-${process.pid}-${Date.now()}`;
    const { db, close } = connect(named(name));
    await db.execute(sql`select 1`);
    expect(await openCount(name)).toBe(1);
    await sleep(IDLE_SECONDS * 1000 + 1500);
    expect(await openCount(name)).toBe(0);
    await close();
  });

  test("every query keeps the process awake until the last connection has closed", async () => {
    const name = `awake-${process.pid}-${Date.now()}`;
    const holds: Promise<void>[] = [];
    const { db, close } = connect(named(name), { keepAwake: (untilClosed) => holds.push(untilClosed) });
    await Promise.all([db.execute(sql`select pg_sleep(0.3)`), db.execute(sql`select pg_sleep(0.3)`)]);
    expect(holds.length).toBeGreaterThanOrEqual(2);

    let released = false;
    void Promise.all(holds).then(() => (released = true));
    await sleep(500);
    expect(released).toBe(false);
    expect(await openCount(name)).toBe(2);

    const started = Date.now();
    await Promise.all(holds);
    expect(Date.now() - started).toBeLessThan(IDLE_SECONDS * 1000 + 1000);
    await expect.poll(() => openCount(name), { timeout: 2000 }).toBe(0);

    // A later query opens a connection again, and asks again to stay awake until it closes.
    await db.execute(sql`select 1`);
    expect(holds.length).toBeGreaterThanOrEqual(3);
    let releasedAgain = false;
    void holds.at(-1)!.then(() => (releasedAgain = true));
    await sleep(200);
    expect(releasedAgain).toBe(false);
    await close();
  });
});
