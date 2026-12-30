import { defineConfig, type Plugin } from "vitest/config";
import solidPlugin from "@solidjs/vite-plugin";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";

// Vite's CSS plugin processes .css files even when ?raw is appended, returning
// an empty module in vitest's jsdom environment. This plugin intercepts raw CSS
// queries by aliasing them to virtual module IDs (base64-encoded, no ".css"
// extension) that the CSS plugin will not touch, then resolves those virtual
// IDs to the actual file contents via readFileSync.
const VIRTUAL_RAW_PREFIX = "\0raw-stylesheet:";

function rawCssPlugin(): Plugin {
  return {
    name: "raw-css",
    enforce: "pre",
    resolveId(source: string, importer?: string) {
      if (/\.css\?raw$/.test(source)) {
        // Resolve relative paths to absolute using the importer's directory,
        // then encode to a virtual ID whose path does NOT end with ".css" so
        // that Vite's CSS plugin does not run its transform on the result.
        const rawPath = source.replace(/\?raw$/, "");
        const absPath = importer
          ? resolve(dirname(importer), rawPath)
          : resolve(rawPath);
        // Use base64 encoding to avoid any extension-based plugin matching.
        const encoded = Buffer.from(absPath).toString("base64");
        return VIRTUAL_RAW_PREFIX + encoded;
      }
    },
    load(id: string) {
      if (id.startsWith(VIRTUAL_RAW_PREFIX)) {
        const encoded = id.slice(VIRTUAL_RAW_PREFIX.length);
        const filePath = Buffer.from(encoded, "base64").toString("utf8");
        try {
          const css = readFileSync(filePath, "utf8");
          return { code: `export default ${JSON.stringify(css)};`, map: null };
        } catch (err) {
          throw new Error(`rawCssPlugin: failed to read "${filePath}": ${(err as Error).message}`);
        }
      }
    },
  };
}

// Vitest config kept separate from vite.config.ts to avoid the build's SSR /
// dts plumbing. Tests run jsdom + the Solid testing-mode JSX transform.
export default defineConfig({
  plugins: [rawCssPlugin(), solidPlugin({ refresh: false, solid: { wrapConditionals: false } })],
  resolve: {
    conditions: ["development", "browser"],
  },
  test: {
    // vmForks, not the default forks pool (2026-12-02). jsdom construction was
    // the dominant cost: the environment bucket is 270s summed across about 462
    // jsdom files. A vm pool builds the environment ONCE PER WORKER and runs
    // each file in a fresh vm context inside it, which takes that bucket to 10s.
    //
    // MEASURED, same tree and same transform-cache state, load 6 to 12:
    //   vmForks   50.9s and 54.6s wall   environment 10s
    //   forks     86.5s wall             environment 270s
    // All 7005 tests pass under both.
    //
    // A FIRST MEASUREMENT SAID THE OPPOSITE and was wrong: vmForks ran first on
    // a COLD transform cache and forks second on a warm one, which showed import
    // at 468s against 126s and made vmForks look 14% slower. If you re-measure,
    // warm the cache first or alternate the order.
    //
    // vmForks and NOT vmThreads: threads share one V8 heap, so every worker's
    // DOM accumulates in it. Forks keep process isolation, which the default
    // pool already gave, so this changes one thing rather than two. Worker count
    // scales with cores, so a 2-core runner holds far less than an 8-core laptop.
    //
    // `isolate` stays on. `--no-isolate` was faster still and broke 24 files on
    // state leaks, which is removing isolation rather than caching it.
    //
    // COVERAGE OPTS BACK OUT: a vm pool cannot run with --coverage, so
    // package.json's `test:coverage` passes `--pool=forks`.
    pool: "vmForks",
    environment: "jsdom",
    globals: true,
    include: [
      "src/**/*.{test,spec}.{ts,tsx}",
      "dev/**/*.{test,spec}.{ts,tsx}",
      "scripts/**/*.{test,spec}.{ts,tsx}",
    ],
    setupFiles: ["./src/test-setup.ts"],
    // Builds catalog.json once before any worker starts: it is generated,
    // not committed, and parallel workers would otherwise race to write it.
    globalSetup: ["./scripts/vitest-global-setup.mjs"],
    // Only produced under `npm run test:coverage`; `npm test` is unaffected.
    // `all` is what makes a module nobody imports appear in the report at 0
    // instead of being omitted — the whole point of the componentsNeverExecuted
    // metric is the files nothing touches.
    //
    // `src/internal/**` was added 2026-08-06. It had been outside every walk:
    // this glob, `render-coverage.mjs` (which filters on `/src/components/`)
    // and `execution-coverage.mjs` downstream of it. The 537 lines of edge
    // routing in `src/internal/dag-svg` — shipped through DagChart,
    // SwimlaneChart and AnimatedSwimlaneChart — therefore had no tests and no
    // number saying so. Adding it here does NOT move `componentsNeverExecuted`:
    // that metric iterates the component entry list and looks each entry up in
    // this report, so extra files in the report are invisible to it. What it
    // buys is the report telling the truth about the directory.
    coverage: {
      provider: "v8",
      include: ["src/components/**/*.{ts,tsx}", "src/internal/**/*.{ts,tsx}"],
      exclude: ["**/*.{test,spec}.{ts,tsx}"],
      all: true,
      reporter: ["text-summary", "json-summary"],
      reportsDirectory: "./coverage",
    },
  },
});
