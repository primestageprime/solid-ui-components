// ============================================
// bandedGeometry — the pure part of BandedSeriesChart: which y domain fits
// the series inside the x window, which band edges fall inside it, and the
// stretch of a series drawn in colour (`pointsWithin`).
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
 * The y domain that fits every finite point whose x lies in `xDomain` and
 * every finite level in `levels` (a band's edges: folded into the scale so
 * their rules always sit on the plot, as Sparkline folds its goal and
 * floor), padded by 8% of the spread. A flat series gets ±10% of its value
 * (or ±1 at zero) so it draws as a line through the middle, not along an
 * edge. Nothing finite to fit gives [0, 1].
 */
export function fitYDomain(
	series: readonly (readonly BandedPoint[])[],
	xDomain: readonly [number, number],
	levels: readonly number[] = [],
): [number, number] {
	const [x0, x1] = xDomain[0] <= xDomain[1] ? xDomain : [xDomain[1], xDomain[0]];
	let lo = Number.POSITIVE_INFINITY;
	let hi = Number.NEGATIVE_INFINITY;
	for (const v of levels) {
		if (!Number.isFinite(v)) continue;
		if (v < lo) lo = v;
		if (v > hi) hi = v;
	}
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

/**
 * The stretch of a series inside [from, to], cut exactly at the edges: where
 * a segment crosses an edge, a point is interpolated on it, so the cut line
 * meets its muted remainder without a gap or an overhang. A NaN on either
 * side of an edge leaves that edge uncut (the line is broken there anyway).
 * Points are taken in x order, as drawn.
 */
export function pointsWithin(
	points: readonly BandedPoint[],
	from: number,
	to: number,
): BandedPoint[] {
	const [lo, hi] = from <= to ? [from, to] : [to, from];
	const out: BandedPoint[] = [];
	const cut = (a: BandedPoint, b: BandedPoint, x: number) => {
		if (!Number.isFinite(a.y) || !Number.isFinite(b.y) || a.x === b.x) return;
		out.push({ x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) });
	};
	for (let i = 0; i < points.length; i++) {
		const p = points[i];
		const prev = points[i - 1];
		if (prev) {
			for (const edge of prev.x <= p.x ? [lo, hi] : [hi, lo]) {
				const crosses = (prev.x < edge && p.x > edge) || (prev.x > edge && p.x < edge);
				if (crosses) cut(prev, p, edge);
			}
		}
		if (p.x >= lo && p.x <= hi) out.push(p);
	}
	return out;
}
