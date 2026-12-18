import type { MatchesState } from "@repo/host-contracts";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { answerWords, MatchesView, savedWords, send } from "@/views/matches";

const state: MatchesState = {
  owner: true,
  apiSet: true,
  saved: {
    yourTalk: "Y1",
    title: "Tracking wildfire smoke plumes from space",
    source: "paste",
    savedAt: "2026-12-18T16:15:00.000Z",
    answers: 1,
    matches: 12,
    held: 11,
    talksFor: [{ id: "Y1", title: "Tracking wildfire smoke plumes from space" }],
  },
};

const words = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

/** A fetch that answers as the host app's tRPC requests do, and records what it was sent. */
function fakeFetch(status: number, body: unknown) {
  const sent: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  }) as unknown as typeof fetch;
  return { fetcher, sent };
}

describe("what the matches are", () => {
  test("says the talk they are for, how and when they came, and how many the programme holds", () => {
    expect(savedWords(state.saved)).toBe(
      "The matches are for Tracking wildfire smoke plumes from space (Y1), pasted on Dec 18, 2026, 9:15 AM MST. They hold 12 matches; AMS's programme holds 11 of them.",
    );
    expect(savedWords({ ...state.saved!, source: "api", title: null, matches: 1, held: 1 })).toBe(
      "The matches are for talk Y1, asked of the conference API on Dec 18, 2026, 9:15 AM MST. They hold 1 match; AMS's programme holds 1 of them.",
    );
    expect(savedWords(null)).toBe("No matches are saved yet.");
  });
});

describe("the matches page", () => {
  test("an owner gets the paste and the ask", () => {
    const text = words(renderToStaticMarkup(<MatchesView initial={state} />));
    expect(text).toContain("Save the matches");
    expect(text).toContain("Ask the conference API");
    expect(text).toContain("The matches are for Tracking wildfire smoke plumes from space");
  });

  test("an owner is told when the matching API is not set, and cannot ask it", () => {
    const markup = renderToStaticMarkup(<MatchesView initial={{ ...state, apiSet: false }} />);
    expect(words(markup)).toContain("The matching API is not set, so it cannot be asked.");
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>Ask the conference API/);
  });

  test("anyone else is told that only the owners can change the matches", () => {
    const text = words(renderToStaticMarkup(<MatchesView initial={{ ...state, owner: false, apiSet: false }} />));
    expect(text).toContain("Only the owners can change the matches.");
    expect(text).not.toContain("Save the matches");
  });
});

describe("sending a paste or a talk", () => {
  test("posts the input to the site's request and reads the answer in the host app's form", async () => {
    const { fetcher, sent } = fakeFetch(200, { result: { data: { outcome: "saved", state } } });
    expect(await send("paste", { text: "{}" }, fetcher)).toEqual({ outcome: "saved", state });
    expect(sent[0]!.url).toBe("/api/trpc/site.paste");
    expect(sent[0]!.init.method).toBe("POST");
    expect(JSON.parse(String(sent[0]!.init.body))).toEqual({ text: "{}" });
  });

  test("a refusal from the gate is said in words, and an answer of the wrong form is not shown", async () => {
    const forbidden = fakeFetch(403, { error: { message: "Only the owners can change the matches.", data: { code: "FORBIDDEN" } } });
    expect(await send("ask", { talk: "K1" }, forbidden.fetcher)).toEqual({ outcome: "failed", reason: "Only the owners can change the matches." });
    const odd = fakeFetch(200, { result: { data: { outcome: "saved" } } });
    expect(await send("ask", { talk: "K1" }, odd.fetcher)).toEqual({ outcome: "failed", reason: "The host app's answer was not in the form it should be." });
    const tooBig = fakeFetch(413, "Request Entity Too Large");
    expect(await send("paste", { text: "x" }, tooBig.fetcher)).toEqual({ outcome: "failed", reason: "The host app could not be reached (413)." });
  });

  test("every answer is said in words", () => {
    expect(answerWords({ outcome: "saved", state })).toBe("Saved. The pages now show the matches for Tracking wildfire smoke plumes from space: 11 of its 12 matches are in AMS's programme.");
    expect(answerWords({ outcome: "refused", reason: "The paste is not JSON: Unexpected token." })).toBe("Nothing was saved. The paste is not JSON: Unexpected token.");
    expect(answerWords({ outcome: "judging" })).toBe("Nothing was saved: the conference API is still judging this talk. Try again shortly.");
    expect(answerWords({ outcome: "unavailable" })).toBe("Nothing was saved: the conference API could not answer.");
    expect(answerWords({ outcome: "not-set" })).toBe("Nothing was saved: the matching API is not set.");
    expect(answerWords({ outcome: "failed", reason: "Only the owners can change the matches." })).toBe("Nothing was saved. Only the owners can change the matches.");
  });
});
