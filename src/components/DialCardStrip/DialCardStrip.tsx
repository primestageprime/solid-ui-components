// ============================================
// DialCardStrip — Composite (Depth 3, zero CSS)
// Tags: shows:panel, shows:axis, does:reveal, does:animate, data:list, role:section
// Composes FillScrollXBox + DialCardStripRow + DialCardSlotBox + DialScale
// (Depth 2) + SlideReveal + Tooltip + SideCountButton.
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
// SIDE COUNT STRIPS (owner 2026-12-03): while a card is open, the cards
// before it and after it are hidden. A thin strip on each side shows how
// many (removed cards count: they still show), and a press on it closes the
// open card, but only once the card is fully open; a press during a step is
// ignored. After the close, keyboard focus moves to the card's own toggle
// (its `[aria-expanded]` control), scrolled into view. Each strip is in a
// `SlideReveal`, so it is inert and hidden while there is nothing on its
// side, and grows and shrinks with the cards; it keeps its last count while
// it shrinks, so the number never flashes to 0. Words: `sideLabel`.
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
import { trackedEffect, attrValue, onMount } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { For, type Accessor, createMemo, type Component, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DialCardSlotBox, DialCardStripRow, FillScrollXBox } from "../Layout";
import { type ButtonDataProps, SideCountButton } from "../Button";
import { Tooltip } from "../Tooltip";
import { DialScale } from "../MutationSliders/DialScale";
import { observeSize } from "../../internal/dom/observeSize";
import {
	type NameFit,
	type NameLines,
	nameLinesFor,
} from "../MutationSliders/stripRows";
import { nameFitIn } from "./nameFit";
import { findIndex, flatMap, map } from "../../fn";
import { SlideReveal, openStaggerMs } from "../SlideReveal";

/** One step of the open and close sequence, in ms (the prototype's ROLL_MS). */
export const STRIP_STEP_MS = 260;

/** The rest after the last column of an opening card has slid in, in ms. */
const STAGGER_REST_MS = 60;

/** A side of the open card: the cards before it, or the cards after it. */
export type DialStripSide = "before" | "after";

/** The English words for a side count strip (`sideLabel`'s default). */
export const defaultSideLabel = (count: number, side: DialStripSide): string =>
	`${count} ${count === 1 ? "card" : "cards"} ${side} this group. Click to close the group.`;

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
	/**
	 * The words of a side count strip, its hover text and its accessible
	 * name: the number of hidden cards on that side. Default: English
	 * (`defaultSideLabel`), "3 cards before this group. Click to close the
	 * group."
	 */
	sideLabel?: (count: number, side: DialStripSide) => string;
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

	/** Close the open card from a side strip: only when it is fully open.
	 *  Then hand keyboard focus to its own toggle, in view. */
	const closeFromSide = (): void => {
		const id = focus();
		if (busy || id === null || rolled() !== id) return;
		close(() => {
			const toggle = box
				?.querySelector(`[data-strip-card="${CSS.escape(id)}"]`)
				?.querySelector<HTMLElement>("[aria-expanded]");
			toggle?.focus({ preventScroll: true });
			if (typeof toggle?.scrollIntoView === "function")
				toggle.scrollIntoView({ block: "nearest", inline: "nearest" });
		});
	};

	/** The place of the open card in `cards`, or -1. */
	const focusIndex = createMemo((): number => {
		const f = focus();
		return f === null ? -1 : findIndex((c) => c.id === f, props.cards);
	});
	/** How many cards are hidden on one side of the open card. */
	const countOf = (side: DialStripSide): number => {
		const i = focusIndex();
		if (i < 0) return 0;
		return side === "before" ? i : props.cards.length - i - 1;
	};

	/** One side count strip. It keeps its last count while it shrinks. */
	const sideStrip = (side: DialStripSide): JSX.Element => {
		const [last, setLast] = createSignal(0);
		trackedEffect(() => {
			const n = countOf(side);
			if (n > 0) setLast(n);
		});
		const label = (): string =>
			(props.sideLabel ?? defaultSideLabel)(last(), side);
		const Trigger: Component<ButtonDataProps> = (p) => (
			<SideCountButton
				{...p}
				aria-label={attrValue(label())}
				data-strip-side={attrValue(side)}
				onClick={(e: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
					if (typeof p.onClick === "function") p.onClick(e);
					closeFromSide();
				}}
			/>
		);
		return (
			<SlideReveal when={countOf(side) > 0}>
				<DialCardSlotBox>
					<Tooltip content={label} triggerAs={Trigger}>
						{String(last())}
					</Tooltip>
				</DialCardSlotBox>
			</SlideReveal>
		);
	};

	/** A card that leaves the strip while open or rolled closes at once. */
	trackedEffect(() => {
		const ids = new Set(map((c) => c.id, props.cards));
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
		<FillScrollXBox ref={ownedRef((el: HTMLElement) => (box = el))}>
			<DialCardStripRow>
				<DialScale
					fill
					nameLines={nameLines()}
					high={props.scale.high}
					mid={props.scale.mid}
					low={props.scale.low}
					height={props.height ?? 0}
				/>
				{sideStrip("before")}
				<For keyed={false} each={props.cards}>
					{(card) => {
						const view = viewOf(() => card().id);
						const content = untrack(() => props.card(card, view));
						return (
							<SlideReveal when={view.shown}>
								<DialCardSlotBox data-strip-card={attrValue(card().id)}>
									{content}
								</DialCardSlotBox>
							</SlideReveal>
						);
					}}
				</For>
				{sideStrip("after")}
			</DialCardStripRow>
		</FillScrollXBox>
	);
}
