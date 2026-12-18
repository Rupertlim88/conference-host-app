// The backend is built once per process, from settings checked when it starts.
import { SocietySchema, type Society } from "@repo/host-contracts";
import {
  connect,
  createDemoSettings,
  createGuestData,
  createOrganiserStore,
  createProgramme,
  createPublished,
  createSavedMatches,
  createSyncLog,
  createTestSets,
  createWholeProgramme,
} from "@repo/host-store";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { waitUntil } from "@vercel/functions";
import { betterAuth } from "better-auth";
import { z } from "zod";

import { attendeeRoutes } from "./attendee-router";
import { developerRouter, organiserRouter } from "./console-router";
import { authOptions, createCallerFactory, router, signOut, viewerFrom, type Context } from "./gate";
import { graphRouter } from "./graph";
import { graphConferences, OTHER_CONFERENCES } from "./graph-conferences";
import { savedApiFor } from "./saved-api";
import { keepAlive } from "./keep-alive";
import { CONFERENCE_IDS, conferenceApi, unconfiguredApi, type ConferenceApi } from "./matching-api";
import { answerProgrammeMap } from "./programme-map";
import { createPubmed } from "./pubmed";
import { answerRecommendations } from "./recommendations";
import { takeTestSet } from "./test-set";
import { testerOnly } from "./tester-token";
import { siteContext, siteRouter } from "./site-router";

const optional = z.preprocess((v) => (v === "" ? undefined : v), z.string().optional());
const optionalKey = z.preprocess((v) => (v === "" ? undefined : v), z.string().min(16).optional());

/** The settings that hold the other conferences' keys, one for each conference the graph can show beside the meeting's. */
const OTHER_KEY_SETTINGS = OTHER_CONFERENCES.map((c) => c.keySetting);

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
/** A web address that is encrypted unless it stays on this machine. */
const WebAddress = z
  .url({ protocol: /^https?$/ })
  .refine((url) => {
    if (!URL.canParse(url)) return true; // z.url() already names this address as invalid
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" || LOCAL_HOSTS.has(hostname);
  }, "must use https unless it is on this machine");
const optionalAddress = z.preprocess((v) => (v === "" ? undefined : v), WebAddress.optional());
/** Email addresses separated by commas; blank entries are skipped, and an unset setting names nobody. */
const emailList = z.preprocess(
  (v) => (typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : []),
  z.array(z.email()),
);

const EnvSchema = z
  .object({
    HOST_SOCIETY: SocietySchema,
    HOST_DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: WebAddress,
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    CONFERENCE_API_URL: optionalAddress,
    CONFERENCE_API_KEY: optionalKey,
    ...Object.fromEntries(OTHER_KEY_SETTINGS.map((name) => [name, optionalKey])),
    CRON_SECRET: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(16).optional()),
    TESTER_TOKEN: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(32).optional()),
    MATCHES_OWNERS: emailList,
  });

/** Settings that come together or not at all. They are checked on the raw settings, so a pair is named even when
 *  another setting is wrong too. */
const PAIRS = [
  ["CONFERENCE_API_URL", "CONFERENCE_API_KEY"],
  ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
] as const;

function unpaired(env: Record<string, string | undefined>): string[] {
  const set = (name: string) => Boolean(env[name]);
  const pairs = PAIRS.flatMap(([a, b]) =>
    set(a) === set(b) ? [] : [set(a) ? `${b}: required when ${a} is set` : `${a}: required when ${b} is set`],
  );
  const keysWithoutAddress = OTHER_KEY_SETTINGS.filter((name) => set(name) && !set("CONFERENCE_API_URL"));
  return [...pairs, ...keysWithoutAddress.map((name) => `CONFERENCE_API_URL: required when ${name} is set`)];
}

export interface HostConfig {
  society: Society;
  databaseUrl: string;
  authSecret: string;
  authUrl: string;
  google: { clientId: string; clientSecret: string } | null;
  api: { url: string; key: string } | null;
  /** The other conferences' keys for the matches graph, by setting name. */
  otherKeys: Record<string, string>;
  /** The secret Vercel's cron sends to the keep-alive route. */
  cronSecret: string | null;
  /** The secret every tester request carries; with none, the tester's requests are switched off. */
  testerToken: string | null;
  /** The email addresses of the owners who may change the site's matches; with none, nobody can. */
  owners: string[];
}

