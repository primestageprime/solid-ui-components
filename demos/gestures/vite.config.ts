import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import solidPlugin from "@solidjs/vite-plugin";

// The built page may talk to its own origin only, so no frame can leave the
// browser. Build only: the dev server injects inline scripts.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "connect-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
].join("; ");

const csp: Plugin = {
  name: "demo-csp",
  apply: "build",
  transformIndexHtml: () => [
    { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" },
  ],
};

export default defineConfig({
  root: __dirname,
  plugins: [solidPlugin(), csp],
  resolve: { alias: { "~": resolve(__dirname, "../../src") } },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: { input: [resolve(__dirname, "index.html"), resolve(__dirname, "trainer.html")] },
  },
});
