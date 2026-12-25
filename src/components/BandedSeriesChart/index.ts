// Barrel — the PUBLIC surface, re-exported from src/index.ts. The base
// component stays internal: consumers import the curried variants, and
// `createBandedSeriesChart` for a size of their own.
export { createBandedSeriesChart } from "./BandedSeriesChart";
export type {
	BandedEnvelopePoint,
	BandedMarker,
	BandedPoint,
	BandedRange,
	BandedSeries,
	BandedSeriesChartDataProps,
	BandedSeriesChartOverrides,
	BandedSeriesChartProps,
	BandedSpan,
} from "./BandedSeriesChart";
export { bandEdgesInside, fitYDomain, pointsWithin } from "./bandedGeometry";
export * from "./variants";
