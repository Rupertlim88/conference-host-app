import type { Connection } from "@repo/contracts/public";
import type { TestSet } from "@repo/host-contracts";
import { describe, expect, test } from "vitest";

import type { GraphConference } from "../src/graph-conferences";
import { findPaper, graphView, matchesForPasted, type GraphDeps } from "../src/graph";
import { unconfiguredApi, type ConferenceApi, type ConnectionsAnswer } from "../src/matching-api";
import type { Paper } from "../src/pubmed";

const VERSION = "pv_8f3k2Qw9xLm0ZpT4vN7aBc";

const paper = (id: string, over: Partial<Paper> = {}): Paper => ({ id, title: `Talk ${id}`, abstract: `The abstract of ${id}.`, ...over });

const connection = (main: string, other: string, rank: number, over: Partial<Connection> = {}): Connection => ({
  talks: [main, other],
  titles: [`API title ${main}`, `API title ${other}`],
  restriction: { type: "conference" },
  rank,
  score: 1 - rank / 10,
  kind: "unexpected",
  shared: ["intent", "technique"],
  descriptions: [`Why ${other} matters to ${main}.`, `Why ${main} matters to ${other}.`],
  methods: [],
  programmeVersion: VERSION,
  ...over,
});

/** The meeting's papers: the talks a send carries. */
const MEETING = new Map(["T1", "T2", "T3", "T4"].map((id) => [id, paper(id)]));
/** AAAS's papers, as PubMed gives them. */
const AAAS = new Map([
  ["P1", paper("P1", { title: "Where the wishbone comes from", abstract: "The furcula, or wishbone, of birds and theropod dinosaurs forms from paired clavicles that fuse in embryos." })],
  ["P2", paper("P2", { title: "Early woodworking in a rock shelter", abstract: "Wooden tools from a Middle Palaeolithic site show how Neanderthals shaped wood with stone tools." })],
  ["P3", paper("P3", { title: "Films across whole wafers", abstract: "We grow tungsten diselenide films across whole wafers for p-type transistors." })],
]);
const TEST_SET: TestSet = { conference: "ams-2027", askers: ["T1", "T2"], talks: ["T1", "T2", "T3", "T4"] };
const LISTED = [
  { id: "ams-2027", name: "AMS 2027 Annual Meeting" },
  { id: "aaas-2027", name: "AAAS: Science Advances, 9 and 16 October 2026" },
];

/** An API that records each talk it is asked about and gives `answer`. */
function api(answer: ConnectionsAnswer = { status: "ok", connections: [], judging: [] }) {
  const asked: string[] = [];
  const client: ConferenceApi = {
    ...unconfiguredApi,
    wholeConference: async (talkId) => {
      asked.push(talkId);
      return answer;
    },
  };
  return { client, asked };
}

function deps(
  opts: { meeting?: ConferenceApi; aaas?: ConferenceApi; aaasPapers?: Map<string, Paper> | null; aaasAbstracts?: string[]; testSet?: TestSet | null; fixed?: string | null } = {},
): GraphDeps {
  const conference = (id: string, name: string, client: ConferenceApi, papers: Map<string, Paper> | null, abstracts: string[] = []): GraphConference => ({
    id,
    name,
    api: client,
    papers: async () => papers,
    abstracts,
  });
  const fixed = opts.fixed === undefined ? "T3" : opts.fixed;
  return {
    testSets: { latest: async () => (opts.testSet === undefined ? TEST_SET : opts.testSet) },
    demo: { fixedAbstract: async () => (fixed ? ({ id: fixed } as never) : null) },
    conferences: [
      conference("ams-2027", LISTED[0]!.name, opts.meeting ?? api().client, MEETING),
      conference("aaas-2027", LISTED[1]!.name, opts.aaas ?? api().client, opts.aaasPapers === undefined ? AAAS : opts.aaasPapers, opts.aaasAbstracts),
    ],
  };
}

const askers = [
  { id: "T1", title: "Talk T1" },
  { id: "T2", title: "Talk T2" },
];

