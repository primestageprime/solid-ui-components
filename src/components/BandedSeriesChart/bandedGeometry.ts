// ============================================
// bandedGeometry — the pure part of BandedSeriesChart: which y domain fits
// the series inside the x window, and which band edges fall inside it.
// No Solid, no DOM; the tests print these.
// ============================================
import { filter } from "../../fn";

/** One sample. A NaN `y` is a gap: the line breaks there. */
export interface BandedPoint {
	x: number;
	y: number;
}

/** A horizontal band of normal values (the "expected" range). */
export interface BandedRange {
	min: number;
	max: number;
}

/** One x of an envelope: the lowest and highest value there (across several series, or within one bucket). */
export interface BandedEnvelopePoint {
	x: number;
	lo: number;
	hi: number;
}

/** The fraction of the data's spread added above and below it. */
const Y_PAD = 0.08;

/**
 * The y domain that fits every finite point whose x lies in `xDomain`,
 * padded by 8% of the spread. A flat series gets ±10% of its value (or ±1
 * at zero) so it draws as a line through the middle, not along an edge.
 * No finite point in the window gives [0, 1].
 */
export function fitYDomain(
	series: readonly (readonly BandedPoint[])[],
	xDomain: readonly [number, number],
): [number, number] {
	const [x0, x1] = xDomain[0] <= xDomain[1] ? xDomain : [xDomain[1], xDomain[0]];
	let lo = Number.POSITIVE_INFINITY;
	let hi = Number.NEGATIVE_INFINITY;
	for (const points of series) {
		for (const p of points) {
			if (!Number.isFinite(p.y) || p.x < x0 || p.x > x1) continue;
			if (p.y < lo) lo = p.y;
			if (p.y > hi) hi = p.y;
		}
	}
	if (!Number.isFinite(lo)) return [0, 1];
	const spread = hi - lo || Math.max(Math.abs(hi) * 0.1, 1);
	const pad = hi === lo ? spread : spread * Y_PAD;
	return [lo - pad, hi + pad];
}

/** The band's edges that lie strictly inside the y domain, where a dashed rule is drawn. */
export function bandEdgesInside(
	band: BandedRange,
	yDomain: readonly [number, number],
): number[] {
	const [lo, hi] = yDomain;
	return filter((v) => v > lo && v < hi, [band.min, band.max]);
}
