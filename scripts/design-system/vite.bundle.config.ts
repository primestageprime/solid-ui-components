// Browser build of bundle-entry.tsx: one minified IIFE that assigns
// `window.SUI`. build.mjs runs it; nothing else uses it.
import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [solidPlugin()],
  resolve: { conditions: ["solid", "browser"] },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    emptyOutDir: true,
    minify: true,
    cssCodeSplit: false,
    lib: {
      entry: new URL("./bundle-entry.tsx", import.meta.url).pathname,
      name: "SUI",
      formats: ["iife"],
      fileName: () => "bundle.js",
    },
    rollupOptions: { output: { exports: "default" } },
  },
  logLevel: "warn",
});
