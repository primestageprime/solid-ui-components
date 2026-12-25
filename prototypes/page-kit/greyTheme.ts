// The prototype's theme: SUI's M3 generator, monochrome scheme on a grey seed
// (Adlai 2026-12-21: fully grey, not tinted; scheme option PENDING SUI CHANGE),
// so components show on a near-neutral ground instead of the lilac of the
// baseline purple seed. Uses SUI's own generator; nothing here is a style.
import { loadTheme } from "../../src/index";
import { generateTheme } from "../../src/themes/m3/generate";
import { M3_THEMES } from "../../src/themes/m3/specs";

import { THEME_OVERRIDES, overridesCss } from "./themeOverrides";

const GREY = "#808080" as const;

export type Mode = "light" | "dark";

/** Load SUI's baseline for the mode, then the grey-seed M3 variables over it
 *  (dark by default: Adlai 16:12 PT). Calling again swaps the mode in place. */
export const loadGreyTheme = (mode: Mode = "dark"): void => {
  const id = mode === "dark" ? "m3-dark" : "m3-light";
  loadTheme(id);
  const base = M3_THEMES.find((t) => t.id === id)!;
  // Drop the file-relative @imports: the baseline is already loaded above.
  const css = generateTheme({ ...base, id: "m3-grey", displayName: "Material 3 (grey seed)", seed: GREY, scheme: "monochrome" })
    .split("\n")
    .filter((l) => !l.startsWith("@import"))
    .join("\n")
    // SUI may (re)load its theme tag after ours; a doubled :root outranks it.
    .replace(":root {", ":root:root {");
  document.getElementById("proto-grey-theme")?.remove();
  const tag = document.createElement("style");
  tag.id = "proto-grey-theme";
  tag.textContent = `${css}\n${overridesCss(THEME_OVERRIDES)}`;
  document.head.append(tag);
  document.documentElement.dataset.bpMode = mode;
};
