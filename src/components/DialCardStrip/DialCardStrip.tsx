// ============================================
// DialCardStrip — Composite (Depth 3, zero CSS)
// Tags: shows:panel, shows:axis, does:reveal, does:animate, data:list, role:section
// Composes FillScrollXBox + DialCardStripRow + DialCardSlotBox + DialScale
// (Depth 2) + SlideReveal.
//
// A HIDDEN CARD LEAVES NO GAP: the row has no gap, and each card's 12px
// before it is inside its own SlideReveal (`DialCardSlotBox`), so the space
// slides shut with the card.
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
// ONE TIMER: the strip keeps one cancellable step timer. Every act that
// changes the open or the rolled card clears it (and `busy`) first, so a
// late step of an older act cannot undo a newer one. The roll-out step lasts
// until the last of the open card's columns has slid in (`SlideReveal`
// `order`, `openStaggerMs`): 180ms + 60ms + the last column's wait, never
// less than `STRIP_STEP_MS`.
//
// IT FILLS ITS PARENT'S HEIGHT (the approved payroll prototype, version 82):
// no card has a fixed height, the dials take the spare height, and the
// strip scrolls sideways, never down. Every card shares one name-row height
// (`view.nameLines`, from `namesOf`, MEASURED: nameFit.ts), and the axis on
// the left starts and ends where the dials do (stripRows.ts).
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
	createEffect,
	createMemo,
	createSignal,
	Index,
	type JSX,
	onCleanup,
	onMount,
	untrack,
} from "solid-js";
import { DialCardSlotBox, DialCardStripRow, FillScrollXBox } from "../Layout";
import { DialScale } from "../MutationSliders/DialScale";
import { observeSize } from "../../internal/dom/observeSize";
import {
	type NameFit,
	type NameLines,
	nameLinesFor,
} from "../MutationSliders/stripRows";
import { nameFitIn } from "./nameFit";
import { flatMap } from "../../fn";
import { SlideReveal, openStaggerMs } from "../SlideReveal";

/** One step of the open and close sequence, in ms (the prototype's ROLL_MS). */
export const STRIP_STEP_MS = 260;

/** The rest after the last column of an opening card has slid in, in ms. */
const STAGGER_REST_MS = 60;

/** What a card is told about itself. */
export interface DialStripView {
	/** No other card is open: this card shows. */
	readonly shown: boolean;
	/** Its own columns are rolled out (and the axis is zoomed to it). */
	readonly rolled: boolean;
	/** Open this card, or close it when it is the open one. */
	readonly toggle: () => void;
	/**
	 * The name row's lines, the SAME for every card in the strip: pass it to
	 * each `MutationDial`'s `nameLines`, so every dial starts on one line.
	 */
	readonly nameLines: NameLines;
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
	/**
	 * The dials' first-frame height. The strip FILLS the height its parent
	 * gives it: the cards' dials (MutationDial `fill`) take the spare height
	 * and draw at their own measured height, so this is no longer read.
	 * @deprecated Kept so existing call sites compile.
	 */
	height?: number;
	/**
	 * The dials wrap their names to two lines (MutationDial `nameWrap`).
	 * Without `namesOf`, the name rows then take two lines, else one.
	 */
	nameWrap?: boolean;
	/**
	 * Every name a card shows (its own and its columns'). The strip gives
	 * every card two name lines when any name is drawn wider than the name
	 * row (measured in the page with the name's own font, again whenever the
	 * strip's size changes), else one, and hands that to each card as
	 * `view.nameLines` and to the shared axis, so they stay aligned. Before
	 * the strip is laid out (and in jsdom), a name longer than 14 characters
	 * counts as two lines.
	 */
	namesOf?: (card: T) => readonly string[];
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
 *     namesOf={(c) => [c.name, ...c.roles.map((r) => r.name)]}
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
	/** A sequence is running: a press is ignored until it ends. */
	let busy = false;
	/** The ONE pending step. A sequence runs one step at a time. */
	let timer: ReturnType<typeof setTimeout> | undefined;
	let box: HTMLElement | undefined;
	/** Drop the pending step and the busy mark: a newer act takes over. */
	const cancel = (): void => {
		clearTimeout(timer);
		timer = undefined;
		busy = false;
	};
	const after = (ms: number, fn: () => void): void => {
		clearTimeout(timer);
		timer = setTimeout(() => {
			timer = undefined;
			fn();
		}, ms);
	};
	const done = (): void => {
		busy = false;
	};
	onCleanup(cancel);

