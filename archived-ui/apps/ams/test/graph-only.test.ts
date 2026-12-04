import { NextRequest } from "next/server";
import { describe, expect, test } from "vitest";

import { graphOnly } from "@/shared/graph-only";

const at = (path: string) => new NextRequest(new URL(path, "https://demo.example.org"));
const sentTo = (res: Response) => (res.headers.get("location") ? new URL(res.headers.get("location")!).pathname : null);

describe("on the demo, every page of this UI gives way to the matches graph", () => {
  test("every page, the sign-in page, the icons and the manifest are sent to the graph", () => {
    for (const path of ["/", "/talks/493803", "/schedule", "/sign-in", "/organiser", "/developer", "/icon.svg", "/manifest.webmanifest", "/_next/static/chunks/app.js", "/graph/"]) {
      const res = graphOnly(at(path), false);
      expect([path, res.status, sentTo(res)]).toEqual([path, 307, "/graph"]);
    }
  });

  test("the graph and the backend's requests stay open", () => {
    for (const path of ["/graph", "/api/trpc/graph.view", "/api/auth/sign-in/social", "/api/auth/callback/google", "/api/tester/programme"]) {
      expect([path, sentTo(graphOnly(at(path), false))]).toEqual([path, null]);
    }
  });

  test("with the setting that shows the UI on, every address stays open", () => {
    for (const path of ["/", "/talks/493803", "/sign-in", "/graph"]) expect([path, sentTo(graphOnly(at(path), true))]).toEqual([path, null]);
  });

  test("the setting is off unless it is set", () => {
    const before = process.env.HOST_SHOW_UI;
    delete process.env.HOST_SHOW_UI;
    expect(sentTo(graphOnly(at("/")))).toBe("/graph");
    process.env.HOST_SHOW_UI = "true";
    expect(sentTo(graphOnly(at("/")))).toBe(null);
    if (before === undefined) delete process.env.HOST_SHOW_UI;
    else process.env.HOST_SHOW_UI = before;
  });
});
