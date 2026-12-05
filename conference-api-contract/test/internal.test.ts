import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import type { z } from "zod";

import {
  ApiKeySchema,
  CorpusSchema,
  EngineTalkSchema,
  INTERNAL_SCHEMAS,
  RestrictionJobSchema,
  RestrictionResultSchema,
  SearchMatchesOutcomeSchema,
  SearchMatchesQuerySchema,
  TextMatchJobSchema,
  TextMatchResultSchema,
  TextRequestCommandSchema,
  WriteTalksOutcomeSchema,
  emitInternal,
} from "../src/internal/index";

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const valid = (kind: string) => read(`fixtures/internal/valid/${kind}.json`);

function issuePaths(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => i.path.join("."));
}

describe("every internal kind has a valid example that parses", () => {
  for (const [kind, schema] of Object.entries(INTERNAL_SCHEMAS)) {
    test(kind, () => expect(schema.safeParse(valid(kind)).success).toBe(true));
  }
});

describe("API keys", () => {
  test("a key is the fixed prefix, then 32 random bytes in base64url; anything else is not a key", () => {
    const key = `cmapi_${"A1b2-_".repeat(7)}x`;
    expect(ApiKeySchema.safeParse(key).success).toBe(true);
    for (const notAKey of [key.slice(0, -1), `${key}x`, key.replace("cmapi_", "cmapx_"), key.replace("cmapi_", ""), `${key.slice(0, -1)}=`]) {
      expect(ApiKeySchema.safeParse(notAKey).success, notAKey).toBe(false);
    }
  });
});

