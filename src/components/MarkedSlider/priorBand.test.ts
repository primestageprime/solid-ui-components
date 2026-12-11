// @vitest-environment node
// ============================================
// The prior band (Peter, 2026-12-02): a band on the track from the dashed
// prior line to the value — green up, red down, none when equal or with no
// prior. Pure, so every case prints as a row.
// ============================================
import { describe, expect, it } from "vitest";
import { type Domain, TRACK_TOP, trackBottomOf, yFor } from "./geometry";
import { PRIOR_BAND_HALF, PRIOR_BAND_MIN, priorBandFor } from "./priorBand";

const DOMAIN: Domain = [40_000, 160_000];
const H = 300;

describe("priorBandFor", () => {
	it("is green from the prior line UP to a higher value", () => {
		const band = priorBandFor(DOMAIN, 70_000, 100_000, H);
		expect(band).toEqual({
			y: yFor(DOMAIN, 100_000, H),
			height: yFor(DOMAIN, 70_000, H) - yFor(DOMAIN, 100_000, H),
			tone: "raise",
		});
	});

	it("is red from the prior line DOWN to a lower value", () => {
		const band = priorBandFor(DOMAIN, 100_000, 70_000, H);
		expect(band).toEqual({
			y: yFor(DOMAIN, 100_000, H),
			height: yFor(DOMAIN, 70_000, H) - yFor(DOMAIN, 100_000, H),
			tone: "cut",
		});
	});

	it("is absent when the value equals the prior", () => {
		expect(priorBandFor(DOMAIN, 70_000, 70_000, H)).toBeNull();
	});

	it("is absent with no prior (a new entity) or no value (a removal)", () => {
		expect(priorBandFor(DOMAIN, null, 70_000, H)).toBeNull();
		expect(priorBandFor(DOMAIN, 70_000, null, H)).toBeNull();
	});

	it("runs from the BOTTOM end when the prior sits there", () => {
		const band = priorBandFor(DOMAIN, 40_000, 70_000, H);
		expect(band?.tone).toBe("raise");
		expect((band?.y ?? 0) + (band?.height ?? 0)).toBe(trackBottomOf(H));
	});

	it("runs from the TOP end when the prior sits there", () => {
		const band = priorBandFor(DOMAIN, 160_000, 130_000, H);
		expect(band?.tone).toBe("cut");
		expect(band?.y).toBe(TRACK_TOP);
	});

	it("is at least PRIOR_BAND_MIN tall, so a tiny move still shows", () => {
		const band = priorBandFor(DOMAIN, 70_000, 70_001, H);
		expect(band?.height).toBe(PRIOR_BAND_MIN);
		expect(band?.tone).toBe("raise");
	});

	it("is 10px wide, centred on the track", () => {
		expect(PRIOR_BAND_HALF * 2).toBe(10);
	});
});
