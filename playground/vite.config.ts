import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Alias the vendored fork to its own name, exactly as a real consumer would
    // (a "drag-and-replace" of `react-router`). Order matters: the `/dom`
    // subpath must be listed before the bare-name match.
    alias: [
      {
        find: "@tight/memory-router/dom",
        replacement: r("./router/dom-export.ts"),
      },
      { find: "@tight/memory-router", replacement: r("./router/index.ts") },
    ],
  },
  define: {
    // Build-time globals the source references (see router/lib/context.ts and
    // router/lib/dom/lib.tsx). Vite provides `import.meta.hot` natively.
    __DEV__: "true",
    REACT_ROUTER_VERSION: JSON.stringify("playground"),
  },
});