	/** The roll-out step: until the open card's last column is in. */
	const rollOutMs = (): number =>
		box === undefined
			? STRIP_STEP_MS
			: Math.max(STRIP_STEP_MS, openStaggerMs(box) + STAGGER_REST_MS);

	const close = (then?: () => void): void => {
		cancel();
		busy = true;
		setRolled(null);
		props.onZoom?.(null);
		after(STRIP_STEP_MS, () => {
			setFocus(null);
			after(STRIP_STEP_MS, () => {
				done();
				then?.();
			});
		});
	};

	const open = (id: string): void => {
		cancel();
		busy = true;
		setFocus(id);
		after(STRIP_STEP_MS, () => {
			setRolled(id);
			props.onZoom?.(id);
			after(rollOutMs(), done);
		});
	};

	const toggle = (id: string): void => {
		if (busy) return;
		if (rolled() === id) close();
		else open(id);
	};

	/** A card that leaves the strip while open or rolled closes at once. */
	createEffect(() => {
		const ids = new Set(props.cards.map((c) => c.id));
		const f = untrack(focus);
		const r = untrack(rolled);
		if ((f === null || ids.has(f)) && (r === null || ids.has(r))) return;
		cancel();
		setFocus(null);
		setRolled(null);
		if (r !== null) props.onZoom?.(null);
	});

	/**
	 * The measure of the names (nameFit.ts): the name font and the name row's
	 * room, read once the strip is laid out and again whenever its size
	 * changes. `null` until then (and in jsdom): the length rule decides.
	 */
	const [fit, setFit] = createSignal<NameFit | null>(null);
	const measure = (): void => {
		if (box !== undefined) setFit(nameFitIn(box));
	};
	onMount(() => {
		if (box === undefined) return;
		const frame = requestAnimationFrame(measure);
		const stop = observeSize(box, measure);
		onCleanup(() => {
			cancelAnimationFrame(frame);
			stop();
		});
	});

	/** One name-row height for every card: two lines if any name is drawn
	 *  wider than its row. A memo, so every card reads one value. */
	const nameLines = createMemo((): NameLines => {
		const namesOf = props.namesOf;
		if (namesOf === undefined) return props.nameWrap === true ? 2 : 1;
		return nameLinesFor(
			flatMap((c) => namesOf(c), props.cards),
			fit(),
		);
	});

	const viewOf = (id: Accessor<string>): DialStripView => ({
		get shown() {
			const f = focus();
			return f === null || f === id();
		},
		get rolled() {
			return rolled() === id();
		},
		toggle: () => toggle(id()),
		get nameLines() {
			return nameLines();
		},
	});

	return (
		<FillScrollXBox ref={(el: HTMLElement) => (box = el)}>
			<DialCardStripRow>
				<DialScale
					fill
					nameLines={nameLines()}
					high={props.scale.high}
					mid={props.scale.mid}
					low={props.scale.low}
					height={props.height ?? 0}
				/>
				<Index each={props.cards}>
					{(card) => {
						const view = viewOf(() => card().id);
						const content = untrack(() => props.card(card, view));
						return (
							<SlideReveal when={view.shown}>
								<DialCardSlotBox>{content}</DialCardSlotBox>
							</SlideReveal>
						);
					}}
				</Index>
			</DialCardStripRow>
		</FillScrollXBox>
	);
}
