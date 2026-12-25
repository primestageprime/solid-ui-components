// ============================================
// BandedSeriesChart Curried Variants — Depth 2. The four sizes a consumer imports.
// ============================================
import type { Component } from "solid-js";
import { type BandedSeriesChartDataProps, createBandedSeriesChart } from "./BandedSeriesChart";

/** A sparkline in a tile: no axes, 64px tall, filling its row. */
export const BandedSparkline: Component<BandedSeriesChartDataProps> = createBandedSeriesChart({
	width: 320,
	height: 64,
	axes: false,
	strokeWidth: 1.25,
	fixedHeight: true,
});

/** A readout with axes and grid, drawn at the measured size of its parent (give the parent a height). */
export const BandedDetailChart: Component<BandedSeriesChartDataProps> = createBandedSeriesChart({
	width: 720,
	height: 300,
	axes: true,
	strokeWidth: 1.5,
	fill: true,
});

/** One of a set of small multiples: axes, 180px tall, filling its cell, with the detail chart's text size. */
export const BandedMultipleChart: Component<BandedSeriesChartDataProps> = createBandedSeriesChart({
	width: 480,
	height: 180,
	axes: true,
	strokeWidth: 1.25,
	fixedHeight: true,
});

/** A short chart with axes for a tile that holds more than one (e.g. a call's connect and disconnect ±4h): 140px tall with its title, filling its cell; the title is a small muted caption under the tile heading. */
export const BandedCompactChart: Component<BandedSeriesChartDataProps> = createBandedSeriesChart({
	width: 480,
	height: 140,
	axes: true,
	strokeWidth: 1.25,
	fixedHeight: true,
	titleSize: "sm",
});
