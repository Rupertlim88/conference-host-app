// Each page asks the host app's backend as the person signed in, and a visitor who has not signed in is sent to the sign-in page.
import { getHostServer, type HostCaller } from "@repo/host-backend";
import { TRPCError } from "@trpc/server";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

/** The page to come back to after signing in: only a path on the site itself, else the first page. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  return value;
}

/** The sign-in page, keeping the page the visitor asked for. */
export function signInAddress(path: string): string {
  const next = safeNext(path);
  return next === "/" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(next)}`;
}

/** The guest behind this request, looked up once however many times a page asks. */
const guest = cache(async () => {
  // The request is read first, so a page is never built ahead of a request.
  const request = await headers();
  return getHostServer().viewer(request);
});

/** The guest signed in, or null; for the sign-in page, which a guest does not need. */
export async function signedIn() {
  return guest();
}

/** The site's requests as the guest signed in; a visitor who has not signed in is sent to sign in, coming back to
 *  `path` afterwards. */
export async function siteFor(path: string): Promise<HostCaller["site"]> {
  const viewer = await guest();
  if (!viewer) redirect(signInAddress(path));
  return getHostServer().callerFor(viewer).site;
}

/** The site's not-found page when the backend does not find what the page asked for, or the address is malformed.
 *  Other failures pass through. */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof TRPCError && (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST")) notFound();
    throw error;
  }
}

/** The first value of a query parameter. */
export const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
