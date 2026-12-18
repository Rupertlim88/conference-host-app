import { migrateStore } from "@repo/host-store/migrate";
import {
  amsTables,
  connect,
  createDemoSettings,
  createGuestData,
  createOrganiserStore,
  createProgramme,
  createPublished,
  createSavedMatches,
  createSyncLog,
  createTestSets,
  type Db,
  loadRows,
} from "@repo/host-store";
import type { Restriction } from "@repo/contracts";
import { TRPCError } from "@trpc/server";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import type { ConferenceApi, RestrictedAnswer } from "../src/matching-api";
import { unconfiguredApi } from "../src/matching-api";
import { appRouter } from "../src/server";
import { siteContext } from "../src/site-router";
import { createCallerFactory, type Context } from "../src/gate";
import { graphConferences } from "../src/graph-conferences";
import { rows } from "./programme";

const url = process.env.HOST_BACKEND_TEST_DATABASE_URL;
const api = (answer: RestrictedAnswer): ConferenceApi => ({
  restricted: async () => answer,
  verdicts: async () => ({ status: "unavailable" }),
  wholeConference: async () => ({ status: "unavailable" }),
  writeTalks: async () => {
    throw new Error("not used");
  },
  check: async () => {
    throw new Error("not used");
  },
});
const viewer = { id: "u1", name: "Guest", email: "guest@example.com", image: null };

