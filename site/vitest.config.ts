import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirrors the `@/*` path alias from tsconfig.json.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  // The views are React components; Next compiles them the same way.
  oxc: { jsx: { runtime: "automatic" } },
  test: { include: ["test/**/*.test.ts?(x)"], environment: "node" },
});
