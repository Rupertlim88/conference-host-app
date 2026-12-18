import type { Published, PublishedTalkDetail } from "@repo/host-store";
import { TRPCError } from "@trpc/server";
import { describe, expect, test } from "vitest";

import { createCallerFactory, type Context } from "../src/gate";
import type { ConferenceApi, ConnectionsAnswer } from "../src/matching-api";
import { unconfiguredApi } from "../src/matching-api";
import { siteContext, siteRouter, type SiteContext } from "../src/site-router";
import { answer, connection, published, THU } from "./site-programme";

const owner = { id: "u1", name: "Owner", email: "Owner@Example.com", image: null };
const guest = { id: "u2", name: "Guest", email: "guest@example.com", image: null };

/** The saved matches, kept in memory as the store keeps them in its one row. */
function memorySaved() {
  let row: Awaited<ReturnType<SiteContext["saved"]["latest"]>> = null;
  return {
    latest: async () => row,
    save: async (m: { answers: unknown[]; source: "paste" | "api"; yourTalk: string }) => (row = { ...m, savedAt: new Date("2026-12-18T02:00:00Z") }),
  };
}

const detail = (id: string): PublishedTalkDetail | null => {
  const t = published.talks.find((talk) => talk.id === id);
  return t ? { ...t, abstract: `Abstract of ${id}.`, authorLine: "", affiliations: [] } : null;
};

function apiAnswering(answer: ConnectionsAnswer): ConferenceApi {
  return { ...unconfiguredApi, wholeConference: async () => answer };
}

function setup(opts: { owners?: string[]; api?: ConferenceApi; keySet?: boolean } = {}) {
  const saved = memorySaved();
  const site: SiteContext = { programme: async () => published, talk: async (id) => detail(id), saved, owners: opts.owners ?? ["owner@example.com"] };
  const caller = (viewer: Context["viewer"]) =>
    createCallerFactory(siteRouter)({
      api: opts.api ?? unconfiguredApi,
      settings: { apiAddress: null, keySet: opts.keySet ?? false },
      site,
      viewer,
    } as Context);
  return { saved, caller };
}

const paste = JSON.stringify(answer("K6", connection("K6", "K3", "K3 follows what K6's fires leave."), connection("K6", "K4", "K4 too."), connection("K6", "X", "Not held.")));

