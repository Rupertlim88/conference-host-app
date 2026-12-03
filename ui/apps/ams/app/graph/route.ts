import { getHostServer } from "@repo/host-backend";
import { graphPageHtml } from "@repo/matches-graph";

// The matches graph's page, for signed-in guests only: anyone else is sent to sign in. Once open, it asks the backend.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const guest = await getHostServer().viewer(req.headers);
  if (!guest) return Response.redirect(new URL("/sign-in", req.url), 303);
  return new Response(graphPageHtml, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
