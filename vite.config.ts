import { resolve } from "node:path";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: { "~": resolve(import.meta.dirname, "./src") },
  },
  plugins: [tanstackStart(), viteReact()],
});
