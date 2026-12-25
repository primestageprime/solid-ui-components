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

/** Three panels at shares of the width: a list, its detail, and short facts.
 *  From 900px, one row at 1:2:1. Narrower, `side` keeps a full-height third
 *  and `main` sits over `aside` at 1.618:1. */
export const PanelRegionGrid: Component<RegionGridDataProps> = createRegionGrid(
  { split: "shares" },
);
