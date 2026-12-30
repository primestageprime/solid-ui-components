// ============================================
// M3 theme seed records
// ============================================
// A Material 3 theme is data: a seed colour, a mode and a few named source
// colours. `generate.ts` turns one record into a theme stylesheet, and the
// generated `m3-light.css` / `m3-dark.css` are checked in beside the other
// themes. Change a record here, then regenerate:
//
//   M3_WRITE=1 npx vitest run src/themes/__tests__/m3.test.ts
//
// Without M3_WRITE the same test fails when a checked-in file differs from
// what its record generates, so a hand edit of a generated file cannot land.
// ============================================

import type { Shape } from "./shape";

/** A `#rrggbb` source colour. */
export type Hex = `#${string}`;

/**
 * Source colours for what M3 has no role for. Each is harmonized to the seed
 * (`Blend.harmonize`), as M3 does for custom colours, except the colourblind
 * set, whose hues must stay apart from everything else to do their job.
 */
export interface M3Sources {
  readonly success: Hex;
  readonly warning: Hex;
  /** The "notable value" tone (`--sui-highlight`). */
  readonly highlight: Hex;
  /** The "new at the change date" mark (`--sui-change`). */
  readonly change: Hex;
  /** The heatmap's "sparse" status, between warning and error. */
  readonly sparse: Hex;
  /** `--sui-cb-*`: kept unharmonized, so they stay colourblind-distinct. */
  readonly colorblind: {
    readonly success: Hex;
    readonly danger: Hex;
    readonly warning: Hex;
  };
  /** `--sui-series-1..8`, in order. Hues only; the tone is fitted. */
  readonly series: readonly [Hex, Hex, Hex, Hex, Hex, Hex, Hex, Hex];
}

export interface M3ThemeSpec {
  /** Manifest id, and the file name `<id>.css`. */
  readonly id: string;
  readonly displayName: string;
  readonly mode: "light" | "dark";
  readonly seed: Hex;
  /** The M3 scheme variant. `tonalSpot` (default) tints every role toward
   *  the seed's hue; `neutral` does it faintly, for a near-grey; `fidelity` keeps the seed's own strength, for
   *  a deep or vivid brand colour; `monochrome` makes every role a pure grey whatever the
   *  seed, except the error roles, which stay red. `sources` keep their hues
   *  in both. */
  readonly scheme?: "tonalSpot" | "neutral" | "fidelity" | "monochrome";
  /** Every corner, gap and outline of the theme. */
  readonly shape: Shape;
  /** M3 contrast level: -1 (reduced) to 1 (high); 0 is standard. */
  readonly contrast: number;
  readonly sources: M3Sources;
}

/** One palette of sources for both modes: only the fitted tones differ. */
const SOURCES: M3Sources = {
  success: "#2e7d32",
  warning: "#f9a825",
  highlight: "#00897b",
  change: "#7048c8",
  sparse: "#ef6c00",
  // Okabe-Ito blue, vermilion and orange.
  colorblind: { success: "#0072b2", danger: "#d55e00", warning: "#e69f00" },
  series: [
    "#1e88e5",
    "#ef6c00",
    "#00897b",
    "#d81b60",
    "#7e57c2",
    "#43a047",
    "#c0ca33",
    "#8d6e63",
  ],
};

/** Steel blue (Adlai, 2026-12-28), in place of Material's baseline purple. */
const SEED: Hex = "#2f6690";

/** Soft corners and no hard borders (Adlai, 2026-12-28). A squarer, tighter
 *  look is `{ corner: 4, space: 8, control: 4 }` with the same edges. */
const SOFT: Shape = {
  corner: 20,
  space: 12,
  control: "pill",
  edge: "none",
  tableEdge: "none",
};

export const M3_THEMES: readonly M3ThemeSpec[] = [
  {
    id: "m3-light",
    displayName: "Material 3",
    mode: "light",
    seed: SEED,
    shape: SOFT,
    contrast: 0,
    sources: SOURCES,
  },
  {
    id: "m3-dark",
    displayName: "Material 3 (dark)",
    mode: "dark",
    seed: SEED,
    shape: SOFT,
    contrast: 0,
    sources: SOURCES,
  },
];
