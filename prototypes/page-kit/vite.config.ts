import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";
// TARGET=prototype (default) builds the page into dist/; TARGET=notebook the
// run notebook into dist-notebook/. Each is one self-contained page to publish
// as an artifact (index.html plus its assets).
const nb = process.env.TARGET === "notebook";
export default defineConfig({
  root: nb ? `${__dirname}/notebook` : __dirname,
  base: "./",
  plugins: [solidPlugin()],
  build: { outDir: `${__dirname}/${nb ? "dist-notebook" : "dist"}`, emptyOutDir: true, assetsInlineLimit: 100000000, cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } } },
});
