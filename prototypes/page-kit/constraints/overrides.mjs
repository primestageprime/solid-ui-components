// Prints every override of every view, with what held, what holds now and why:
// `node prototypes/page-kit/constraints/overrides.mjs`. The constraints are
// TypeScript, so this bundles primestage/index.ts with esbuild (from Vite) first.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("./primestage/index.ts", import.meta.url));
const out = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
const mod = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
console.log(mod.overridesAsText() || "No overrides.");
