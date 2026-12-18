// The matches graph's old address sends old links and bookmarks to the demo address, keeping their query.
export function GET(req: Request) {
  const to = new URL(req.url);
  to.pathname = "/";
  return Response.redirect(to, 308);
}
