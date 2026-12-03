// On the demo, every page of this UI gives way to the matches graph.
import { NextResponse, type NextRequest } from "next/server";

/** The addresses that stay open while the UI is hidden: the graph, and the backend's requests, sign-in among them. */
const staysOpen = (path: string) => path === "/graph" || path.startsWith("/api/");

/** Sends every other address to the graph, unless the setting that shows the UI is on. */
export function graphOnly(request: NextRequest, showUi = process.env.HOST_SHOW_UI === "true") {
  if (showUi || staysOpen(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.redirect(new URL("/graph", request.url));
}
