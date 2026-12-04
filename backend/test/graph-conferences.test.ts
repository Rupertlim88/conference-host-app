import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, test } from "vitest";

import { graphConferences, OTHER_CONFERENCES } from "../src/graph-conferences";
import { unconfiguredApi } from "../src/matching-api";
import type { Pubmed } from "../src/pubmed";
import type { SyncTalk } from "../src/send";

const talk = (id: string, over: Partial<SyncTalk> = {}): SyncTalk => ({
  id,
  sessionId: null,
  number: "",
  title: `Talk ${id}`,
  abstract: `The abstract of ${id}.`,
  kind: "oral",
  startsAt: null,
  endsAt: null,
  presentingAuthor: "",
  trackIds: [],
  sessionTitle: null,
  sessionFormat: null,
  sessionStart: null,
  ...over,
});

const HELD = [talk("T1"), talk("T2"), talk("B1", { kind: "break" }), talk("E1", { abstract: " " })];
const AAAS_KEY = "CONFERENCE_API_KEY_AAAS_2027";

function pubmed() {
  const asked: string[][] = [];
  const reader: Pubmed = {
    papers: async (ids) => {
      asked.push(ids);
      return new Map([["42842643", { id: "42842643", title: "Wishbones", abstract: "Embryos." }]]);
    },
  };
  return { reader, asked };
}

const MEETING_API = { ...unconfiguredApi };
/** The answers given earlier, for each conference asked about. */
const SAVED = { ...unconfiguredApi, wholeConference: async () => ({ status: "ok" as const, connections: [], judging: [] }) };
const savedFor: string[] = [];

function conferences(over: { url?: string | null; keys?: Record<string, string> } = {}) {
  const p = pubmed();
  const list = graphConferences({
    society: "ams",
    store: { talksForSync: async () => HELD },
    api: MEETING_API,
    url: over.url ?? null,
    keys: over.keys ?? {},
    pubmed: p.reader,
    saved: (conference) => {
      savedFor.push(conference);
      return SAVED;
    },
  });
  return { list, asked: p.asked };
}

let server: Server | null = null;
afterEach(async () => {
  await new Promise<void>((r) => (server ? server.close(() => r()) : r()));
  server = null;
});