describe("the graph of another conference's own abstract", () => {
  test("is its matches in that conference, asked about with that conference's own API, its own abstracts to choose from", async () => {
    const meeting = api();
    const aaas = api({ status: "ok", connections: [connection("P2", "P3", 1)], judging: [] });
    const view = await graphView({ conference: "aaas-2027" }, deps({ meeting: meeting.client, aaas: aaas.client, aaasAbstracts: ["P2"] }));
    expect(aaas.asked).toEqual(["P2"]);
    expect(meeting.asked).toEqual([]);
    expect(view).toMatchObject({
      status: "ready",
      conferences: LISTED,
      askers: [{ id: "P2", title: AAAS.get("P2")!.title }],
      graph: { abstract: { id: "P2", title: AAAS.get("P2")!.title }, talks: 2, matches: [{ id: "P3", title: AAAS.get("P3")!.title }] },
    });
  });

  test("a conference with no abstracts of its own has none to choose from, and the API is not asked", async () => {
    const aaas = api();
    expect(await graphView({ conference: "aaas-2027", abstract: "P2" }, deps({ aaas: aaas.client }))).toEqual({ status: "empty", conferences: LISTED });
    expect(aaas.asked).toEqual([]);
  });

  test("a conference the graph cannot show is not found", async () => {
    await expect(graphView({ conference: "gsa-2027" }, deps())).rejects.toThrow(/cannot show that conference/);
  });
});

describe("the graph of an abstract of the test set", () => {
  test("asks for the abstract's matches in the meeting's whole conference, and draws them as the meeting's papers, best first, naming the conferences the graph can show", async () => {
    const meeting = api({ status: "ok", connections: [connection("T1", "T3", 1), connection("T1", "T2", 2, { shared: ["technique"], kind: "core" })], judging: [] });
    const view = await graphView({ abstract: "T1" }, deps({ meeting: meeting.client }));
    expect(meeting.asked).toEqual(["T1"]);
    expect(view).toEqual({
      status: "ready",
      conferences: LISTED,
      askers,
      graph: {
        abstract: { id: "T1", title: "Talk T1", text: "The abstract of T1." },
        talks: 3,
        matches: [
          {
            id: "T3",
            title: "Talk T3",
            text: "The abstract of T3.",
            kind: "unexpected",
            score: 0.9,
            shared: ["intent", "technique"],
            why: { abstractSide: "Why T3 matters to T1.", talkSide: "Why T1 matters to T3." },
          },
          {
            id: "T2",
            title: "Talk T2",
            text: "The abstract of T2.",
            kind: "core",
            score: 0.8,
            shared: ["technique"],
            why: { abstractSide: "Why T2 matters to T1.", talkSide: "Why T1 matters to T2." },
          },
        ],
      },
    });
  });

  test("with no abstract named, or one the test set does not test, draws the first, the demo's fixed abstract", async () => {
    for (const named of [undefined, "T3", "nope"]) {
      const meeting = api();
      const view = await graphView({ abstract: named }, deps({ meeting: meeting.client }));
      expect(meeting.asked).toEqual(["T1"]);
      expect(view).toMatchObject({ status: "ready", askers, graph: { abstract: { id: "T1" }, matches: [] } });
    }
  });

  test("before a test set arrives, the only abstract to choose is the demo's fixed abstract", async () => {
    const meeting = api();
    expect(await graphView({}, deps({ meeting: meeting.client, testSet: null }))).toMatchObject({ status: "ready", askers: [{ id: "T3", title: "Talk T3" }] });
    expect(meeting.asked).toEqual(["T3"]);
  });

  test("with no abstract to show at all, says so, names the conferences, and asks nothing", async () => {
    const meeting = api();
    expect(await graphView({}, deps({ meeting: meeting.client, testSet: null, fixed: null }))).toEqual({ status: "empty", conferences: LISTED });
    expect(meeting.asked).toEqual([]);
  });

  test("a match with a paper the meeting does not give is left out, and a paper the API lists twice keeps its first listing", async () => {
    const twice = { status: "ok" as const, connections: [connection("T1", "ELSEWHERE", 1), connection("T1", "T3", 2), connection("T1", "T3", 3)], judging: [] };
    const view = await graphView({ abstract: "T1" }, deps({ meeting: api(twice).client }));
    expect(view.status === "ready" && view.graph.matches.map((m) => [m.id, m.score])).toEqual([["T3", 0.8]]);
  });

  test("says when the API is still judging, or cannot answer, naming the abstract", async () => {
    const judging = { status: "ok" as const, connections: [], judging: [{ basedOn: "T2", restriction: { type: "conference" as const } }] };
    expect(await graphView({ abstract: "T2" }, deps({ meeting: api(judging).client }))).toEqual({ status: "judging", conferences: LISTED, askers, abstract: askers[1] });
    expect(await graphView({ abstract: "T2" }, deps({ meeting: api({ status: "unavailable" }).client }))).toEqual({
      status: "unavailable",
      conferences: LISTED,
      askers,
      abstract: askers[1],
    });
  });
});

