import { randomUUID } from "node:crypto";
import { connect } from "@repo/host-store";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";

import { authOptions } from "../src/gate";
import { readConfig } from "../src/server";

export interface TestCookie {
  name: string;
  value: string;
  domain: string;
  path: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: "Lax" | "Strict" | "None";
  expires?: number;
}

/** For end-to-end tests only: creates a user with a fresh e2e address and returns its session cookies. Never imported by app code. */
export async function signInForTest(
  env: Record<string, string | undefined>,
  domain: string,
  email = `e2e-${randomUUID()}@example.com`,
): Promise<{ email: string; cookies: TestCookie[] }> {
  const config = readConfig(env);
  const { db, close } = connect(config.databaseUrl);
  try {
    const auth = betterAuth({ ...authOptions(config, db), plugins: [testUtils()] });
    const { internalAdapter, test: helpers } = await auth.$context;
    // A guest named by email is signed in again as the same person.
    const found = await internalAdapter.findUserByEmail(email);
    const user = found?.user ?? (await helpers.saveUser(helpers.createUser({ email, name: "E2E Guest" })));
    const cookies = (await helpers.getCookies({ userId: user.id, domain })) as TestCookie[];
    return { email, cookies };
  } finally {
    await close();
  }
}
