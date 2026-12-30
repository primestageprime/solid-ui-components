// Server-render build for scripts/design-system/previews.tsx.
// build.mjs runs it; nothing else uses it. Output goes to a temp dir.
import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [
    solidPlugin({ ssr: true, solid: { generate: "ssr", hydratable: false } }),
  ],
  // Component CSS imports carry no markup; bundle.css supplies the styles.
  css: { modules: false },
  ssr: { noExternal: true, resolve: { conditions: ["solid", "node"] } },
  resolve: { conditions: ["solid", "node"] },
  build: {
    ssr: true,
    emptyOutDir: true,
    minify: false,
    rolldownOptions: { output: { format: "es" } },
  },
  logLevel: "warn",
});
