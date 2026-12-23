// The Vite config every page uses: `export default pageConfig(__dirname)` in
// the page's vite.config.ts. TARGET=<folder> builds that folder of the page
// (notebook, needs) into dist-<folder>/, else the prototype into dist/
// (OUT_DIR overrides either).
// Each is one self-contained page to publish as an artifact. Every build
// first reruns the page's SUI searches (search.mjs).
import { existsSync } from "node:fs";
import { defineConfig, type Plugin, type UserConfig } from "vite";
import solidPlugin from "vite-plugin-solid";

/** search.mjs, loaded by Node at build time (not bundled into this config). */
const SEARCH = new URL("./search.mjs", import.meta.url).href;
const suiSearch = (pageDir: string): Plugin => ({
  name: "sui-search",
  async buildStart() {
    const { prepare, searchPage } = (await import(/* @vite-ignore */ SEARCH)) as {
      prepare: () => string | null;
      searchPage: (dir: string) => { sui: string | null; sections: object };
    };
    const warning = prepare();
    if (warning) this.warn(warning);
    const { sui, sections } = searchPage(pageDir);
    this.info(`searched ${Object.keys(sections).length} section(s) on SUI ${sui}`);
  },
});

/** TARGET names a folder of the page to build instead of the prototype:
 *  "notebook" (the run notebook), or a step's own view such as "needs".
 *  Each folder with a needs.json gets its SUI search rerun first. */
export const pageConfig = (pageDir: string): UserConfig => {
  const target = process.env.TARGET;
  const root = target ? `${pageDir}/${target}` : pageDir;
  const out = process.env.OUT_DIR ?? `${pageDir}/${target ? `dist-${target}` : "dist"}`;
  return defineConfig({
    root,
    base: "./",
    plugins: [solidPlugin(), ...(existsSync(`${root}/needs.json`) ? [suiSearch(root)] : [])],
    build: { outDir: out, emptyOutDir: true, assetsInlineLimit: 100000000, cssCodeSplit: false,
      rollupOptions: { output: { inlineDynamicImports: true } } },
  });
};
