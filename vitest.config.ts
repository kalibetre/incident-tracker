import { defineConfig } from "vitest/config";

import { alias } from "./vite.shared.ts";

export default defineConfig({
  resolve: { alias },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Each test file owns its own SQLite file, so files may run in parallel.
    fileParallelism: true,
  },
});
