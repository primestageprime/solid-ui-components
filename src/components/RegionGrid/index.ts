import type { Component } from "solid-js";
import { type RegionGridDataProps, createRegionGrid } from "./RegionGrid";

export { arrangementAt, createRegionGrid } from "./RegionGrid";
export type {
  RegionArrangement,
  RegionGridDataProps,
  RegionGridOverrides,
} from "./RegionGrid";

/** The default page grid: medium from 900px, wide from 1400px. */
export const RegionGrid: Component<RegionGridDataProps> = createRegionGrid({});