describe("the site's pages", () => {
  test("every request is refused without a signed-in guest", async () => {
    const anon = setup().caller(null);
    for (const ask of [() => anon.conferences(), () => anon.calendar({}), () => anon.matches(), () => anon.paste({ text: paste })]) {
      await expect(ask()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });

  test("before any matches are saved, the pages show the programme with nothing marked", async () => {
    const page = await setup().caller(guest).conferences();
    expect(page.frame).toEqual({ yourTalk: null, held: 0, owner: false });
    expect(page.conferences.map((c) => c.id)).toEqual(["T1", "T2"]);
  });

  test("a conference, session, talk or day the programme does not hold is not found", async () => {
    const c = setup().caller(guest);
    await expect(c.conference({ id: "nope" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.conference({ id: "T1", day: "2027-01-12" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.session({ id: "nope" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.talk({ id: "nope" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(c.calendar({ day: "2027-01-12" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await c.talk({ id: "K3" })).talk.abstract).toBe("Abstract of K3.");
  });
});

describe("pasting the matches", () => {
  test("an owner's paste is saved for the first talk it is for, and every page shows its matches", async () => {
    const { caller } = setup();
    const answered = await caller(owner).paste({ text: paste });
    expect(answered).toMatchObject({
      outcome: "saved",
      state: { owner: true, saved: { yourTalk: "K6", title: "Talk K6", source: "paste", answers: 1, matches: 3, held: 2, talksFor: [{ id: "K6", title: "Talk K6" }] } },
    });
    const page = await caller(guest).talk({ id: "K3" });
    expect([page.frame.yourTalk?.id, page.frame.held, page.match?.why]).toEqual(["K6", 2, "K3 follows what K6's fires leave."]);
    expect((await caller(guest).calendar({})).day).toBe("2027-01-11");
    expect((await caller(guest).calendar({ day: THU })).matchedTalks).toBe(2);
  });

  test("a paste that is not the API's answer, or names a talk the answers or the programme do not have, is refused by name", async () => {
    const c = setup().caller(owner);
    expect(await c.paste({ text: "not json" })).toMatchObject({ outcome: "refused", reason: expect.stringMatching(/^The paste is not JSON/) });
    expect(await c.paste({ text: paste, yourTalk: "K1" })).toEqual({ outcome: "refused", reason: "The answers hold no matches for talk K1." });
    const elsewhere = JSON.stringify(answer("Z9", connection("Z9", "K3", "Why.")));
    expect(await c.paste({ text: elsewhere })).toEqual({ outcome: "refused", reason: "AMS's published programme has no talk Z9." });
    expect(await c.matches()).toMatchObject({ saved: null });
  });

  test("anyone but an owner is refused as forbidden, and nothing changes; owners are matched without regard to case", async () => {
    const { caller, saved } = setup();
    await expect(caller(guest).paste({ text: paste })).rejects.toBeInstanceOf(TRPCError);
    await expect(caller(guest).paste({ text: paste })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await saved.latest()).toBeNull();
    await expect(setup({ owners: [] }).caller(owner).paste({ text: paste })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await caller(guest).matches()).toEqual({ owner: false, apiSet: false, saved: null });
  });

  test("only an owner is told whether the matching API is set", async () => {
    const { caller } = setup({ keySet: true });
    expect(await caller(guest).matches()).toMatchObject({ owner: false, apiSet: false });
    expect(await caller(owner).matches()).toMatchObject({ owner: true, apiSet: true });
  });
});

describe("asking the API", () => {
  const connections = [connection("K6", "K1", "K1 asks K6's question.")] as never;

  test("an owner's ask saves the API's matches in its own form, only when it answers", async () => {
    const { caller, saved } = setup({ keySet: true, api: apiAnswering({ status: "ok", connections, judging: [] }) });
    expect(await caller(owner).ask({ talk: "K6" })).toMatchObject({ outcome: "saved", state: { apiSet: true, saved: { yourTalk: "K6", source: "api", matches: 1, held: 1 } } });
    expect((await saved.latest())?.answers).toEqual([{ abstracts: [{ talk: "K6", title: "Talk K6", connections }] }]);
    expect((await caller(guest).session({ id: "S1" })).talks[0]?.match?.why).toBe("K1 asks K6's question.");
  });

  test("while the API is judging, cannot answer or is not set, nothing is saved", async () => {
    const judging = setup({ keySet: true, api: apiAnswering({ status: "ok", connections: [], judging: [{ basedOn: "K6", restriction: { type: "conference" } }] }) });
    expect(await judging.caller(owner).ask({ talk: "K6" })).toEqual({ outcome: "judging" });
    const down = setup({ keySet: true, api: apiAnswering({ status: "unavailable" }) });
    expect(await down.caller(owner).ask({ talk: "K6" })).toEqual({ outcome: "unavailable" });
    expect(await setup().caller(owner).ask({ talk: "K6" })).toEqual({ outcome: "not-set" });
    for (const s of [judging, down]) expect(await s.saved.latest()).toBeNull();
  });

  test("a talk the programme does not hold is refused, and only an owner may ask", async () => {
    const { caller } = setup({ keySet: true, api: apiAnswering({ status: "unavailable" }) });
    expect(await caller(owner).ask({ talk: "Z9" })).toEqual({ outcome: "refused", reason: "AMS's published programme has no talk Z9." });
    await expect(caller(guest).ask({ talk: "K6" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("the published programme", () => {
  test("is read at most once every ten minutes in each process", async () => {
    let reads = 0;
    let now = 0;
    const store = { contents: async (): Promise<Published> => (reads++, published), talk: async () => null };
    const site = siteContext({ published: store, saved: memorySaved(), owners: [], now: () => now });
    await site.programme();
    now += 9 * 60_000;
    await site.programme();
    expect(reads).toBe(1);
    now += 2 * 60_000;
    await site.programme();
    expect(reads).toBe(2);
  });
});
