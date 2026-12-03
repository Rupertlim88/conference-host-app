import { describe, expect, test } from "vitest";

import { GraphInputSchema, GraphViewSchema, PastedAbstractSchema, PastedAnswerSchema } from "../src/index";

const fromTestSet = {
  id: "498390",
  title: "Radar echoes of hail",
  text: "We track hail with radar.",
  kind: "unexpected",
  score: 0.82,
  shared: ["technique"],
  why: { abstractSide: "Both read radar echoes.", talkSide: "It reads the same echoes." },
};
const fromPasted = {
  id: "498391",
  title: "Lightning and ozone",
  text: "Ozone after storms.",
  kind: "core",
  score: 0.6,
  shared: [],
  why: { reason: "Both measure ozone after storms.", sharedMethods: ["ozonesondes"] },
};
const graph = { abstract: { id: "498388", title: "Hail in Colorado", text: "Hail." }, talks: 12, matches: [fromTestSet] };
const askers = [{ id: "498388", title: "Hail in Colorado" }];

describe("asking for the graph of an abstract of the test set", () => {
  test("names the abstract, or none for the demo's fixed abstract", () => {
    expect(GraphInputSchema.parse({ abstract: "498388" })).toEqual({ abstract: "498388" });
    expect(GraphInputSchema.parse({})).toEqual({});
    expect(GraphInputSchema.safeParse({ abstract: "../etc" }).success).toBe(false);
  });

  test("is answered with the graph and the abstracts to choose from", () => {
    expect(GraphViewSchema.parse({ status: "ready", askers, graph })).toEqual({ status: "ready", askers, graph });
  });

  test("or with the matching API still judging, or unable to answer, naming the abstract", () => {
    for (const status of ["judging", "unavailable"]) {
      expect(GraphViewSchema.safeParse({ status, askers, abstract: askers[0] }).success).toBe(true);
    }
  });

  test("or with no abstract at all, when the demo holds none", () => {
    expect(GraphViewSchema.safeParse({ status: "empty" }).success).toBe(true);
  });

  test("a match from the test set says what it shares and why, from each talk's side", () => {
    const shared = { ...graph, matches: [{ ...fromTestSet, shared: ["aim"] }] };
    expect(GraphViewSchema.safeParse({ status: "ready", askers, graph: shared }).success).toBe(false);
  });
});

describe("pasting an abstract", () => {
  test("sends a text, with a title that may be left out", () => {
    expect(PastedAbstractSchema.parse({ text: "Ozone after storms." })).toEqual({ text: "Ozone after storms." });
    expect(PastedAbstractSchema.safeParse({ title: "Ozone", text: "Ozone after storms." }).success).toBe(true);
  });

  test("within the conference API's limits: no blank text, at most 10,000 characters, a title of at most 500", () => {
    expect(PastedAbstractSchema.safeParse({ text: "   " }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ text: "a".repeat(10_001) }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ title: "a".repeat(501), text: "Ozone." }).success).toBe(false);
    expect(PastedAbstractSchema.safeParse({ text: "Ozone.", extra: 1 }).success).toBe(false);
  });

  test("is answered with the graph, its abstract unnamed and untitled when no title was given", () => {
    const pasted = { abstract: { id: null, title: null, text: "Ozone after storms." }, talks: 12, matches: [fromPasted] };
    expect(PastedAnswerSchema.parse({ status: "ready", graph: pasted })).toEqual({ status: "ready", graph: pasted });
  });

  test("or with the API still judging, unable to answer, or saying what the text lacks", () => {
    expect(PastedAnswerSchema.safeParse({ status: "judging" }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "unavailable" }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "lacking", whatIsMissing: "No method is named." }).success).toBe(true);
    expect(PastedAnswerSchema.safeParse({ status: "lacking" }).success).toBe(false);
  });
});
