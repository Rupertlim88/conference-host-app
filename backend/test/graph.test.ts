import type { Connection, TextMatch } from "@repo/contracts/public";
import type { TestSet } from "@repo/host-contracts";
import { describe, expect, test } from "vitest";

import { graphView, matchesFromText, type GraphDeps } from "../src/graph";
import { unconfiguredApi, type ConferenceApi, type ConnectionsAnswer, type TextAnswer } from "../src/matching-api";
import type { SyncTalk } from "../src/send";

const VERSION = "pv_8f3k2Qw9xLm0ZpT4vN7aBc";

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

const connection = (main: string, other: string, rank: number, over: Partial<Connection> = {}): Connection => ({
  talks: [main, other],
  titles: [`API title ${main}`, `API title ${other}`],
  restriction: { type: "talks" },
  rank,
  score: 1 - rank / 10,
  kind: "unexpected",
  shared: ["intent", "technique"],
  descriptions: [`Why ${other} matters to ${main}.`, `Why ${main} matters to ${other}.`],
  methods: [],
  programmeVersion: VERSION,
  ...over,
});

const textMatch = (other: string, rank: number): TextMatch => ({
  talk: other,
  kind: "core",
  rank,
  score: 0.7,
  reason: `Why ${other} matches the text.`,
  sharedMethods: ["radar"],
  programmeVersion: VERSION,
});

/** The talks a send carries: T1 to T4, a break and a talk with no abstract, which a send leaves out. */
const HELD = [talk("T1"), talk("T2"), talk("T3"), talk("T4"), talk("B1", { kind: "break" }), talk("E1", { abstract: " " })];
const TEST_SET: TestSet = { conference: "ams-2027", askers: ["T1", "T2"], talks: ["T1", "T2", "T3", "T4"] };

function deps(api: Partial<ConferenceApi>, testSet: TestSet | null = TEST_SET, fixed: string | null = "T3"): GraphDeps & { asked: [string, string[]][] } {
  const asked: [string, string[]][] = [];
  return {
    asked,
    store: { talksForSync: async () => HELD },
    testSets: { latest: async () => testSet },
    demo: { fixedAbstract: async () => (fixed ? ({ id: fixed } as never) : null) },
    api: {
      ...unconfiguredApi,
      verdicts: async (talkId, talks) => {
        asked.push([talkId, talks]);
        return { status: "ok", connections: [], judging: [] };
      },
      ...api,
    },
  };
}

const answering = (answer: ConnectionsAnswer) => ({ verdicts: async () => answer });
const askers = [
  { id: "T1", title: "Talk T1" },
  { id: "T2", title: "Talk T2" },
];

describe("the graph of an abstract of the test set", () => {
  test("asks for the verdicts on the abstract among every other talk a send carries, and draws its matches as the host's talks, best first", async () => {
    const d = deps({});
    d.api.verdicts = async (talkId, talks) => {
      d.asked.push([talkId, talks]);
      return { status: "ok", connections: [connection("T1", "T3", 1), connection("T1", "T2", 2, { shared: ["technique"], kind: "core" })], judging: [] };
    };
    const view = await graphView("T1", d);
    expect(d.asked).toEqual([["T1", ["T2", "T3", "T4"]]]);
    expect(view).toEqual({
      status: "ready",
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
      const d = deps({});
      const view = await graphView(named, d);
      expect(d.asked[0]![0]).toBe("T1");
      expect(view).toMatchObject({ status: "ready", askers, graph: { abstract: { id: "T1" }, matches: [] } });
    }
  });

  test("before a test set arrives, the only abstract to choose is the demo's fixed abstract", async () => {
    const d = deps({}, null, "T3");
    expect(await graphView(undefined, d)).toMatchObject({ status: "ready", askers: [{ id: "T3", title: "Talk T3" }] });
    expect(d.asked).toEqual([["T3", ["T1", "T2", "T4"]]]);
  });

  test("with no abstract to show at all, says so and asks nothing", async () => {
    const d = deps({}, null, null);
    expect(await graphView(undefined, d)).toEqual({ status: "empty" });
    expect(d.asked).toEqual([]);
  });

  test("a talk the API lists twice keeps its first listing", async () => {
    const twice = { status: "ok" as const, connections: [connection("T1", "T3", 1), connection("T1", "T3", 2)], judging: [] };
    const view = await graphView("T1", deps(answering(twice)));
    expect(view.status === "ready" && view.graph.matches.map((m) => [m.id, m.score])).toEqual([["T3", 0.9]]);
  });

  test("says when the API is still judging, or cannot answer, naming the abstract", async () => {
    const judging = { status: "ok" as const, connections: [], judging: [{ basedOn: "T2", restriction: { type: "talks" as const } }] };
    expect(await graphView("T2", deps(answering(judging)))).toEqual({ status: "judging", askers, abstract: askers[1] });
    expect(await graphView("T2", deps(answering({ status: "unavailable" })))).toEqual({ status: "unavailable", askers, abstract: askers[1] });
  });
});

describe("the graph of an abstract pasted in", () => {
  const sending = (answer: TextAnswer, sent: unknown[] = []) => ({
    fromText: async (text: unknown) => {
      sent.push(text);
      return answer;
    },
  });

  test("sends the title and text to the matching API and draws the matches with a talk a send carries, keeping the API's order", async () => {
    const sent: unknown[] = [];
    const answer: TextAnswer = { status: "answered", matches: [textMatch("T4", 1), textMatch("ELSEWHERE", 2), textMatch("T2", 3), textMatch("T4", 4)] };
    const pasted = { title: "Ozone", text: "Ozone after storms." };
    expect(await matchesFromText(pasted, deps(sending(answer, sent)))).toEqual({
      status: "ready",
      graph: {
        abstract: { id: null, title: "Ozone", text: "Ozone after storms." },
        talks: 4,
        matches: ["T4", "T2"].map((id) => ({
          id,
          title: `Talk ${id}`,
          text: `The abstract of ${id}.`,
          kind: "core",
          score: 0.7,
          shared: [],
          why: { reason: `Why ${id} matches the text.`, sharedMethods: ["radar"] },
        })),
      },
    });
    expect(sent).toEqual([pasted]);
  });

  test("an abstract with no title is drawn untitled", async () => {
    const answer = await matchesFromText({ text: "Ozone." }, deps(sending({ status: "answered", matches: [] })));
    expect(answer).toMatchObject({ status: "ready", graph: { abstract: { id: null, title: null, text: "Ozone." }, matches: [] } });
  });

  test("passes on that the API is still judging, cannot answer, or what it says the text lacks", async () => {
    expect(await matchesFromText({ text: "Ozone." }, deps(sending({ status: "judging" })))).toEqual({ status: "judging" });
    expect(await matchesFromText({ text: "Ozone." }, deps(sending({ status: "unavailable" })))).toEqual({ status: "unavailable" });
    const thin = sending({ status: "lacking", whatIsMissing: "No method is named." });
    expect(await matchesFromText({ text: "Ozone." }, deps(thin))).toEqual({ status: "lacking", whatIsMissing: "No method is named." });
  });
});
