// The Vite config every page uses: `export default pageConfig(__dirname)` in
// the page's vite.config.ts. TARGET=<folder> builds that folder of the page
// (notebook, needs) into dist-<folder>/, else the prototype into dist/
// (OUT_DIR overrides either).
// Each is one self-contained page to publish as an artifact. Every build
// first reruns the page's SUI searches (search.mjs).
import { existsSync } from "node:fs";
import { defineConfig, mergeConfig, type Plugin, type UserConfig } from "vite";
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

/** portCheck.mjs step 1, on the page's page/ folder: a composition that reads
 *  its store or the kit directly fails the build, from the first draft. */
const PORT = new URL("./portCheck.mjs", import.meta.url).href;
const portableAt = (dir: string): Plugin => ({
  name: "portable-composition",
  async buildStart() {
    const { importFaults } = (await import(/* @vite-ignore */ PORT)) as { importFaults: (dir: string) => string[] };
    const faults = importFaults(dir);
    if (faults.length) this.error(`the page's composition (${dir}) imports more than SUI, solid-js and its own files:\n${faults.join("\n")}`);
  },
});
const portable = (pageDir: string): Plugin => portableAt(`${pageDir}/page`);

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
    plugins: [solidPlugin(), ...(existsSync(`${root}/needs.json`) ? [suiSearch(root)] : []), ...(existsSync(`${pageDir}/page`) ? [portable(pageDir)] : [])],
    build: { outDir: out, emptyOutDir: true, assetsInlineLimit: 100000000, cssCodeSplit: false,
      rollupOptions: { output: { inlineDynamicImports: true } } },
  });
};

/** A page of an app: its composition lives once, in the app's repo, and this
 *  mock-up draws that folder with sample data (skill, step 0). `name` is the
 *  import prefix the harness uses (`<name>/Page`), `appPage` the app checkout's
 *  page folder (an env var such as UI_PAGE lets each machine point at its own).
 *  Aliases, all needed: the page folder; SUI's package name, and its code
 *  entries such as `/phrase`, to this repo's src, so the page draws with SUI
 *  staging; and solid-js to this repo's
 *  copy, since an app checkout may have no node_modules and a second Solid
 *  breaks the page. The harness's tsconfig needs the same in `paths`.
 *  Every build also refuses an app page folder that imports anything but SUI,
 *  solid-js and its own files. */
export const appPageConfig = (pageDir: string, o: { readonly name: string; readonly appPage: string }): UserConfig => {
  const sui = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
  return mergeConfig(pageConfig(pageDir), {
    plugins: [portableAt(o.appPage)],
    resolve: { alias: [
      { find: new RegExp(`^${o.name}/`), replacement: `${o.appPage}/` },
      { find: /^@primestageprime\/solid-ui-components$/, replacement: `${sui}/src/index.ts` },
      { find: /^@primestageprime\/solid-ui-components\/([\w-]+)$/, replacement: `${sui}/src/$1.ts` },
      { find: /^solid-js(\/.*)?$/, replacement: `${sui}/node_modules/solid-js$1` },
    ] },
  });
};
