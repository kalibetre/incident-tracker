import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { alias } from "./vite.shared.ts";

export default defineConfig({
  resolve: { alias },
  plugins: [tanstackStart(), viteReact()],
});
