import { expect, test } from "@playwright/test";

test("the demo address is sent with the security headers, and with no-store", async ({ request }) => {
  const res = await request.get("/");
  expect(res.status()).toBe(200);
  const headers = res.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["strict-transport-security"]).toBe("max-age=63072000; includeSubDomains");
  expect(headers["cache-control"]).toBe("no-store");
});

test("every answer carries the security headers: a request, a redirect and a path not found", async ({ request }) => {
  const answers = [
    await request.get("/api/keep-alive"),
    await request.get("/graph", { maxRedirects: 0 }),
    await request.get("/organiser"),
  ];
  for (const res of answers) {
    const headers = res.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["strict-transport-security"]).toBe("max-age=63072000; includeSubDomains");
  }
});

test("a visitor who has not signed in gets the graph's own sign-in page at the demo address", async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("the graph's old address sends the visitor to the demo address, keeping its query", async ({ request }) => {
  const res = await request.get("/graph?error=1", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  const to = new URL(res.headers()["location"]!, "http://localhost");
  expect(`${to.pathname}${to.search}`).toBe("/?error=1");
});

test("no UI page is served: an old UI address is not found", async ({ request }) => {
  for (const path of ["/sign-in", "/talks/1", "/organiser", "/developer", "/schedule"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
  }
});

test("the consoles' and the attendee app's requests are not served", async ({ request }) => {
  for (const path of ["developer.settings", "organiser.papers", "talks.get"]) {
    expect((await request.get(`/api/trpc/${path}`)).status(), path).toBe(404);
  }
});

test("the keep-alive and the tester's requests refuse a call without their secret", async ({ request }) => {
  expect((await request.get("/api/keep-alive")).status()).toBe(401);
  expect((await request.get("/api/keep-alive", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  expect((await request.get("/api/programme-map")).status()).toBe(401);
  expect((await request.get("/api/recommendations?abstract=1")).status()).toBe(401);
  expect((await request.post("/api/test-set", { data: {} })).status()).toBe(401);
});
