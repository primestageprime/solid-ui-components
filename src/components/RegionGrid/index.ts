import type { Component } from "solid-js";
import { type RegionGridDataProps, createRegionGrid } from "./RegionGrid";

export { arrangementAt, createRegionGrid } from "./RegionGrid";
export type {
  RegionArrangement,
  RegionGridDataProps,
  RegionGridOverrides,
  RegionSplit,
} from "./RegionGrid";

/** The default page grid: medium from 900px, wide from 1400px. */
export const RegionGrid: Component<RegionGridDataProps> = createRegionGrid({});

/** The page grid that is wide from 1200px, so that a 1280px window already
 *  shows `side | main | aside` in one row. */
export const EarlyRegionGrid: Component<RegionGridDataProps> = createRegionGrid(
  { wideAt: 1200 },
);

/** Three panels at shares of the width: a list, its detail, and short facts.
 *  From 900px, one row at 1:2:1. Narrower, `side` keeps a full-height third
 *  and `main` sits over `aside` at 1.618:1. */
export const PanelRegionGrid: Component<RegionGridDataProps> = createRegionGrid(
  { split: "shares" },
);
