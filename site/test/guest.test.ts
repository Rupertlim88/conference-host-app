import { describe, expect, test } from "vitest";

import { safeNext, signInAddress } from "@/views/guest";

describe("the page signing in comes back to", () => {
  test("is kept only when it is a path on the site itself", () => {
    expect(safeNext("/conferences/T1?day=2027-01-14")).toBe("/conferences/T1?day=2027-01-14");
    expect(safeNext("/")).toBe("/");
    for (const elsewhere of ["https://evil.example", "//evil.example/x", "/\\evil.example", "javascript:alert(1)", "", "talks/1", undefined, ["/a", "/b"]]) {
      expect(safeNext(elsewhere), String(elsewhere)).toBe("/");
    }
  });

  test("a visitor who has not signed in is sent to the sign-in page with the page they asked for", () => {
    expect(signInAddress("/sessions/S1")).toBe("/sign-in?next=%2Fsessions%2FS1");
    expect(signInAddress("/")).toBe("/sign-in");
  });
});
