// @vitest-environment node
// ============================================
// MarkedSlider — WHERE A PRESS SETS THE VALUE (owner, prototype v173,
// 2026-12-03): only the dial, about 36px: the range box and the thumb to its
// right. A press 26px left or right of the dial's centre line sets nothing,
// so in a strip card it falls through to the card (select for grouping).
//
// Kobalte sets a value only from a press on its Track (and drags the Thumb);
// both are placed by MarkedSlider.css. jsdom does no layout, so this reads
// the two boxes out of the stylesheet, relative to the track's centre line.
// ============================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BAND_HALF } from "./geometry";

const css = readFileSync(
	join(dirname(fileURLToPath(import.meta.url)), "MarkedSlider.css"),
	"utf8",
);

const px = (name: string): number => {
	const found = css.match(new RegExp(`--sui-marked-slider-${name}: (\\d+)px`));
	if (found?.[1] === undefined)
		throw new Error(`no --sui-marked-slider-${name}`);
	return Number(found[1]);
};

/** The drag surface (the Kobalte Track): centred on the line. */
const grip = px("grip-width");
const track = { left: -grip / 2, right: grip / 2 };
/** The thumb: from 1px right of the line, `thumb-width` wide (MarkedSlider.css). */
const thumb = { left: 1, right: 1 + px("thumb-width") };
const span = {
	left: Math.min(track.left, thumb.left),
	right: Math.max(track.right, thumb.right),
};

describe("the press area of a dial", () => {
	it("places the thumb from 1px right of the track's centre line", () => {
		expect(css).toMatch(
			/\.sui-marked-slider__thumb \{[^}]*left: calc\(var\(--sui-marked-slider-grip-width\) \/ 2 \+ 1px\);[^}]*width: var\(--sui-marked-slider-thumb-width\);/,
		);
	});

	it("covers the range box and the thumb to its right", () => {
		expect(span.left).toBeLessThanOrEqual(-BAND_HALF);
		expect(span.right).toBeGreaterThanOrEqual(BAND_HALF);
		expect(span.right - span.left).toBeLessThanOrEqual(36);
	});

	it("sets nothing for a press 26px left or right of the centre line", () => {
		expect(-26).toBeLessThan(span.left);
		expect(26).toBeGreaterThan(span.right);
	});
});