describe("the conferences the matches graph can show", () => {
  test("are the meeting's first, then AAAS's, then ASCO's, each by its id at the conference API, with its name", () => {
    const { list } = conferences();
    expect(list.map(({ id, name }) => ({ id, name }))).toEqual([
      { id: "ams-2027", name: "AMS 2027 Annual Meeting" },
      { id: "aaas-2027", name: "AAAS: Science Advances, 9 and 16 October 2026" },
      { id: "asco-2027", name: "ASCO: papers in ASCO journals, 2025 and 2026" },
      { id: "ohbm-2027", name: "OHBM: papers in brain-mapping journals, 2025 and 2026" },
    ]);
  });

  test("the meeting's papers are the talks a send carries, asked about with the matching API's key", async () => {
    const { list } = conferences();
    expect(list[0]!.api).toBe(MEETING_API);
    expect(await list[0]!.papers()).toEqual(
      new Map([
        ["T1", { id: "T1", title: "Talk T1", abstract: "The abstract of T1." }],
        ["T2", { id: "T2", title: "Talk T2", abstract: "The abstract of T2." }],
      ]),
    );
  });

  test("AAAS's are its 100 Science Advances papers of 9 and 16 October 2026, read from PubMed by their ids", async () => {
    const aaas = OTHER_CONFERENCES.find((c) => c.id === "aaas-2027")!;
    expect(aaas.pubmedIds).toHaveLength(100);
    expect(new Set(aaas.pubmedIds).size).toBe(100);
    expect(aaas.pubmedIds.slice(0, 2)).toEqual(["42842643", "42842644"]);
    expect(aaas.pubmedIds).toContain("42842685");
    expect(aaas.pubmedIds).toContain("42853912");
    expect(aaas.pubmedIds).not.toContain("42853913");
    expect(aaas.pubmedIds.at(-1)).toBe("42873859");
    const { list, asked } = conferences();
    expect((await list[1]!.papers())?.get("42842643")?.title).toBe("Wishbones");
    expect(asked).toEqual([[...aaas.pubmedIds]]);
  });

  test("ASCO's are its 55 papers in ASCO journals, read from PubMed by their ids", async () => {
    const asco = OTHER_CONFERENCES.find((c) => c.id === "asco-2027")!;
    expect(asco.pubmedIds).toHaveLength(55);
    expect(new Set(asco.pubmedIds).size).toBe(55);
    expect(asco.pubmedIds[0]).toBe("39303200");
    expect(asco.pubmedIds).toContain("41616224");
    expect(asco.pubmedIds.at(-1)).toBe("43024850");
    const { list, asked } = conferences();
    await list[2]!.papers();
    expect(asked).toEqual([[...asco.pubmedIds]]);
  });

  test("OHBM's are its 55 papers in brain-mapping journals, read from PubMed by their ids, and it opens on 40843025", async () => {
    const ohbm = OTHER_CONFERENCES.find((c) => c.id === "ohbm-2027")!;
    expect(ohbm.pubmedIds).toHaveLength(55);
    expect(new Set(ohbm.pubmedIds).size).toBe(55);
    expect(ohbm.pubmedIds[0]).toBe("39638082");
    expect(ohbm.pubmedIds.at(-1)).toBe("43035155");
    expect(ohbm.keySetting).toBe("CONFERENCE_API_KEY_OHBM_2027");
    const { list, asked } = conferences();
    expect(list[3]!.abstracts).toEqual(["40843025"]);
    expect(ohbm.pubmedIds).toContain("40843025");
    await list[3]!.papers();
    expect(asked).toEqual([[...ohbm.pubmedIds]]);
  });

  test("ASCO opens on its demo's paper, 41616224, and AAAS on none, so it offers only pasting", () => {
    const { list } = conferences();
    expect(list[2]!.abstracts).toEqual(["41616224"]);
    expect(list[1]!.abstracts).toEqual([]);
  });

  test("ASCO is asked about with its own key, and without it its matches are the answers the API gave earlier", () => {
    savedFor.length = 0;
    const { list } = conferences({ url: "https://api.example.org", keys: { [AAAS_KEY]: "a".repeat(20) } });
    expect(list[2]!.api).toBe(SAVED);
    expect(savedFor).toContain("asco-2027");
    expect(OTHER_CONFERENCES.find((c) => c.id === "asco-2027")!.keySetting).toBe("CONFERENCE_API_KEY_ASCO_2027");
  });

  test("AAAS is asked about with its own key, at the matching API's address", async () => {
    const seen: { url: string; auth: string | undefined }[] = [];
    server = createServer((req, res) => {
      seen.push({ url: req.url ?? "", auth: req.headers.authorization });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ abstracts: [] }));
    });
    await new Promise<void>((r) => server!.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const { list } = conferences({ url, keys: { [AAAS_KEY]: "a".repeat(20) } });
    expect(await list[1]!.api.wholeConference("42842643")).toEqual({ status: "ok", connections: [], judging: [] });
    expect(seen).toEqual([{ url: "/v1/conferences/aaas-2027/matches:search", auth: `Bearer ${"a".repeat(20)}` }]);
  });

  test("without AAAS's key, or without the API's address, AAAS is still listed and its matches are the answers the API gave earlier", () => {
    for (const over of [{ url: "https://api.example.org" }, { keys: { [AAAS_KEY]: "a".repeat(20) } }]) {
      savedFor.length = 0;
      const { list } = conferences(over);
      expect(list.map((c) => c.id)).toContain("aaas-2027");
      expect(list[1]!.api).toBe(SAVED);
      expect(savedFor).toContain("aaas-2027");
    }
  });
});
