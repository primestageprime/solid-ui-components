import defaultCss from "./default.css?raw";
import hudCss from "./hud.css?raw";
import planningCss from "./planning.css?raw";
import colorblindCss from "./colorblind.css?raw";
import m3LightCss from "./m3-light.css?raw";
import m3DarkCss from "./m3-dark.css?raw";

export interface ThemeEntry {
  readonly id: string;
  readonly displayName: string;
  readonly mode: "light" | "dark";
  readonly css: string;
}

/**
 * Every theme SUI has. An app keeps no list of its own (Adlai, 2026-12-24:
 * "offer the same themes across all of our apps"): its theme choice offers
 * `STOCK_THEMES` (stock.ts), the three that every app shares (Peter,
 * 2026-12-30). A theme added here reaches that choice only when it is added
 * there too.
 */
export const THEMES = {
  default: {
    id: "default",
    displayName: "Default",
    mode: "dark",
    css: defaultCss,
  },
  hud: { id: "hud", displayName: "HUD", mode: "dark", css: hudCss },
  planning: {
    id: "planning",
    displayName: "Planning",
    mode: "dark",
    css: planningCss,
  },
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
    css: m3LightCss,
  },
  "m3-dark": {
    id: "m3-dark",
    displayName: "Material 3 (dark)",
    mode: "dark",
    css: m3DarkCss,
  },
} as const satisfies Record<string, ThemeEntry>;

export type ThemeId = keyof typeof THEMES;
