import { resolve } from "node:path";

/** Shared by `vite.config.ts` and `vitest.config.ts` so `~` means one thing. */
export const alias = {
  "~": resolve(import.meta.dirname, "./src"),
};