describe("finding which paper a pasted abstract is", () => {
  const papers = [...AAAS.values()];

  test("by its title, ignoring case, accents, spaces and punctuation", () => {
    expect(findPaper({ title: "early  WOODWORKING in a Rock Shélter", text: "anything" }, papers)?.id).toBe("P2");
  });

  test("by an abstract that holds the pasted text, or is held in it", () => {
    expect(findPaper({ text: "Wooden tools from a Middle Palaeolithic site" }, papers)?.id).toBe("P2");
    const withTitle = `Films across whole wafers. ${AAAS.get("P3")!.abstract} Copyright 2026.`;
    expect(findPaper({ text: withTitle }, papers)?.id).toBe("P3");
  });

  test("or by sharing most of its words, at least two thirds of them", () => {
    const edited = "The furcula (wishbone) of birds and of theropod dinosaurs forms from two clavicles that fuse in embryos.";
    expect(findPaper({ text: edited }, papers)?.id).toBe("P1");
    expect(findPaper({ text: "Birds have wishbones, and dinosaurs fused bones." }, papers)).toBeNull();
  });

  test("a text held in several abstracts is not taken as any one of them", () => {
    expect(findPaper({ text: "We" }, [paper("A", { abstract: "We grow films." }), paper("B", { abstract: "We shape wood." })])).toBeNull();
  });
});

describe("the graph of a pasted paper", () => {
  const p2 = AAAS.get("P2")!;

  test("finds the paper among the chosen conference's papers, asks for its matches there with that conference's API, and draws them as its papers", async () => {
    const aaas = api({ status: "ok", connections: [connection("P2", "P3", 1), connection("P2", "ELSEWHERE", 2)], judging: [] });
    const meeting = api();
    const answer = await matchesForPasted({ conference: "aaas-2027", text: p2.abstract }, deps({ meeting: meeting.client, aaas: aaas.client }));
    expect(aaas.asked).toEqual(["P2"]);
    expect(meeting.asked).toEqual([]);
    expect(answer).toEqual({
      status: "ready",
      graph: {
        abstract: { id: "P2", title: p2.title, text: p2.abstract },
        talks: 2,
        matches: [
          {
            id: "P3",
            title: "Films across whole wafers",
            text: AAAS.get("P3")!.abstract,
            kind: "unexpected",
            score: 0.9,
            shared: ["intent", "technique"],
            why: { abstractSide: "Why P3 matters to P2.", talkSide: "Why P2 matters to P3." },
          },
        ],
      },
    });
  });

  test("with no conference named, looks among the meeting's papers", async () => {
    const meeting = api();
    expect(await matchesForPasted({ title: "Talk T4", text: "Something else." }, deps({ meeting: meeting.client }))).toMatchObject({
      status: "ready",
      graph: { abstract: { id: "T4" }, talks: 3 },
    });
    expect(meeting.asked).toEqual(["T4"]);
  });

  test("a text that is none of the conference's papers is said to be so, and the API is not asked", async () => {
    const aaas = api();
    expect(await matchesForPasted({ conference: "aaas-2027", text: "Hail over Denver." }, deps({ aaas: aaas.client }))).toEqual({ status: "unknown" });
    expect(aaas.asked).toEqual([]);
  });

  test("a conference the graph cannot show is refused as not found", async () => {
    await expect(matchesForPasted({ conference: "isscr-2027", text: p2.abstract }, deps())).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("says when the API is still judging the paper found, or cannot answer, or the papers cannot be read", async () => {
    const judging = { status: "ok" as const, connections: [], judging: [{ basedOn: "P2", restriction: { type: "conference" as const } }] };
    const pasted = { conference: "aaas-2027", text: p2.abstract };
    expect(await matchesForPasted(pasted, deps({ aaas: api(judging).client }))).toEqual({ status: "judging", abstract: { id: "P2", title: p2.title } });
    expect(await matchesForPasted(pasted, deps({ aaas: api({ status: "unavailable" }).client }))).toEqual({ status: "unavailable" });
    expect(await matchesForPasted(pasted, deps({ aaasPapers: null }))).toEqual({ status: "unavailable" });
  });
});
