import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { AmsFilesSchema, amsRows } from "../src/ams-rows";
import { connect, type Db } from "../src/connect";
import { loadRows } from "../src/load";
import { migrateStore } from "../src/migrate";
import { createPublished } from "../src/published";
import { amsTables } from "../src/tables";

const url = process.env.HOST_TEST_DATABASE_URL;
const fixture = JSON.parse(readFileSync(join(import.meta.dirname, "fixtures", "ams-slice.json"), "utf8"));

// The AMS slice: joint session 73193 (J7, in 1878 and 1891, 19:45–21:00 UTC on 27 January 2026, room 350D) holds
// J7.1–J7.5; session 73941 (7, in 1912) holds the poster 7.4A; the break 463533 has no session; 1947 is a listing.
const J71 = "464598";

describe.skipIf(!url)("the site's read of AMS's published programme", { timeout: 60_000 }, () => {
  const conn = url ? connect(url) : null;
  const db = (conn?.db ?? null) as Db;
  const published = createPublished(db, "ams");

  beforeAll(async () => {
    await migrateStore(db);
    await db.execute(sql`delete from ams2027.test_set`);
    // The demo holds only J7.1; the site still reads every talk AMS publishes.
    await loadRows(db, amsTables, amsRows(AmsFilesSchema.parse(fixture)), [J71]);
  });
  afterAll(async () => {
    await conn?.close();
  });

  test("it reads the meeting, and every conference in AMS's order with whether the list shows it", async () => {
    const { meeting, tracks } = await published.contents();
    expect(meeting).toEqual({
      name: "107th AMS Annual Meeting",
      startsOn: "2027-01-10",
      endsOn: "2027-01-14",
      timeZone: "America/Denver",
      venue: "Colorado Convention Center",
      city: "Denver, CO",
    });
    expect(tracks.map((t) => [t.id, t.listed])).toEqual([
      ["1878", true],
      ["1891", true],
      ["1912", true],
      ["1926", true],
      ["1947", false],
    ]);
    expect(tracks[0]).toEqual({ id: "1878", code: "EDUCATION", title: "35th Conference on Education", listed: true });
  });

  test("every talk AMS publishes is read, not only the ones the demo holds, each time on the meeting's clock", async () => {
    const { talks } = await published.contents();
    expect(talks.map((t) => t.id).sort()).toEqual(["463094", "463533", "464598", "470089", "474059", "477728", "477914"]);
    expect(talks.find((t) => t.id === J71)).toEqual({
      id: J71,
      sessionId: "73193",
      number: "J7.1",
      title: "Into the Storm: Engineering an Accelerated Graduate Curriculum to Create Military Weather Officers",
      kind: "oral",
      start: "2026-01-27T12:45:00-07:00",
      end: "2026-01-27T13:00:00-07:00",
      room: "350D",
      building: "George R. Brown Convention Center",
      presentingAuthor: "William J Graff",
      trackIds: ["1878"],
      sort: expect.any(Number),
    });
    expect(talks.find((t) => t.id === "463533")).toMatchObject({ sessionId: null, kind: "break", start: null, end: null });
  });

  test("sessions are read at their published time and place, whatever an organiser changed", async () => {
    await db.update(amsTables.sessions).set({ room: "Moved", startsAt: null }).where(sql`${amsTables.sessions.id} = '73193'`);
    const session = (await published.contents()).sessions.find((s) => s.id === "73193");
    expect(session).toMatchObject({
      number: "J7",
      kind: "Joint Session",
      start: "2026-01-27T12:45:00-07:00",
      room: "350D",
      trackIds: ["1878", "1891"],
    });
    expect(session?.chairs).toMatch(/^Organizer: Clara Orbe/);
  });

  test("a talk's abstract, authors and affiliations are read for that one talk, and an unknown talk is null", async () => {
    const talk = await published.talk(J71);
    expect(talk?.abstract).toMatch(/^The Air Force's Basic Meteorology Progra/);
    expect(talk?.authorLine).toBe("William J Graff, US Air Force, WPAFB, OH");
    expect(talk?.affiliations).toEqual([]);
    expect(talk?.number).toBe("J7.1");
    expect(await published.talk("nope")).toBeNull();
  });
});
