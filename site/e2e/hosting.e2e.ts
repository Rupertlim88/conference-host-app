import { expect, test } from "@playwright/test";

const HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy": "frame-ancestors 'none'",
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=63072000; includeSubDomains",
};

test("every answer carries the security headers: a page, a redirect, a request and a path not found", async ({ request }) => {
  const answers = [
    await request.get("/sign-in"),
    await request.get("/", { maxRedirects: 0 }),
    await request.get("/api/keep-alive"),
    await request.get("/graph", { maxRedirects: 0 }),
    await request.get("/organiser"),
  ];
  for (const res of answers) {
    const headers = res.headers();
    for (const [name, value] of Object.entries(HEADERS)) expect(headers[name], `${res.url()} ${name}`).toBe(value);
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test("a visitor who has not signed in is sent to the sign-in page, keeping the page asked for", async ({ request }) => {
  for (const [path, next] of [
    ["/", null],
    ["/calendar?day=2027-01-13", "/calendar?day=2027-01-13"],
    ["/sessions/123", "/sessions/123"],
    ["/matches", "/matches"],
  ] as const) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect([303, 307], path).toContain(res.status());
    const to = new URL(res.headers()["location"]!, "http://localhost");
    expect(to.pathname, path).toBe("/sign-in");
    expect(to.searchParams.get("next"), path).toBe(next);
  }
});

test("the sign-in page is the site's own, offering Google sign-in", async ({ page }) => {
  await page.goto("/sign-in?next=%2Fcalendar");
  await expect(page.getByRole("heading", { name: "Sign in to see the programme" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("the matches graph's old address sends the visitor to the demo address, keeping its query", async ({ request }) => {
  const res = await request.get("/graph?error=1", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  const to = new URL(res.headers()["location"]!, "http://localhost");
  expect(`${to.pathname}${to.search}`).toBe("/?error=1");
});

test("only the site's requests are served; the consoles', the attendee app's and the graph's are not", async ({ request }) => {
  for (const path of ["developer.settings", "organiser.papers", "talks.get", "graph.view"]) {
    expect((await request.get(`/api/trpc/${path}`)).status(), path).toBe(404);
  }
  expect((await request.get("/api/trpc/site.conferences")).status()).toBe(401);
});

test("the keep-alive and the tester's requests refuse a call without their secret", async ({ request }) => {
  expect((await request.get("/api/keep-alive")).status()).toBe(401);
  expect((await request.get("/api/keep-alive", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  // Refused without the token, or switched off when no token is set.
  const refused = [401, 503];
  expect(refused).toContain((await request.get("/api/programme-map")).status());
  expect(refused).toContain((await request.get("/api/recommendations?abstract=1")).status());
  expect(refused).toContain((await request.post("/api/test-set", { data: {} })).status());
});