describe("internal rules", () => {
  test("internal talk ids start at 1", () =>
    expect(issuePaths(EngineTalkSchema, { ...valid("engine_talk"), id: 0 })).toContain("id"));
  test("an engine reads a talk's session and when it starts, or null when the talk was sent without them", () => {
    const talk = valid("engine_talk");
    expect(talk.session).toEqual({ id: "G21", start: "2027-01-11T08:30:00-06:00" });
    expect(EngineTalkSchema.safeParse({ ...talk, session: null }).success).toBe(true);
    expect(EngineTalkSchema.safeParse({ ...talk, session: { id: "G21", start: null } }).success).toBe(true);
    expect(issuePaths(EngineTalkSchema, { ...talk, session: { id: "G21", start: "2027-01-11" } })).toContain(
      "session.start",
    );
    expect(issuePaths(EngineTalkSchema, { ...talk, session: { id: "G21", start: null, title: "x" } })).toContain(
      "session",
    );
  });
  test("a corpus talk names its presenters, who are among its authors", () => {
    const talk = valid("engine_talk");
    expect(talk.presenterIds.length).toBeGreaterThan(0);
    expect(issuePaths(EngineTalkSchema, { ...talk, presenterIds: [999_999] })).toContain("presenterIds");
  });
  test("a match carries no kinds of edge: restrictions come after", () => {
    const result = valid("restriction_result");
    expect(Object.keys(result.matches[0])).not.toContain("pools");
    expect(RestrictionResultSchema.safeParse({ ...result, matches: [{ ...result.matches[0], pools: [] }] }).success).toBe(false);
  });
  test("a restriction job names the talk, the talks the restriction holds, and K or none", () => {
    const job = valid("restriction_job");
    expect(RestrictionJobSchema.safeParse({ ...job, k: null }).success).toBe(true);
    expect(issuePaths(RestrictionJobSchema, { ...job, among: [] })).toContain("among");
    expect(issuePaths(RestrictionJobSchema, { ...job, among: [job.anchor] })).toContain("among");
    expect(issuePaths(RestrictionJobSchema, { ...job, among: [7, 7] })).toContain("among");
    expect(RestrictionJobSchema.safeParse({ ...job, every: false }).success).toBe(false);
  });
  test("a restriction result hands back the pairs it judged", () => {
    const result = valid("restriction_result");
    expect(result.matches.length).toBeGreaterThan(0);
    expect(issuePaths(RestrictionResultSchema, { ...result, matches: [{ ...result.matches[0], score: 2 }] })).toContain(
      "matches.0.score",
    );
  });
  test("an engine score stays between 0 and 1", () => {
    const result = valid("restriction_result");
    result.matches[0].score = 1.5;
    expect(issuePaths(RestrictionResultSchema, result)).toContain("matches.0.score");
  });
  test("an engine id is lower case letters, digits and underscores", () => {
    const result = valid("restriction_result");
    result.run.engineId = "Graph-V1";
    expect(issuePaths(RestrictionResultSchema, result)).toContain("run.engineId");
  });
  test("a run records the engine's version and the models it used", () => {
    const result = valid("restriction_result");
    delete result.run.engineVersion;
    delete result.run.models;
    expect(issuePaths(RestrictionResultSchema, result)).toEqual(expect.arrayContaining(["run.engineVersion", "run.models"]));
  });
  test("a judged pair is a match exactly when the two share something", () => {
    const result = valid("restriction_result");
    result.matches[0].shared = [];
    expect(issuePaths(RestrictionResultSchema, result)).toContain("matches.0.match");
  });
  test("a restriction result keeps the talks found not to match, with their descriptions", () => {
    const result = valid("restriction_result");
    expect(result.matches.some((m: { match: boolean }) => !m.match)).toBe(true);
    expect(RestrictionResultSchema.safeParse(result).success).toBe(true);
  });
  test("a text result keeps its reason and shared methods", () => {
    const result = valid("text_match_result");
    expect(Object.keys(result.matches[0])).toEqual(expect.arrayContaining(["reason", "sharedMethods"]));
    expect(TextMatchResultSchema.safeParse(result).success).toBe(true);
  });
  test("a talk is never matched with itself", () => {
    const result = valid("restriction_result");
    result.matches[0].candidate = result.matches[0].anchor;
    expect(issuePaths(RestrictionResultSchema, result)).toContain("matches.0.candidate");
  });
  test("a restriction result names each pair of talks once, in each direction", () => {
    const result = valid("restriction_result");
    expect(issuePaths(RestrictionResultSchema, { ...result, matches: [result.matches[0], { ...result.matches[0] }] })).toContain("matches.1");
  });
  test("the parts pass no matching jobs", () => {
    expect(Object.keys(INTERNAL_SCHEMAS)).not.toEqual(expect.arrayContaining(["matching_job"]));
    expect(Object.keys(INTERNAL_SCHEMAS)).not.toEqual(expect.arrayContaining(["complete_matching_job"]));
  });
  test("a text result names each talk once", () => {
    const result = valid("text_match_result");
    result.matches.push({ ...result.matches[0] });
    expect(issuePaths(TextMatchResultSchema, result)).toContain("matches.1");
  });
  test("a search and a text request name the engine whose matches they serve", () => {
    const search = valid("search_matches_query");
    const text = valid("text_request_command");
    delete search.engine;
    delete text.engine;
    expect(issuePaths(SearchMatchesQuerySchema, search)).toContain("engine");
    expect(issuePaths(TextRequestCommandSchema, text)).toContain("engine");
  });
  test("a search and a text request name the partner that asked and the organiser it acted for", () => {
    for (const [schema, fixtureName] of [[SearchMatchesQuerySchema, "search_matches_query"], [TextRequestCommandSchema, "text_request_command"]] as const) {
      const command = valid(fixtureName);
      expect(command.actor).toEqual({ partner: "org-aps", organiser: "org-aps" });
      delete command.actor;
      expect(issuePaths(schema, command)).toContain("actor");
    }
  });
  test("a refused write lists its problems and carries no result", () => {
    expect(
      WriteTalksOutcomeSchema.safeParse({ ok: false, errors: [{ talk: "84001", field: "withdraw", problem: "no such talk" }] })
        .success,
    ).toBe(true);
    expect(WriteTalksOutcomeSchema.safeParse({ ok: false, errors: [] }).success).toBe(false);
  });
  test("a stale page token is its own outcome", () =>
    expect(SearchMatchesOutcomeSchema.safeParse({ ok: false, problem: "page-token-invalid" }).success).toBe(true));
  test("a text request can come before the conference has any programme", () => {
    expect(TextMatchJobSchema.safeParse({ ...valid("text_match_job"), programmeVersion: null }).success).toBe(true);
    expect(CorpusSchema.safeParse({ programmeVersion: null, talks: [] }).success).toBe(true);
    expect(
      TextMatchResultSchema.safeParse({
        ...valid("text_match_result"),
        programmeVersion: null,
        enoughInformation: false,
        whatIsMissing: "a clear research method",
        matches: [],
      }).success,
    ).toBe(true);
  });
  test("a text result without enough information has no matches", () =>
    expect(
      issuePaths(TextMatchResultSchema, {
        ...valid("text_match_result"),
        enoughInformation: false,
        whatIsMissing: "a clear research method",
      }),
    ).toContain("matches"));
});

describe("committed internal JSON Schema matches the zod source", () => {
  for (const [kind, schema] of Object.entries(emitInternal())) {
    test(kind, () => expect(read(`schema/internal/${kind}.schema.json`)).toEqual(schema));
  }
});

test("every committed internal schema file has a source and vice versa", () =>
  expect(readdirSync(join(ROOT, "schema", "internal")).sort()).toEqual(
    Object.keys(emitInternal())
      .map((k) => `${k}.schema.json`)
      .sort(),
  ));

test("a write names the partner that sends it and the organiser it acts for", () => {
  const command = valid("write_talks_command");
  expect(command.actor).toEqual({ partner: "app-events", organiser: "org-aps" });
  const withoutActor: Record<string, unknown> = { ...command };
  delete withoutActor.actor;
  expect(INTERNAL_SCHEMAS.write_talks_command.safeParse(withoutActor).success).toBe(false);
});
