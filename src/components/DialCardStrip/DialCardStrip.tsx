// ============================================
// DialCardStrip — Composite (Depth 3, zero CSS)
// Tags: shows:panel, shows:axis, does:reveal, does:animate, data:list, role:section
// Composes FillScrollXBox + DialCardStripRow + DialScale (Depth 2) + SlideReveal.
//
// A strip of dial cards that never wraps, with the shared scale's figures at
// its left (the approved payroll prototype, owner 2026-12-02). ONE CARD IS
// OPEN AT A TIME, in two steps so nothing snaps:
//   OPEN:  the other cards slide out (`shown`), then the open card's own
//          columns roll out and the shared axis zooms to it (`rolled`).
//   CLOSE: the columns roll in and the axis zooms back, then the other
//          cards slide back in.
// A press during a step is ignored.
//
// WHAT IT OWNS: the sequence and the slide. WHAT IT DOES NOT OWN: a card's
// content. The consumer draws each card (`card`), given whether the card's
// columns are rolled out and a `toggle` for its roll-out button; it wraps
// each column it rolls in a `SlideReveal when={view.rolled}`. The axis is the
// consumer's too: `onZoom` names the card whose columns are rolled out (or
// `null`), and the consumer hands the dials and `scale` the domain for it —
// MarkedSlider glides its drawing to the new domain.
// ============================================
import {
	type Accessor,
	createSignal,
	Index,
	type JSX,
	onCleanup,
	untrack,
} from "solid-js";
import { DialCardStripRow, FillScrollXBox } from "../Layout";
import { DialScale } from "../MutationSliders/DialScale";
import { SlideReveal } from "../SlideReveal";

/** One step of the open and close sequence, in ms (the prototype's ROLL_MS). */
export const STRIP_STEP_MS = 260;

/** What a card is told about itself. */
export interface DialStripView {
	/** No other card is open: this card shows. */
	readonly shown: boolean;
	/** Its own columns are rolled out (and the axis is zoomed to it). */
	readonly rolled: boolean;
	/** Open this card, or close it when it is the open one. */
	readonly toggle: () => void;
}

export interface DialCardStripProps<T extends { readonly id: string }> {
	/** The cards, in reading order. */
	cards: readonly T[];
	/**
	 * One card's content, given the card as an ACCESSOR and its view. Called
	 * once per place in the strip, so a card is not rebuilt when its data
	 * changes (a drag would lose its pointer): read `card()` inside.
	 */
	card: (card: Accessor<T>, view: DialStripView) => JSX.Element;
	/** The scale's figures beside the strip, for the axis in view. */
	scale: { readonly high: string; readonly mid?: string; readonly low: string };
	/** The dials' height — the one the `MutationDial`s draw at. */
	height: number;
	/** The dials wrap their names to two lines (MutationDial `nameWrap`). */
	nameWrap?: boolean;
	/** The card whose columns roll out, or `null` as they roll in. */
	onZoom?: (id: string | null) => void;
}

/**
 * A no-wrap strip of dial cards, one open at a time.
 *
 * @example
 *   <DialCardStrip
 *     cards={cards()}
 *     scale={{ high: "$80k", mid: "$60k", low: "$40k" }}
 *     height={264}
 *     onZoom={setZoomed}
 *     card={(card, view) => <RoleCard card={card()} view={view} />}
 *   />
 */
export function DialCardStrip<T extends { readonly id: string }>(
	props: DialCardStripProps<T>,
): JSX.Element {
	/** The card whose neighbours are slid out, or `null`. */
	const [focus, setFocus] = createSignal<string | null>(null);
	/** The card whose own columns are rolled out, or `null`. */
	const [rolled, setRolled] = createSignal<string | null>(null);
	let busy = false;
	const timers = new Set<ReturnType<typeof setTimeout>>();
	const after = (fn: () => void): void => {
		const timer = setTimeout(() => {
			timers.delete(timer);
			fn();
		}, STRIP_STEP_MS);
		timers.add(timer);
	};
	onCleanup(() => timers.forEach(clearTimeout));

	const toggle = (id: string): void => {
		if (busy) return;
		busy = true;
		if (rolled() === id) {
			setRolled(null);
			props.onZoom?.(null);
			after(() => {
				setFocus(null);
				after(() => {
					busy = false;
				});
			});
			return;
		}
		setFocus(id);
		after(() => {
			setRolled(id);
			props.onZoom?.(id);
			after(() => {
				busy = false;
			});
		});
	};

	const viewOf = (id: Accessor<string>): DialStripView => ({
		get shown() {
			const f = focus();
			return f === null || f === id();
		},
		get rolled() {
			return rolled() === id();
		},
		toggle: () => toggle(id()),
	});

	return (
		<FillScrollXBox>
			<DialCardStripRow>
				<DialScale
					high={props.scale.high}
					mid={props.scale.mid}
					low={props.scale.low}
					height={props.height}
					nameWrap={props.nameWrap}
				/>
				<Index each={props.cards}>
					{(card) => {
						const view = viewOf(() => card().id);
						const content = untrack(() => props.card(card, view));
						return <SlideReveal when={view.shown}>{content}</SlideReveal>;
					}}
				</Index>
			</DialCardStripRow>
		</FillScrollXBox>
	);
}
