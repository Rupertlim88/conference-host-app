import { sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, test } from "vitest";

import { connect, type Db } from "../src/connect";
import { migrateStore } from "../src/migrate";
import { createSavedMatches } from "../src/saved-matches";

const url = process.env.HOST_TEST_DATABASE_URL;

/** An answer as the conference API gives it; the store keeps it without reading it. */
const answer = (talk: string) => ({ abstracts: [{ talk, title: "T", connections: [] }], extra: { kept: true } });

describe.skipIf(!url)("the newest matches the site shows", { timeout: 60_000 }, () => {
  const conn = url ? connect(url) : null;
  const db = (conn?.db ?? null) as Db;
  const saved = createSavedMatches(db, "ams");

  beforeEach(async () => {
    await migrateStore(db);
    await db.execute(sql`delete from ams2027.saved_matches`);
  });
  afterAll(async () => {
    await conn?.close();
  });

  test("before anything is saved there are none", async () => {
    expect(await saved.latest()).toBeNull();
  });

  test("the answers are kept exactly as given, with the talk they are for, how they came and when", async () => {
    const before = Date.now();
    await saved.save({ answers: [answer("1"), answer("2")], source: "paste", yourTalk: "2" });
    const latest = await saved.latest();
    expect(latest).toMatchObject({ answers: [answer("1"), answer("2")], source: "paste", yourTalk: "2" });
    expect(latest!.savedAt.getTime()).toBeGreaterThanOrEqual(before - 5_000);
  });

  test("saving again replaces the matches before", async () => {
    await saved.save({ answers: [answer("1")], source: "paste", yourTalk: "1" });
    await saved.save({ answers: [answer("3")], source: "api", yourTalk: "3" });
    expect(await saved.latest()).toMatchObject({ answers: [answer("3")], source: "api", yourTalk: "3" });
    const [{ count }] = (await db.execute(sql`select count(*)::int as count from ams2027.saved_matches`)) as unknown as [{ count: number }];
    expect(count).toBe(1);
  });
});
