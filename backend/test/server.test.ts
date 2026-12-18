import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { describe, expect, test } from "vitest";

import type { Context } from "../src/gate";
import { readConfig, safeApiAddress, siteApiRouter } from "../src/server";

const base = {
  HOST_SOCIETY: "ams",
  HOST_DATABASE_URL: "postgres://u@localhost:5432/db",
  BETTER_AUTH_SECRET: "s".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3001",
};

describe("readConfig", () => {
  test("reads the required settings, and leaves the optional ones unset", () => {
    expect(readConfig(base)).toEqual({
      society: "ams",
      databaseUrl: "postgres://u@localhost:5432/db",
      authSecret: "s".repeat(32),
      authUrl: "http://localhost:3001",
      google: null,
      api: null,
      otherKeys: {},
      cronSecret: null,
      testerToken: null,
      owners: [],
    });
  });
  test("the key for each other conference the graph can show is in a setting of its own, at least 16 characters, and needs the API's address", () => {
    const api = { CONFERENCE_API_URL: "https://api.example.org", CONFERENCE_API_KEY: "k".repeat(16) };
    expect(readConfig({ ...base, ...api, CONFERENCE_API_KEY_AAAS_2027: "a".repeat(16) }).otherKeys).toEqual({ CONFERENCE_API_KEY_AAAS_2027: "a".repeat(16) });
    expect(readConfig({ ...base, ...api, CONFERENCE_API_KEY_AAAS_2027: "" }).otherKeys).toEqual({});
    expect(() => readConfig({ ...base, ...api, CONFERENCE_API_KEY_AAAS_2027: "short" })).toThrow(/CONFERENCE_API_KEY_AAAS_2027/);
    expect(() => readConfig({ ...base, CONFERENCE_API_KEY_AAAS_2027: "a".repeat(16) })).toThrow(/CONFERENCE_API_URL: required when CONFERENCE_API_KEY_AAAS_2027 is set/);
  });
  test("refuses an unknown society and a short secret", () => {
    expect(() => readConfig({ ...base, HOST_SOCIETY: "agu" })).toThrow(/HOST_SOCIETY/);
    expect(() => readConfig({ ...base, BETTER_AUTH_SECRET: "short" })).toThrow(/BETTER_AUTH_SECRET/);
  });
  test("names every wrong setting in one error, even when a required one is missing too", () => {
    const noSociety: Record<string, string | undefined> = { ...base, HOST_SOCIETY: undefined };
    expect(() => readConfig({ ...noSociety, CONFERENCE_API_URL: "http://127.0.0.1:4010" })).toThrow(/HOST_SOCIETY.*CONFERENCE_API_KEY|CONFERENCE_API_KEY.*HOST_SOCIETY/);
    expect(() => readConfig({ ...noSociety, GOOGLE_CLIENT_SECRET: "secret" })).toThrow(/HOST_SOCIETY.*GOOGLE_CLIENT_ID|GOOGLE_CLIENT_ID.*HOST_SOCIETY/);
  });
  test("treats blank optional settings as unset", () => {
    expect(readConfig({ ...base, CONFERENCE_API_URL: "", CONFERENCE_API_KEY: "" }).api).toBeNull();
  });
  test("the API needs both its address and its key", () => {
    const api = { CONFERENCE_API_URL: "http://127.0.0.1:4010", CONFERENCE_API_KEY: "k".repeat(16) };
    expect(readConfig({ ...base, ...api }).api).toEqual({ url: "http://127.0.0.1:4010", key: "k".repeat(16) });
    expect(() => readConfig({ ...base, CONFERENCE_API_URL: api.CONFERENCE_API_URL })).toThrow(/CONFERENCE_API_KEY/);
    expect(() => readConfig({ ...base, CONFERENCE_API_KEY: api.CONFERENCE_API_KEY })).toThrow(/CONFERENCE_API_URL/);
  });
  test("web addresses off this machine must use HTTPS, so the API key never travels in the clear", () => {
    const key = { CONFERENCE_API_KEY: "k".repeat(16) };
    expect(() => readConfig({ ...base, ...key, CONFERENCE_API_URL: "http://api.example.org" })).toThrow(/CONFERENCE_API_URL/);
    expect(readConfig({ ...base, ...key, CONFERENCE_API_URL: "https://api.example.org" }).api?.url).toBe("https://api.example.org");
    expect(readConfig({ ...base, ...key, CONFERENCE_API_URL: "http://127.0.0.1:8787" }).api?.url).toBe("http://127.0.0.1:8787");
    expect(() => readConfig({ ...base, BETTER_AUTH_URL: "http://isobar.example.org" })).toThrow(/BETTER_AUTH_URL/);
  });
  test("the cron secret is optional and at least 16 characters", () => {
    expect(readConfig(base).cronSecret).toBeNull();
    expect(readConfig({ ...base, CRON_SECRET: "c".repeat(16) }).cronSecret).toBe("c".repeat(16));
    expect(() => readConfig({ ...base, CRON_SECRET: "short" })).toThrow(/CRON_SECRET/);
  });
  test("the tester's token is optional, and at least 32 characters when set", () => {
    expect(readConfig({ ...base, TESTER_TOKEN: "" }).testerToken).toBeNull();
    expect(readConfig({ ...base, TESTER_TOKEN: "t".repeat(32) }).testerToken).toBe("t".repeat(32));
    expect(() => readConfig({ ...base, TESTER_TOKEN: "t".repeat(31) })).toThrow(/TESTER_TOKEN/);
  });
  test("the owners who may change the site's matches are email addresses separated by commas, and none when unset", () => {
    expect(readConfig({ ...base, MATCHES_OWNERS: "" }).owners).toEqual([]);
    expect(readConfig({ ...base, MATCHES_OWNERS: " a@example.org, B@Example.org ,," }).owners).toEqual(["a@example.org", "B@Example.org"]);
    expect(() => readConfig({ ...base, MATCHES_OWNERS: "a@example.org, not an address" })).toThrow(/MATCHES_OWNERS/);
  });
  test("Google sign-in needs both its client id and secret", () => {
    const google = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" };
    expect(readConfig({ ...base, ...google }).google).toEqual({ clientId: "id", clientSecret: "secret" });
    expect(() => readConfig({ ...base, GOOGLE_CLIENT_ID: "id" })).toThrow(/GOOGLE_CLIENT_SECRET/);
    expect(() => readConfig({ ...base, GOOGLE_CLIENT_SECRET: "secret" })).toThrow(/GOOGLE_CLIENT_ID/);
  });
});

