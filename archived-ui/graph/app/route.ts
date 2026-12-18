import { getHostServer } from "@repo/host-backend";

import { graphPageHtml, signInPageHtml } from "../page.built.mjs";

// The demo address: the matches graph for a signed-in guest, and its own sign-in page for anyone else. Once open, the
// page asks the backend.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const guest = await getHostServer().viewer(req.headers);
  return new Response(guest ? graphPageHtml : signInPageHtml, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
