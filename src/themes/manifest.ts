import defaultCss from "./default.css?raw";
import hudCss from "./hud.css?raw";
import bronzeCss from "./bronze.css?raw";
import bronzeDarkCss from "./bronze-dark.css?raw";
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

export const THEMES = {
  default: {
    id: "default",
    displayName: "Default",
    mode: "dark",
    css: defaultCss,
  },
  hud: { id: "hud", displayName: "HUD", mode: "dark", css: hudCss },
  bronze: {
    id: "bronze",
    displayName: "Bronze",
    mode: "light",
    css: bronzeCss,
  },
  "bronze-dark": {
    id: "bronze-dark",
    displayName: "Bronze (dark)",
    mode: "dark",
    css: bronzeDarkCss,
  },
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
  // Copied from SUI main (roundtuit #620); the generator stays there.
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
