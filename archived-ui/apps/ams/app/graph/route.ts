import { getHostServer } from "@repo/host-backend";
import { graphPageHtml, signInPageHtml } from "@repo/matches-graph";

// The matches graph's page for signed-in guests, and its own sign-in page for anyone else. Once open, it asks the backend.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const guest = await getHostServer().viewer(req.headers);
  return new Response(guest ? graphPageHtml : signInPageHtml, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
