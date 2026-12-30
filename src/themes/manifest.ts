import defaultCss from "./default.css?raw";
import hudCss from "./hud.css?raw";
import colorblindCss from "./colorblind.css?raw";
import m3LightCss from "./m3-light.css?raw";
import m3LightAliasCss from "./m3-light-alias.css?raw";
import m3DarkCss from "./m3-dark.css?raw";
import m3DarkAliasCss from "./m3-dark-alias.css?raw";

export interface ThemeEntry {
  readonly id: string;
  readonly displayName: string;
  readonly mode: "light" | "dark";
  readonly css: string;
}

/**
 * The one list of themes, for every app (Adlai, 2026-12-24: "offer the same
 * themes across all of our apps"). An app's theme picker offers these entries,
 * all of them, by `displayName` and `mode`, and keeps no list of its own. So a
 * theme added here appears in each app at its next SUI bump, and a theme
 * removed here leaves each app.
 */
/** The m3 series hues rest grey here; the alias sheet states them under the colour opt-in. */
const withoutSeries = (css: string): string =>
  css.replace(/^\s*--sui-series-\d:[^;]*;\n/gm, "");

export const THEMES = {
  default: {
    id: "default",
    displayName: "Default",
    mode: "dark",
    css: defaultCss,
  },
  hud: { id: "hud", displayName: "HUD", mode: "dark", css: hudCss },
  colorblind: {
    id: "colorblind",
    displayName: "Colorblind-safe",
    mode: "dark",
    css: colorblindCss,
  },
  // Generated from seed records (m3/specs.ts); see m3/generate.ts.
  "m3-light": {
    id: "m3-light",
    displayName: "Material 3",
    mode: "light",
    // plus the tokens the components on this line read (m3-light-alias.css)
    css: `${withoutSeries(m3LightCss)}\n${m3LightAliasCss}`,
  },
  "m3-dark": {
    id: "m3-dark",
    displayName: "Material 3 (dark)",
    mode: "dark",
    css: `${withoutSeries(m3DarkCss)}\n${m3DarkAliasCss}`,
  },
} as const satisfies Record<string, ThemeEntry>;

export type ThemeId = keyof typeof THEMES;
