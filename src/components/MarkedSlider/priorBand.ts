// ============================================
// The prior band — pure geometry for the MarkedSlider Primitive (Depth 1);
// lowercase so it is not a component entry, and its own file because
// geometry.ts is past its size limit.
//
// PREVIOUS-VALUE BAND (Peter, 2026-12-02): with `priorLine`, a band on the
// track runs from the dashed prior line to the value. Green when the value is
// above the prior, red when below, none when they are equal or there is no
// prior. At the ends of the range the dashed line is hard to compare by eye,
// so the band says the direction in colour. It is the one exception to the
// monochrome drawing. The band is anchored at the prior line and is at least
// `PRIOR_BAND_MIN` tall, so a tiny move still shows.
// ============================================
import { type Domain, yFor } from "./geometry";

/** Half the band's width: 10px, centred on the track. */
export const PRIOR_BAND_HALF = 5;

/** The band's least height, in px. */
export const PRIOR_BAND_MIN = 2;

/** The band's corner radius, in px. */
export const PRIOR_BAND_RADIUS = 2;

/** Which way the value moved from the prior: green up, red down. */
export type PriorBandTone = "raise" | "cut";

/** The band on the track, in canvas units. */
export interface PriorBand {
	readonly y: number;
	readonly height: number;
	readonly tone: PriorBandTone;
}

/**
 * The band from the prior line to the value, or `null` when there is no
 * prior, no value, or no move. Both values are already clamped onto the
 * domain (DialGeometry `clampedOld`, `clampedValue`).
 */
export const priorBandFor = (
	domain: Domain,
	clampedOld: number | null,
	clampedValue: number | null,
	height: number,
): PriorBand | null => {
	if (clampedOld === null || clampedValue === null) return null;
	if (clampedValue === clampedOld) return null;
	const priorY = yFor(domain, clampedOld, height);
	const valueY = yFor(domain, clampedValue, height);
	const span = Math.max(Math.abs(priorY - valueY), PRIOR_BAND_MIN);
	// A higher value is drawn higher: the band rises from the prior line.
	return clampedValue > clampedOld
		? { y: priorY - span, height: span, tone: "raise" }
		: { y: priorY, height: span, tone: "cut" };
};