describe.skipIf(!url)("appRouter", { timeout: 60_000 }, () => {
  const conn = url ? connect(url) : null;
  const db = (conn?.db ?? null) as Db;
  const store = { ...createProgramme(db, "ams"), ...createGuestData(db, "ams") };
  const caller = (ctx: Partial<Context>) =>
    createCallerFactory(appRouter)({
      store,
      organiser: createOrganiserStore(db, "ams"),
      log: createSyncLog(db, "ams"),
      demo: createDemoSettings(db, "ams"),
      testSets: createTestSets(db, "ams"),
      api: api({ status: "unavailable" }),
      settings: { apiAddress: null, keySet: false },
      conferences: graphConferences({ society: "ams", store, api: api({ status: "unavailable" }), url: null, keys: {}, pubmed: { papers: async () => new Map() }, saved: () => unconfiguredApi }),
      site: siteContext({ published: createPublished(db, "ams"), saved: createSavedMatches(db, "ams"), owners: [] }),
      viewer,
      ...ctx,
    });

  beforeAll(async () => {
    await migrateStore(db);
    await loadRows(db, amsTables, rows);
    await db.delete(amsTables.demoSettings);
    await store.unstar("u1", { targetKind: "talk", targetId: "T1" });
  });
  afterAll(async () => {
    await conn?.close();
  });

  test("everything but viewer.get needs a signed-in viewer", async () => {
    const anon = caller({ viewer: null });
    expect(await anon.viewer.get()).toBeNull();
    await expect(anon.meeting.get()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anon.talks.get({ id: "T1" })).rejects.toBeInstanceOf(TRPCError);
  });

  test("the matches graph's two requests need a signed-in guest, and pass the matching API's answer on in their form", async () => {
    const anon = caller({ viewer: null });
    await expect(anon.graph.view({})).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anon.graph.fromText({ text: "Ozone after storms." })).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    const c = caller({});
    expect(await c.graph.view({})).toMatchObject({ status: "unavailable", conferences: [{ id: "ams-2027" }, { id: "aaas-2027" }, { id: "asco-2027" }, { id: "ohbm-2027" }], abstract: { id: expect.any(String) } });
    expect(await c.graph.fromText({ text: "Ozone after storms." })).toEqual({ status: "unknown" });
    await expect(c.graph.fromText({ conference: "isscr-2027", text: "Ozone after storms." })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.graph.fromText({ text: "   " })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  test("programme reads", async () => {
    const c = caller({});
    expect((await c.meeting.get()).name).toBe("Test Meeting");
    expect(await c.days.list()).toEqual([{ date: "2026-01-27", sessions: 1 }]);
    expect((await c.days.sessions({ date: "2026-01-27" })).map((s) => s.id)).toEqual(["S1"]);
    expect((await c.sessions.get({ id: "S1" })).talks.map((t) => t.id)).toEqual(["T1", "T2"]);
    expect((await c.tracks.get({ id: "P1" })).sessions).toHaveLength(1);
    expect((await c.people.get({ id: "ada-author" })).talks).toHaveLength(2);
    expect((await c.search({ q: "storms" })).talks.map((t) => t.id)).toEqual(["T1", "T2"]);
  });

  test("unknown ids are NOT_FOUND and bad input is BAD_REQUEST", async () => {
    const c = caller({});
    await expect(c.talks.get({ id: "nope" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.sessions.get({ id: "nope" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.search({ q: "x" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(c.talks.get({ id: "../etc" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  test("related talks come from the API, joined to this programme", async () => {
    const match = { talk: "T2", kind: "unexpected" as const, restriction: { type: "conference" as const }, score: 0.9, description: "r" };
    const c = caller({ api: api({ status: "ok", matches: [match], judging: [] }) });
    const got = await c.talks.related({ id: "T1" });
    expect(got.status).toBe("matches");
    expect(got.status === "matches" && got.matches[0]!.talk.id).toBe("T2");
    expect(await caller({}).talks.related({ id: "T1" })).toEqual({ status: "unavailable" });
    const judging = caller({ api: api({ status: "ok", matches: [], judging: [{ basedOn: "T1", restriction: { type: "conference" } }] }) });
    expect(await judging.talks.related({ id: "T1" })).toEqual({ status: "judging" });
  });

  test("stars and the schedule", async () => {
    const c = caller({});
    await c.schedule.star({ targetKind: "talk", targetId: "T1" });
    expect(await c.schedule.starred()).toEqual([{ targetKind: "talk", targetId: "T1" }]);
    expect((await c.schedule.get()).talks.map((t) => t.id)).toEqual(["T1"]);
    await c.schedule.unstar({ targetKind: "talk", targetId: "T1" });
    expect((await c.schedule.get()).talks).toEqual([]);
  });

  test("notes", async () => {
    const c = caller({});
    await c.notes.save({ targetKind: "talk", targetId: "T2", body: "Ask about the data." });
    expect((await c.notes.get({ targetKind: "talk", targetId: "T2" }))?.body).toBe("Ask about the data.");
    expect((await c.notes.list()).map((n) => n.title)).toEqual(["Talk about storms T2"]);
    await c.notes.remove({ targetKind: "talk", targetId: "T2" });
    expect(await c.notes.get({ targetKind: "talk", targetId: "T2" })).toBeNull();
  });

  test("the programmes AMS's menu opens by name, the highlight lists and the pages of names", async () => {
    const c = caller({});
    expect((await c.tracks.list()).map((t) => t.id)).toEqual(["P1"]);
    expect((await c.tracks.byCode({ code: "EXHIBITHALL" })).sessions.map((s) => s.id)).toEqual(["B1"]);
    await expect(c.tracks.byCode({ code: "EVENT" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await c.highlights.get({ list: "themed" })).sessions.map((s) => s.id)).toEqual(["S1"]);
    expect((await c.highlights.get({ list: "keynotes" })).talks.map((t) => t.id)).toEqual(["T2"]);
    expect(await c.names.get({ page: "officers" })).toEqual([{ heading: "Local Organizing Committee", lines: ["Ada Author, Chair"] }]);
  });

  test("our improvements see the fixed abstract, its session's conferences, and the matching API's pools around it, by kind", async () => {
    const result = (talk: string, restriction: Restriction) => ({ talk, kind: "unexpected" as const, restriction, score: 0.9, description: `Why ${talk}` });
    const asked: unknown[] = [];
    const answering: ConferenceApi = {
      ...api({ status: "unavailable" }),
      restricted: async (talkId, restrictions, top) => (
        asked.push([talkId, restrictions, top]),
        {
          status: "ok",
          matches: [
            result("T2", { type: "conference" }),
            result("T2", { type: "subConference", id: "P1" }),
            result("T2", { type: "subConference", id: "Hydrology and Water" }),
            result("T2", { type: "day", id: "2026-01-27" }),
            result("T2", { type: "timeBlock", id: "2026-01-27T13:45:00-06:00" }),
            result("T2", { type: "session", id: "S1" }),
            result("T9", { type: "session", id: "S1" }),
            result("T1", { type: "session", id: "S1" }),
          ],
          judging: [{ basedOn: "T1", restriction: { type: "session", id: "S9" } }],
        }
      ),
    };
    const around = await caller({ api: answering }).improvements.aroundAbstract();
    // Four in each: one more than the largest box, a day's three, shows.
    expect(asked).toEqual([["T1", ["subConference", "day", "timeBlock", "session"], 4]]);
    const education = { id: "P1", code: "EDU", title: "Education" };
    const t2 = { talk: expect.objectContaining({ id: "T2", sessionId: "S1" }), kind: "unexpected", score: 0.9, reason: "Why T2", tracks: [education] };
    // P1 is the attendee's own conference, so it has no pool, and a session's pool holds the one talk its page shows.
    expect(around).toEqual({
      abstract: expect.objectContaining({ id: "T1" }),
      abstractTrackIds: ["P1"],
      pools: {
        subConference: [],
        day: [{ id: "2026-01-27", matches: [t2] }],
        timeBlock: [{ id: "2026-01-27T19:45:00.000Z", matches: [t2] }],
        session: [{ id: "S1", matches: [t2] }],
      },
      layout: null,
    });
    const down = await caller({}).improvements.aroundAbstract();
    expect(down).toEqual({ abstract: expect.objectContaining({ id: "T1" }), abstractTrackIds: ["P1"], pools: null, layout: null });
  });

  test("with a test set's layout, our improvements see the talks where it places them, and the abstract's own conferences there", async () => {
    const result = (restriction: Restriction) => ({ talk: "T2", kind: "unexpected" as const, restriction, score: 0.9, description: "Why T2" });
    const answering: ConferenceApi = {
      ...api({ status: "unavailable" }),
      restricted: async () => ({
        status: "ok",
        matches: [
          result({ type: "subConference", id: "P1" }),
          result({ type: "timeBlock", id: "2026-01-28T09:00:00-06:00" }),
          result({ type: "session", id: "S1" }),
          result({ type: "session", id: "B1" }),
        ],
        judging: [],
      }),
    };
    // T2 moves into B1, which AMS leaves untimed, on Wednesday at 9:00, in Education; the abstract T1 is placed nowhere.
    await createTestSets(db, "ams").hold({
      conference: "ams-2027",
      askers: ["T1"],
      talks: ["T1", "T2"],
      layout: {
        timeBlocks: [{ start: "2026-01-28T09:00", sessions: ["B1"] }],
        sessions: [{ id: "B1", start: "2026-01-28T09:00", talks: ["T2"] }],
        conferences: [{ trackId: "P1", title: "Education", talks: ["T2"] }],
      },
    });
    try {
      const around = await caller({ api: answering }).improvements.aroundAbstract();
      const seated = expect.objectContaining({ id: "T2", sessionId: "B1", startsAt: "2026-01-28T15:00:00.000Z", endsAt: null });
      const t2 = { talk: seated, kind: "unexpected", score: 0.9, reason: "Why T2", tracks: [{ id: "P1", code: "EDU", title: "Education" }] };
      expect(around.abstractTrackIds).toEqual([]);
      expect(around.pools).toEqual({
        subConference: [{ id: "P1", matches: [t2] }],
        day: [],
        timeBlock: [{ id: "2026-01-28T15:00:00.000Z", matches: [t2] }],
        session: [{ id: "B1", matches: [t2] }],
      });
      expect(around.layout).toEqual([{ session: expect.objectContaining({ id: "B1", startsAt: "2026-01-28T15:00:00.000Z" }), talks: [seated] }]);
    } finally {
      await db.delete(amsTables.testSet);
      await loadRows(db, amsTables, rows);
      await db.delete(amsTables.demoSettings);
    }
  });

  test("the developer console fixes the demo to a talk, and names why a talk is refused", async () => {
    const c = caller({});
    expect((await c.developer.fixedAbstract())?.id).toBe("T1");
    expect((await c.developer.setFixedAbstract({ talkId: "T2" })).id).toBe("T2");
    expect((await c.improvements.aroundAbstract()).abstract?.id).toBe("T2");
    await expect(c.developer.setFixedAbstract({ talkId: "nope" })).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "That talk cannot be the demo's abstract: it must be shown, and have an abstract.",
    });
    await c.developer.setFixedAbstract({ talkId: "T1" });
  });
});
