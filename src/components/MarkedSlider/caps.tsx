// ============================================
// MarkedSlider range caps — the pressable top and bottom of the range box
// (`onRangeEdge`, owner 2026-12-02). Part of the MarkedSlider Primitive;
// lowercase so it is not a component entry.
//
// SVG, not DOM buttons: a cap's y is decided by the data, and an SVG
// attribute carries it where a DOM node would need an inline style (the same
// reason the delta label is SVG text). Each cap is a `<g role="button">` in
// the tab order: Enter and Space press it, as they press a button. A press
// never starts a drag — MarkedSlider's capture listeners skip any event that
// starts on a cap.
// ============================================
import { For, type Component } from "solid-js";
import { attrValue } from "../../internal/solid-compat";
import { rectCorner } from "../../internal/style/corner";
import { type Box, TRACK_X, VIEW_WIDTH } from "./geometry";

/** The range's two edges, top first, so Tab meets them in reading order. */
export const EDGES = ["max", "min"] as const;
export type RangeEdge = (typeof EDGES)[number];

/** The press target: 30×12, centred on the track at the edge. */
const HIT_HALF_WIDTH = 15;
const HIT_HALF_HEIGHT = 6;
/** The drawn bar: 20px, widened on hover and focus by CSS. */
const BAR_HALF = 10;

/** Whether an event started on a range cap — a press, not a drag. */
export const onCap = (event: Event): boolean =>
	event.target instanceof Element &&
	event.target.closest(".sui-marked-slider__cap") !== null;

export const RangeCaps: Component<{
	/** The range box, on the drawn domain. */
	band: Box;
	/** The slider's label, for each cap's accessible name. */
	label: string;
	/** The drawn height in px — the viewBox is 1:1 with it. */
	height: number;
	onPress: (edge: RangeEdge) => void;
}> = (props) => {
	const yOf = (edge: RangeEdge): number =>
		edge === "max" ? props.band.y : props.band.y + props.band.height;
	return (
		<svg
			class="sui-marked-slider__caps"
			viewBox={`0 0 ${VIEW_WIDTH} ${props.height}`}
			preserveAspectRatio="none"
		>
			<title>{`The range of ${props.label}`}</title>
			<For keyed={false} each={EDGES}>
				{(edge) => (
					// biome-ignore lint/a11y/useSemanticElements: an SVG cap cannot be a <button>; the role and the keys make it one.
					<g
						role="button"
						tabindex={0}
						class="sui-marked-slider__cap"
						data-edge={attrValue(edge())}
						aria-label={`Edit the ${edge()} of ${props.label}`}
						// Kobalte listens on the TRACK, a sibling, but a parent that
						// takes the pointer (a card that selects) must not see it either.
						onPointerDown={(event) => event.stopPropagation()}
						onClick={() => props.onPress(edge())}
						onKeyDown={(event) => {
							if (event.key !== "Enter" && event.key !== " ") return;
							event.preventDefault();
							props.onPress(edge());
						}}
					>
						<title>{`Edit the ${edge()}`}</title>
						<rect
							class="sui-marked-slider__cap-hit"
							x={TRACK_X - HIT_HALF_WIDTH}
							y={yOf(edge()) - HIT_HALF_HEIGHT}
							width={HIT_HALF_WIDTH * 2}
							height={HIT_HALF_HEIGHT * 2}
							{...rectCorner(3)}
						/>
						<path
							class="sui-marked-slider__cap-bar"
							d={`M ${TRACK_X - BAR_HALF} ${yOf(edge())} L ${TRACK_X + BAR_HALF} ${yOf(edge())}`}
						/>
					</g>
				)}
			</For>
		</svg>
	);
};
