// Base (GaugeTilesPanel) is intentionally NOT exported — use curried variants ONLY.
export { createGaugeTilesPanel, SlopeTilesPanel } from "./GaugeTilesPanel";
import type { Component } from "solid-js";
import { type GaugeTilesPanelDataProps as GaugePanelProps, createGaugeTilesPanel as createPanel } from "./GaugeTilesPanel";
/** A gauge with a tile above and below it, under a page-neutral name (2026-12-21). */
export const GaugePanel: Component<GaugePanelProps> = createPanel({});
export type { GaugeTilesPanelDataProps } from "./GaugeTilesPanel";
