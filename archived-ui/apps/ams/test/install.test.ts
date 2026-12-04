import { existsSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "vitest";

import { manifest, metadata } from "@/shared/app";

test("an iPhone that adds the app to its Home Screen opens it full screen, under the app's short name", () => {
  expect(metadata.appleWebApp).toMatchObject({ capable: true, title: "Isobar 2027" });
});

test("the installed app has a square picture icon for phones, beside its drawn one", () => {
  const icons = manifest().icons ?? [];
  expect(icons).toContainEqual({ src: "/apple-icon.png", sizes: "180x180", type: "image/png" });
  expect(existsSync(join(import.meta.dirname, "../app/apple-icon.png"))).toBe(true);
  expect(manifest().display).toBe("standalone");
});
