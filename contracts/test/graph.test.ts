import { describe, expect, test } from "vitest";

import { GraphInputSchema, GraphViewSchema, PastedAbstractSchema, PastedAnswerSchema } from "../src/index";

const match = {
  id: "498390",
  title: "Radar echoes of hail",
  text: "We track hail with radar.",
  kind: "unexpected",
  score: 0.82,
  shared: ["technique"],
  why: { abstractSide: "Both read radar echoes.", talkSide: "It reads the same echoes." },
};
const graph = { abstract: { id: "498388", title: "Hail in Colorado", text: "Hail." }, talks: 12, matches: [match] };
const askers = [{ id: "498388", title: "Hail in Colorado" }];
const conferences = [
  { id: "ams-2027", name: "AMS 2027 Annual Meeting" },
  { id: "aaas-2027", name: "AAAS: Science Advances, October 2026" },
];

describe("asking for the graph of an abstract of the test set", () => {
  test("names the abstract, or none for the demo's fixed abstract", () => {
    expect(GraphInputSchema.parse({ abstract: "498388" })).toEqual({ abstract: "498388" });
    expect(GraphInputSchema.parse({})).toEqual({});
    expect(GraphInputSchema.safeParse({ abstract: "../etc" }).success).toBe(false);
    expect(GraphInputSchema.parse({ conference: "asco-2027", abstract: "41616224" })).toEqual({ conference: "asco-2027", abstract: "41616224" });
    expect(GraphInputSchema.safeParse({ conference: "../asco" }).success).toBe(false);
  });

  test("is answered with the conferences the graph can show, the abstracts to choose from and the graph", () => {
    const view = { status: "ready", conferences, askers, graph };
    expect(GraphViewSchema.parse(view)).toEqual(view);
    expect(GraphViewSchema.safeParse({ status: "ready", askers, graph }).success).toBe(false);
    expect(GraphViewSchema.safeParse({ status: "ready", conferences: [], askers, graph }).success).toBe(false);
  });

  test("or with the matching API still judging, or unable to answer, naming the abstract", () => {
    for (const status of ["judging", "unavailable"]) {
      expect(GraphViewSchema.safeParse({ status, conferences, askers, abstract: askers[0] }).success).toBe(true);
    }
  });

  test("or with no abstract at all, when the demo holds none", () => {
    expect(GraphViewSchema.safeParse({ status: "empty", conferences }).success).toBe(true);
  });

  test("a conference is named by the conference API's id", () => {
    const bad = [{ id: "AMS 2027", name: "AMS" }];
    expect(GraphViewSchema.safeParse({ status: "empty", conferences: bad }).success).toBe(false);
  });

  test("a match says what it shares and why, from each talk's side", () => {
    const shared = { ...graph, matches: [{ ...match, shared: ["aim"] }] };
    expect(GraphViewSchema.safeParse({ status: "ready", conferences, askers, graph: shared }).success).toBe(false);
    const reason = { ...graph, matches: [{ ...match, why: { reason: "Both measure ozone.", sharedMethods: [] } }] };
    expect(GraphViewSchema.safeParse({ status: "ready", conferences, askers, graph: reason }).success).toBe(false);
  });
});

describe("pasting a paper's abstract", () => {
  test("sends a text, with a title and a conference that may each be left out", () => {
    expect(PastedAbstractSchema.parse({ text: "Ozone after storms." })).toEqual({ text: "Ozone after storms." });
    const full = { conference: "aaas-2027", title: "Ozone", text: "Ozone after storms." };
    expect(PastedAbstractSchema.parse(full)).toEqual(full);
    expect(PastedAbstractSchema.safeParse({ conference: "../aaas", text: "Ozone." }).success).toBe(false);
  });

  test("within the conference API's limits: no blank text, at most 10,000 characters, a title of at most 500", () => {
    expect(PastedAbstractSchema.safeParse({ text: "   " }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ text: "a".repeat(10_001) }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ title: "a".repeat(501), text: "Ozone." }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ text: "Ozone.", extra: 1 }).success).toBe(false);
  });

  test("is answered with the graph of the paper found, named and titled", () => {
    expect(PastedAnswerSchema.parse({ status: "ready", graph })).toEqual({ status: "ready", graph });
    const unnamed = { ...graph, abstract: { id: null, title: null, text: "Hail." } };
    expect(PastedAnswerSchema.safeParse({ status: "ready", graph: unnamed }).success).toBe(false);
  });

  test("or with the API still judging the paper found, unable to answer, or the text none of the conference's papers", () => {
    expect(PastedAnswerSchema.safeParse({ status: "judging", abstract: askers[0] }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "judging" }).success).toBe(false);
    expect(PastedAnswerSchema.safeParse({ status: "unavailable" }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "unknown" }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "lacking", whatIsMissing: "No method is named." }).success).toBe(false);
  });
});
