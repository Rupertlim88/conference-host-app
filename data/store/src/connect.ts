// Every connection to a database off this machine is encrypted.
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export type Db = ReturnType<typeof drizzle>;

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
const ENCRYPTED = new Set(["require", "verify-ca", "verify-full"]);

/** How to reach the database so that every connection off this machine is encrypted: "require" when the address
 *  says nothing, undefined when it already asks for TLS or the database is local. An address off this machine
 *  that turns TLS off is refused. */
export function sslFor(url: string, env: Record<string, string | undefined> = process.env): "require" | undefined {
  const { hostname, searchParams } = new URL(url);
  // An address with no host reaches the host the driver falls back to: PGHOST, or else this machine. A PGHOST that
  // is a path is a socket on this machine.
  const host = hostname || env.PGHOST || "localhost";
  if (LOCAL.has(host) || host.startsWith("/")) return undefined;
  // The driver keeps the last sslmode an address names, so every one must ask for TLS.
  const modes = searchParams.getAll("sslmode");
  if (modes.length === 0) return "require";
  const off = modes.find((mode) => !ENCRYPTED.has(mode));
  if (off === undefined) return undefined;
  throw new Error(`The database at ${host} must be reached over an encrypted connection, not sslmode=${off}.`);
}

/** How long a connection may sit idle before it closes, in seconds. A host that pauses an idle copy of the app, as
 *  Vercel does, can leave a connection that died during the pause, and a query sent on it waits for ever. */
export const IDLE_SECONDS = 5;
/** How long opening a connection may take, in seconds, before it fails instead of hanging. */
export const CONNECT_SECONDS = 10;

export interface ConnectOptions {
  /** Called on every query with a promise that settles once no connection is open. On Vercel it is `waitUntil`,
   *  which keeps the copy of the app awake until then, so it is never paused with a connection open. */
  keepAwake?: (untilClosed: Promise<void>) => void;
}

/** One small connection pool. Call close() when a command is done. */
export function connect(url: string, { keepAwake }: ConnectOptions = {}): { db: Db; close: () => Promise<void> } {
  const ssl = sslFor(url);
  const open = openConnections();
  const client = postgres(url, {
    prepare: false,
    max: 4,
    idle_timeout: IDLE_SECONDS,
    connect_timeout: CONNECT_SECONDS,
    onnotice: () => {},
    // postgres.js calls `debug` each time it sends a query, and `onclose` each time a connection closes.
    ...(keepAwake ? { debug: (connection: number) => keepAwake(open.used(connection)), onclose: open.closed } : {}),
    ...(ssl ? { ssl } : {}),
  });
  return { db: drizzle(client), close: () => client.end() };
}

/** The connections a query has used that have not closed since, and one promise that settles when none is left. */
function openConnections() {
  const ids = new Set<number>();
  let allClosed: { promise: Promise<void>; resolve: () => void } | null = null;
  return {
    used(id: number): Promise<void> {
      ids.add(id);
      if (!allClosed) {
        let resolve = () => {};
        const promise = new Promise<void>((settle) => (resolve = settle));
        allClosed = { promise, resolve };
      }
      return allClosed.promise;
    },
    closed(id: number) {
      ids.delete(id);
      if (ids.size > 0 || !allClosed) return;
      allClosed.resolve();
      allClosed = null;
    },
  };
}
