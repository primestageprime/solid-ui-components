// Browser build of bundle-entry.tsx: one minified IIFE that assigns
// `window.SUI`. bundle.mjs runs it and passes the export list as a JSON
// file in SUI_BUNDLE_EXPORTS; nothing else uses it.
const exportsFile = process.env.SUI_BUNDLE_EXPORTS;
if (!exportsFile) throw new Error("SUI_BUNDLE_EXPORTS is not set.");
const EXPORTS = readFileSync(exportsFile, "utf8");
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [solidPlugin()],
  resolve: { conditions: ["solid", "browser"] },
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    __SUI_EXPORTS__: EXPORTS,
  },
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
    rolldownOptions: { output: { exports: "default" } },
  },
  logLevel: "warn",
});
