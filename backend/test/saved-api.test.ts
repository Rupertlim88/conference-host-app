import type { Connection } from "@repo/contracts/public";
import { describe, expect, test } from "vitest";

import { SAVED_ANSWERS, savedApi, savedApiFor } from "../src/saved-api";

const VERSION = "pv_8f3k2Qw9xLm0ZpT4vN7aBc";

const connection = (main: string, other: string, rank: number): Connection => ({
  talks: [main, other],
  titles: [`Paper ${main}`, `Paper ${other}`],
  restriction: { type: "conference" },
  rank,
  score: 1 - rank / 10,
  kind: "unexpected",
  shared: ["intent"],
  descriptions: [`Why ${other} matters to ${main}.`, `Why ${main} matters to ${other}.`],
  methods: [],
  programmeVersion: VERSION,
});

/** One matches:search answer, as the conference API gives it. */
const answer = (main: string, others: string[]) => ({
  abstracts: [{ talk: main, title: `Paper ${main}`, connections: others.map((o, i) => connection(main, o, i + 1)) }],
});

describe("the answers the conference API gave earlier", () => {
  test("give a paper's matches in the whole conference as the API listed them, in its order, judging nothing", async () => {
    const api = savedApi([answer("P1", ["P3", "P2"]), answer("P4", ["P1"])]);
    expect(await api.wholeConference("P1")).toEqual({
      status: "ok",
      connections: [connection("P1", "P3", 1), connection("P1", "P2", 2)],
      judging: [],
    });
  });

  test("a paper with no saved answer is unavailable", async () => {
    expect(await savedApi([answer("P1", ["P2"])]).wholeConference("P9")).toEqual({ status: "unavailable" });
  });

  test("answer nothing else: every other search is unavailable, and a send is refused", async () => {
    const api = savedApi([answer("P1", ["P2"])]);
    expect(await api.restricted("P1", ["conference"], 3)).toEqual({ status: "unavailable" });
    expect(await api.verdicts("P1", ["P2"])).toEqual({ status: "unavailable" });
    expect((await api.check("P1")).outcome).toEqual({ kind: "not-set" });
    await expect(api.writeTalks({ talks: [] } as never)).rejects.toThrow();
  });

  test("an answer that does not fit the conference API's contract is refused when the API is built", () => {
    expect(() => savedApi([{ abstracts: [{ talk: "P1", connections: [] }] }])).toThrow(/contract/);
  });

  test("every answer kept for each conference fits the contract", () => {
    for (const answers of Object.values(SAVED_ANSWERS)) expect(() => savedApi(answers)).not.toThrow();
  });

  test("ASCO's demo abstract, 41616224, gets the matches the API gave for it, in its order", async () => {
    const answer = await savedApiFor("asco-2027").wholeConference("41616224");
    expect(answer.status).toBe("ok");
    if (answer.status !== "ok") return;
    expect(answer.connections.map((c) => [c.talks[1], c.score, c.kind])).toEqual([
      ["42696691", 0.78, "unexpected"],
      ["42550995", 0.65, "core"],
    ]);
  });

  test("OHBM's demo abstract, 40843025, gets the matches the API gave for it, in its order", async () => {
    const answer = await savedApiFor("ohbm-2027").wholeConference("40843025");
    expect(answer.status).toBe("ok");
    if (answer.status !== "ok") return;
    expect(answer.connections.map((c) => [c.talks[1], c.score, c.kind])).toEqual([
      ["42253605", 0.68, "unexpected"],
      ["41878612", 0.66, "unexpected"],
    ]);
  });

  test("OHBM's saved answers hold all three parts the API session sent: a paper of the last part gets its matches", async () => {
    const answer = await savedApiFor("ohbm-2027").wholeConference("40851912");
    expect(answer).toMatchObject({ status: "ok", connections: [{ talks: ["40851912", "41110655"], score: 0.89 }] });
  });
});
