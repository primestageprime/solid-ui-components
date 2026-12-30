// ============================================
// AssetCard — Composite (Depth 3)
// Tags: shows:card, shows:money, shows:count, does:drag, does:toggle, does:edit, data:scalar, role:container
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only). Composes ShrinkFixedCard (Depth 2),
// MarkedSlider and Toggle (Depth 1), and AssetDetails (Depth 2, this folder).
//
// ONE ASSET ON THE CAPEX BUILDER, ported from Thorcasting's
// `assetCardTile.tsx`. The face is a ShrinkFixedCard:
//
//   [Title                     ⬤]   the title and an in-use switch
//   Quantity, Mar 2027              the month the page edits at
//   ┃ ◀ 2   ━━━ ▶ +2 (100%)          payroll's vertical dial on whole units
//   4 · $48k                        quantity and total, faint
//
// The dial's left arrow is the units in use the month before (`prior`,
// fixed); the thumb is the units from the month on. A drag moves the figures
// on the card and commits once, on release (`onQuantity`). An off card has no
// thumb. More (the card's own button) opens `details`, when given: the page
// passes an <AssetDetails> wired to its card.
//
// THE TOTAL IS THE PAGE'S. `totalOf` gives it for the quantity on the dial, so
// it follows a drag; null while the page waits for one, and the card shows "—".
// Money is integer cents through the caller's `format`. The page owns every figure; the card holds only the
// figure mid-drag and the slider's measured height.
// ============================================
import type { Component } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { ShrinkFixedCard } from "../FixedCard";
import { SpreadRow, ViewportColumn } from "../Layout";
import { createMarkedSlider } from "../MarkedSlider";
import { TextLabel, TextSublabel } from "../Text";
import { TruthToggle } from "../Toggle";

/** U+2212, the minus sign SUI's dials print. */
const MINUS = "−";

/** The dial's top: room above the larger figure, in steps of 5, never below 10. */
export const assetQuantityTopOf = (quantity: number): number =>
	Math.max(10, Math.ceil((quantity + 1) / 5) * 5);

/** The change beside the dial: "+2", or "+2\n(67%)" against a prior; null when none. */
export const assetQuantityDiffOf = (
	prior: number,
	quantity: number,
): string | null => {
	if (prior === quantity) return null;
	const delta = quantity - prior;
	const raw = `${delta > 0 ? "+" : MINUS}${Math.abs(delta)}`;
	if (prior === 0) return raw;
	const percent = Math.round((Math.abs(delta) / Math.abs(prior)) * 100);
	return `${raw}\n(${percent === 0 ? "<1" : percent}%)`;
};

/** What stands for a total the page does not have yet. */
const NO_TOTAL = "—";
const QUANTITY_HINT =
	"The left arrow is what was in use before the month; drag the right one to set the units from that month on";

/** Payroll's dial, on whole units. */
const WholeUnitSlider = createMarkedSlider({ snap: 1 });

export interface AssetCardProps {
	/** The card's title ("1. Excavator"). */
	readonly title: string;
	/** What the pointer reveals on the title (how the asset lands). */
	readonly titleHint?: string;
	/** The asset's name, for the controls' names. */
	readonly name: string;
	/** In this scenario. Off: no thumb. */
	readonly inUse: boolean;
	/** The month the card edits at, already worded ("Mar 2027"). */
	readonly monthLabel: string;
	/** Units from the month on, and the month before (the fixed left arrow). */
	readonly quantity: number;
	readonly prior: number;
	/** The unit cost, in cents. */
	readonly priceCents: number;
	/** The total for a quantity, in cents; null while the page has none. */
	readonly totalOf: (quantity: number) => number | null;
	/** How a total reads on the card ("$48k"). */
	readonly format: (cents: number) => string;
	/** How the figures read on the pointer ("$48,000.00"); `format` when absent. */
	readonly formatExact?: (cents: number) => string;
	/** What the pointer reveals on "Quantity, <month>": how the dial reads. */
	readonly quantityHint?: string;
	readonly onInUse: (on: boolean) => void;
	/** A committed quantity: once per released drag or key step. */
	readonly onQuantity: (quantity: number) => void;
	/** What More opens. Absent: More shows only when the face is clipped. */
	readonly details?: JSX.Element;
}

/** One asset: title, in-use switch, the quantity dial and the total. */
export const AssetCard: Component<AssetCardProps> = (props) => {
	/** The value mid-drag; null between gestures. */
	const [dragging, setDragging] = createSignal<number | null>(null);
	/** The slider's measured box: it is drawn at the height it is given. */
	const [height, setHeight] = createSignal<number | undefined>(undefined);
	const quantity = (): number => dragging() ?? props.quantity;
	/** The scale reads committed figures only, so it holds still under a drag. */
	const top = (): number =>
		assetQuantityTopOf(Math.max(props.prior, props.quantity));
	const total = (): number | null => props.totalOf(quantity());
	const totalText = (): string => {
		const cents = total();
		return cents === null ? NO_TOTAL : props.format(cents);
	};
	const totalHint = (): string => {
		const cents = total();
		const exact = props.formatExact ?? props.format;
		return cents === null
			? "Waiting on the engine"
			: `${exact(props.priceCents)} × ${quantity()} = ${exact(cents)}`;
	};
	const commit = (q: number): void => {
		setDragging(null);
		if (q !== props.quantity) props.onQuantity(q);
	};
	return (
		<ShrinkFixedCard
			title={props.title}
			{...(props.details === undefined ? {} : { detail: props.details })}
		>
			<ViewportColumn>
				<SpreadRow>
					<TextLabel title={props.titleHint ?? props.title}>
						{props.title}
					</TextLabel>
					<TruthToggle
						checked={props.inUse}
						aria-label={`Use ${props.name}`}
						title={
							props.inUse ? "In this scenario" : "Off: not in this scenario"
						}
						onCheckedChange={(on: boolean) => props.onInUse(on)}
					/>
				</SpreadRow>
				<TextSublabel title={props.quantityHint ?? QUANTITY_HINT}>
					Quantity, {props.monthLabel}
				</TextSublabel>
				<WholeUnitSlider
					domain={[0, top()]}
					range={[0, top()]}
					prior={props.prior}
					value={props.inUse ? quantity() : null}
					height={height()}
					onMeasure={setHeight}
					priorLabel={props.prior === quantity() ? null : String(props.prior)}
					deltaLabel={
						props.inUse ? assetQuantityDiffOf(props.prior, quantity()) : null
					}
					label={`${props.name} quantity from ${props.monthLabel}`}
					valueText={`${quantity()} in use, ${props.prior} before`}
					onChange={setDragging}
					onChangeEnd={commit}
				/>
				<TextSublabel title={totalHint()}>
					{quantity()} · {totalText()}
				</TextSublabel>
			</ViewportColumn>
		</ShrinkFixedCard>
	);
};
