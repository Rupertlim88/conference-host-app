import { describe, expect, test } from "vitest";

import { readPaste, talksFor, yourMatches } from "../src/site-matches";
import { answer, connection } from "./site-programme";

const first = answer("A", connection("A", "B", "B follows the floods A's fires leave."), connection("A", "C", "C reads the same radar."));
const second = answer("D", connection("D", "A", "A asks D's question."));
/** How the conference API's match command prints answers: each as pretty JSON, one after another. */
const printed = (...answers: object[]) => answers.map((a) => JSON.stringify(a, null, 2)).join("\n");

describe("reading a paste of the conference API's answers", () => {
  test("one answer, a list of answers, and answers printed one after another are all read", () => {
    expect(readPaste(JSON.stringify(first))).toEqual({ ok: true, answers: [first] });
    expect(readPaste(JSON.stringify([first, second]))).toEqual({ ok: true, answers: [first, second] });
    expect(readPaste(`\n${printed(first, second)}\n`)).toEqual({ ok: true, answers: [first, second] });
  });

  test("braces inside the API's words do not split an answer", () => {
    const tricky = answer("A", connection("A", "B", 'It quotes "{ the model }" and a \\" mark}'));
    expect(readPaste(printed(tricky, second))).toEqual({ ok: true, answers: [tricky, second] });
  });

  test("an empty paste, one that is not JSON, and one that is not the API's answer are refused with the reason", () => {
    expect(readPaste("  \n")).toEqual({ ok: false, reason: "The paste is empty." });
    expect(readPaste("matches for A")).toMatchObject({ ok: false, reason: expect.stringMatching(/^The paste is not JSON/) });
    expect(readPaste(`${printed(first)}\n{ "abstracts": `)).toMatchObject({ ok: false, reason: expect.stringMatching(/^The paste is not JSON/) });
    const wrong = readPaste(printed(first, { abstracts: [{ talk: "A" }] }));
    expect(wrong).toMatchObject({ ok: false, reason: expect.stringMatching(/^Answer 2 is not what the conference API returns for a matches search: /) });
    expect(readPaste("[]")).toEqual({ ok: false, reason: "The paste holds no answers." });
  });

  test("a refusal the API printed is named as the API's refusal", () => {
    const refusal = { type: "https://example.org/problems/matches-not-judged", title: "This search asks for matches not yet judged.", status: 409, errors: [] };
    expect(readPaste(printed(first, refusal))).toEqual({
      ok: false,
      reason: "Answer 2 is the conference API's refusal, not its matches: This search asks for matches not yet judged.",
    });
  });
});

describe("the talks the answers are for, and your talk's matches", () => {
  test("the talks are the answers' main talks, in the order they first appear", () => {
    expect(talksFor([first, second, first])).toEqual([
      { id: "A", title: "Talk A" },
      { id: "D", title: "Talk D" },
    ]);
  });

  test("your talk's matches are the other talks of its connections, in the API's order, each listed once", () => {
    const again = answer("A", connection("A", "B", "Listed again."), connection("A", "E", "E too.", { kind: "unexpected", shared: ["intent", "technique"], score: 0.7 }));
    expect(yourMatches([first, second, again], "A")).toEqual([
      { talk: "B", kind: "core", score: 0.8, shared: ["intent"], why: "B follows the floods A's fires leave." },
      { talk: "C", kind: "core", score: 0.8, shared: ["intent"], why: "C reads the same radar." },
      { talk: "E", kind: "unexpected", score: 0.7, shared: ["intent", "technique"], why: "E too." },
    ]);
    expect(yourMatches([first], "Z")).toEqual([]);
  });
});