describe("safeApiAddress", () => {
  test("keeps the origin and path and drops credentials, query and fragment", () => {
    expect(safeApiAddress("https://user:secret@api.example.org/base/?key=abc#x")).toBe("https://api.example.org/base/");
    expect(safeApiAddress("http://127.0.0.1:8787")).toBe("http://127.0.0.1:8787/");
  });
});

describe("the requests the front end is served", () => {
  const guest = { id: "u1", name: "Guest", email: "guest@example.org", image: null };

  /** One request from a signed-in guest through the router the web app serves. */
  async function ask(path: string) {
    const res = await fetchRequestHandler({
      endpoint: "/api/trpc",
      req: new Request(`http://localhost/api/trpc/${path}`),
      router: siteApiRouter,
      createContext: async () => ({ viewer: guest }) as unknown as Context,
    });
    return (await res.json()) as { error?: { data: { code: string } } };
  }

  test("are only the site's requests", () => {
    expect(Object.keys(siteApiRouter._def.procedures).sort()).toEqual(
      ["site.ask", "site.calendar", "site.conference", "site.conferences", "site.matches", "site.paste", "site.session", "site.talk"],
    );
  });

  test("never include the consoles', the attendee app's or the matches graph's, even for a signed-in guest", async () => {
    for (const path of ["developer.settings", "organiser.papers", "talks.get", "viewer", "graph.view"]) {
      expect((await ask(path)).error?.data.code, path).toBe("NOT_FOUND");
    }
  });
});
