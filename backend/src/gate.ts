// Every request passes one gate: only a signed-in guest gets in, and errors never show their insides.
import type { Viewer } from "@repo/host-contracts";
import { authTables, type Db, type DemoSettings, type GuestData, type OrganiserStore, type ProgrammeStore, type SyncLog, type TestSets } from "@repo/host-store";
import { initTRPC, TRPCError } from "@trpc/server";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import type { GraphConference } from "./graph-conferences";
import type { ConferenceApi } from "./matching-api";
import type { HostConfig } from "./server";
import type { SiteContext } from "./site-router";

/** Better Auth settings for one hosted copy. Anyone with a Google account may sign in, because this is a demo. Tests add plugins to these same settings. */
export function authOptions(config: HostConfig, db: Db) {
  return {
    database: drizzleAdapter(db, { provider: "pg", schema: authTables }),
    secret: config.authSecret,
    baseURL: config.authUrl,
    socialProviders: config.google
      ? { google: { clientId: config.google.clientId, clientSecret: config.google.clientSecret, prompt: "select_account" as const } }
      : {},
  } satisfies BetterAuthOptions;
}

interface SessionReader {
  api: { getSession(args: { headers: Headers }): Promise<{ user: { id: string; name: string; email: string; image?: string | null } } | null> };
}

/** The signed-in person behind a request, or null. */
export async function viewerFrom(auth: SessionReader, headers: Headers): Promise<(Viewer & { id: string }) | null> {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
}

/** Better Auth's sign-out, as signing out uses it. */
interface SessionEnder {
  api: { signOut: (opts: { headers: Headers; asResponse: true }) => Promise<Response> };
}

/** Ends the session behind the request's cookies, clears them, and sends the browser to the sign-in page; with no
 *  session, or when the session cannot be ended, it still sends the browser there. */
export async function signOut(auth: SessionEnder, req: Request): Promise<Response> {
  const res = new Response(null, { status: 303, headers: { location: "/sign-in", "cache-control": "no-store" } });
  try {
    const ended = await auth.api.signOut({ headers: req.headers, asResponse: true });
    for (const cookie of ended.headers.getSetCookie()) res.headers.append("set-cookie", cookie);
  } catch (error) {
    console.error("Signing out failed:", error);
  }
  return res;
}

/** What the developer console may show about the API settings: never the key itself. */
export interface ApiSettings {
  apiAddress: string | null;
  keySet: boolean;
}

export interface Context {
  store: ProgrammeStore & GuestData;
  organiser: OrganiserStore;
  log: SyncLog;
  demo: DemoSettings;
  testSets: Pick<TestSets, "latest">;
  api: ConferenceApi;
  settings: ApiSettings;
  /** The conferences the matches graph can show, the meeting's first. */
  conferences: GraphConference[];
  /** The site's programme, its matches and its owners. */
  site: SiteContext;
  viewer: (Viewer & { id: string }) | null;
}

const t = initTRPC.context<Context>().create({
  // Stacks only while developing: tRPC would otherwise add them to every error whenever NODE_ENV is not "production".
  // eslint-disable-next-line turbo/no-undeclared-env-vars
  isDev: process.env.NODE_ENV === "development",
  // Unexpected errors carry SQL and stack traces; clients outside development see a plain message.
  errorFormatter({ shape, error }) {
    // eslint-disable-next-line turbo/no-undeclared-env-vars
    if (error.code !== "INTERNAL_SERVER_ERROR" || process.env.NODE_ENV === "development") return shape;
    const data = { ...shape.data };
    delete data.stack;
    return { ...shape, message: "Something went wrong", data };
  },
});

export const router = t.router;
export const createCallerFactory = t.createCallerFactory;
export const publicProcedure = t.procedure;

/** Every procedure but viewer.get: only a signed-in person sees the programme. */
export const viewerProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.viewer) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in to see the programme." });
  return next({ ctx: { ...ctx, viewer: ctx.viewer } });
});
