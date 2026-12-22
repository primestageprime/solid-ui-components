// The Vite config every page uses: `export default pageConfig(__dirname)` in
// the page's vite.config.ts. TARGET=notebook builds the run notebook into
// dist-notebook/, else the prototype into dist/ (OUT_DIR overrides either).
// Each is one self-contained page to publish as an artifact. Every build
// first reruns the page's SUI searches (search.mjs).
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

export const pageConfig = (pageDir: string): UserConfig => {
  const nb = process.env.TARGET === "notebook";
  const out = process.env.OUT_DIR ?? `${pageDir}/${nb ? "dist-notebook" : "dist"}`;
  return defineConfig({
    root: nb ? `${pageDir}/notebook` : pageDir,
    base: "./",
    plugins: [solidPlugin(), ...(nb ? [] : [suiSearch(pageDir)])],
    build: { outDir: out, emptyOutDir: true, assetsInlineLimit: 100000000, cssCodeSplit: false,
      rollupOptions: { output: { inlineDynamicImports: true } } },
  });
};