/** Parses settings once, naming every setting that is wrong. */
export function readConfig(env: Record<string, string | undefined>): HostConfig {
  const parsed = EnvSchema.safeParse(env);
  const problems = [
    ...(parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)),
    ...unpaired(env),
  ];
  if (!parsed.success || problems.length > 0) throw new Error(`Host app settings are invalid: ${problems.join("; ")}`);
  const e = parsed.data;
  return {
    society: e.HOST_SOCIETY,
    databaseUrl: e.HOST_DATABASE_URL,
    authSecret: e.BETTER_AUTH_SECRET,
    authUrl: e.BETTER_AUTH_URL,
    google:
      e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET
        ? { clientId: e.GOOGLE_CLIENT_ID, clientSecret: e.GOOGLE_CLIENT_SECRET }
        : null,
    api: e.CONFERENCE_API_URL && e.CONFERENCE_API_KEY ? { url: e.CONFERENCE_API_URL, key: e.CONFERENCE_API_KEY } : null,
    otherKeys: Object.fromEntries(OTHER_KEY_SETTINGS.flatMap((name) => {
      const key = (e as Record<string, unknown>)[name];
      return typeof key === "string" ? [[name, key]] : [];
    })),
    cronSecret: e.CRON_SECRET ?? null,
    testerToken: e.TESTER_TOKEN ?? null,
    owners: e.MATCHES_OWNERS,
  };
}

/** The API's address as safe to show: origin and path, without credentials, query or fragment. */
export function safeApiAddress(url: string): string {
  const u = new URL(url);
  return `${u.origin}${u.pathname}`;
}

export const appRouter = router({
  site: siteRouter,
  organiser: organiserRouter,
  developer: developerRouter,
  graph: graphRouter,
  ...attendeeRoutes,
});

export type AppRouter = typeof appRouter;

/** The requests the web app serves: only the site's. The attendee app's, the consoles' and the matches graph's stay
 *  in the router above, for a front end brought back from the archive, but no front end is served them. */
export const siteApiRouter = router({ site: siteRouter });

export const createHostCaller = createCallerFactory(appRouter);
/** The router called directly, as server components use it. */
export type HostCaller = ReturnType<typeof createHostCaller>;

/** The matching API for the meeting's conference, or none when no address is set. The `sync` command uses it too. */
export function matchingApiFor(config: HostConfig): ConferenceApi {
  return config.api ? conferenceApi({ url: config.api.url, key: config.api.key, conference: CONFERENCE_IDS[config.society] }) : unconfiguredApi;
}

function build(env: Record<string, string | undefined>) {
  const config = readConfig(env);
  // On Vercel each request stays awake until the database connections it used have closed; elsewhere this does nothing.
  const { db } = connect(config.databaseUrl, { keepAwake: waitUntil });
  const store = { ...createProgramme(db, config.society), ...createGuestData(db, config.society) };
  const conference = CONFERENCE_IDS[config.society];
  const api = matchingApiFor(config);
  const organiser = createOrganiserStore(db, config.society);
  const log = createSyncLog(db, config.society);
  const demo = createDemoSettings(db, config.society);
  const settings = {
    apiAddress: config.api ? safeApiAddress(config.api.url) : null,
    keySet: config.api !== null,
  };
  const auth = betterAuth(authOptions(config, db));
  const viewer = (headers: Headers) => viewerFrom(auth, headers);
  const whole = createWholeProgramme(db, config.society);
  const testSets = createTestSets(db, config.society);
  const conferences = graphConferences({
    society: config.society,
    store,
    api,
    url: config.api?.url ?? null,
    keys: config.otherKeys,
    pubmed: createPubmed(),
    saved: savedApiFor,
  });
  const site = siteContext({
    published: createPublished(db, config.society),
    saved: createSavedMatches(db, config.society),
    owners: config.owners,
  });
  /** What every request carries, as the guest given. */
  const context = (guest: Context["viewer"]): Context => ({ store, organiser, log, demo, testSets, api, settings, conferences, site, viewer: guest });
  /** A tester's request, handled only with the secret token. */
  const tester = (req: Request, handle: () => Promise<Response>) => testerOnly(req, config.testerToken, handle);

  return {
    config,
    viewer,
    handleAuth: (req: Request) => auth.handler(req),
    handleSignOut: (req: Request) => signOut(auth, req),
    handleKeepAlive: (req: Request) => keepAlive(req, config.cronSecret, () => store.ping()),
    handleProgrammeMap: (req: Request) => tester(req, () => answerProgrammeMap(whole, conference)),
    handleTestSet: (req: Request) => tester(req, () => takeTestSet(req, { conference, whole, testSets, store, log, api })),
    handleRecommendations: (req: Request) => tester(req, () => answerRecommendations(req, { store, testSets, log, api })),
    /** The router as a guest the page has already looked up, so a page looks its guest up only once. */
    callerFor: (guest: Context["viewer"]): HostCaller => createHostCaller(context(guest)),
    handleTrpc: (req: Request) =>
      fetchRequestHandler({
        endpoint: "/api/trpc",
        req,
        router: siteApiRouter,
        createContext: async () => context(await viewer(req.headers)),
        onError({ path, error }) {
          if (error.code === "INTERNAL_SERVER_ERROR") console.error(`tRPC error on ${path ?? "?"}:`, error);
        },
      }),
  };
}

let server: ReturnType<typeof build> | null = null;

/** One shared backend per process, built on first use so a build without settings still compiles. */
export function getHostServer() {
  server ??= build(process.env);
  return server;
}
