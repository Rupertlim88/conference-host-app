import { connect } from "@repo/host-store";
import { migrateStore } from "@repo/host-store/migrate";
import { beforeAll, describe, expect, test, vi } from "vitest";

import { getHostServer } from "../src/server";

const url = process.env.HOST_BACKEND_TEST_DATABASE_URL;
const cronSecret = "c".repeat(16);

describe.skipIf(!url)("on Vercel", { timeout: 30_000 }, () => {
  beforeAll(async () => {
    const { db, close } = connect(url!);
    await migrateStore(db);
    await close();
    Object.assign(process.env, {
      HOST_SOCIETY: "ams",
      HOST_DATABASE_URL: url,
      BETTER_AUTH_SECRET: "s".repeat(32),
      BETTER_AUTH_URL: "http://localhost:3001",
      CRON_SECRET: cronSecret,
    });
  });

  test("a request that reads the database keeps its copy of the app awake until the connection has closed", async () => {
    // Vercel hands each request its waitUntil through this global; nothing else here can stand in for Vercel.
    const waitUntil = vi.fn();
    const context = Symbol.for("@vercel/request-context");
    Object.assign(globalThis, { [context]: { get: () => ({ waitUntil }) } });

    const req = new Request("http://localhost:3001/api/keep-alive", { headers: { authorization: `Bearer ${cronSecret}` } });
    expect((await getHostServer().handleKeepAlive(req)).status).toBe(200);

    expect(waitUntil).toHaveBeenCalled();
    const untilClosed: Promise<void> = waitUntil.mock.calls[0]![0];
    let settled = false;
    void untilClosed.then(() => (settled = true));
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(settled).toBe(false);
    await expect(untilClosed).resolves.toBeUndefined();
  });
});
