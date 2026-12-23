// The layout of a profit and loss bar. Pure, in pixels.
//
// Revenue rises above $0, expenses hang below it, and the Profit or Loss slice
// sits on $0. The totals stand at the bar's ends and the mark at the net. The
// caller gives revenue, expenses AND net: this file turns them into heights
// and never works out a figure to print.
import { filter, map, pipe } from "../../fn";

/** The bar's box, top to bottom, and the heights its labels need. */
export interface ProfitLossBox {
	readonly top: number;
	readonly bottom: number;
	/** A slice this tall holds two lines: the word, then the amount. */
	readonly minTwo: number;
	/** A slice this tall holds one line; a thinner one gets a callout beside the bar. */
	readonly minOne: number;
	/** The room above the bar for the revenue total and below it for the expenses total. */
	readonly line: number;
}

/** The three figures, in cents. The page states the net. */
export interface ProfitLossFigures {
	readonly revenueCents: number;
	readonly expenseCents: number;
	readonly netCents: number;
}

export type ProfitLossSegmentKind = "profit" | "loss" | "revenue" | "expense";

/** One stretch of the bar. */
export interface ProfitLossSegment {
	readonly kind: ProfitLossSegmentKind;
	readonly y: number;
	readonly h: number;
	/** The words inside a slice with room for them, one line or two. */
	readonly label: readonly string[] | null;
	/** The words beside the bar, for a slice too thin for a label. */
	readonly callout: string | null;
}

export interface ProfitLossLayout {
	readonly segments: readonly ProfitLossSegment[];
	/** The $0 line's y. */
	readonly zero: number;
	/** The mark at the net: solid at or above $0, hollow below. None with no bar. */
	readonly marker: { readonly y: number; readonly solid: boolean } | null;
	readonly revenueLabel: { readonly text: string; readonly y: number };
	readonly expenseLabel: { readonly text: string; readonly y: number };
}

/** How close the mark may come to a bar end before that end's label steps away, and how far. */
const NEAR = 9;
const NUDGE = 6;
/** A total's baseline from its bar end: above the top, below the bottom. */
const ABOVE = 5;
const BELOW = 14;

type Stretch = readonly [ProfitLossSegmentKind, number, number];

/** The bar's stretches as [kind, from, to] in cents from $0. */
const stretchesOf = (rev: number, exp: number, net: number): readonly Stretch[] => {
	if (net > 0) return [["profit", 0, net], ["revenue", net, rev], ["expense", -exp, 0]];
	if (net < 0) return [["revenue", 0, rev], ["loss", net, 0], ["expense", -exp, net]];
	return [["revenue", 0, rev], ["expense", -exp, 0]];
};

/** Lay the bar out in its box. Revenue or expenses below zero draw as none. */
export const profitLossLayoutOf = (
	figures: ProfitLossFigures,
	format: (cents: number) => string,
	box: ProfitLossBox,
): ProfitLossLayout => {
	const rev = Math.max(0, figures.revenueCents);
	const exp = Math.max(0, figures.expenseCents);
	const net = Math.min(rev, Math.max(-exp, figures.netCents));
	const drawn = rev + exp > 0;
	const middle = (box.top + box.bottom) / 2;
	const barTop = drawn ? box.top + box.line : middle;
	const barBottom = drawn ? box.bottom - box.line : middle;
	const scale = drawn ? (barBottom - barTop) / (rev + exp) : 0;
	const zero = barTop + rev * scale;
	const y = (cents: number): number => zero - cents * scale;

	const segmentOf = ([kind, from, to]: Stretch): ProfitLossSegment => {
		const h = (to - from) * scale;
		const at = { kind, y: y(to), h };
		if (kind === "revenue" || kind === "expense") return { ...at, label: null, callout: null };
		const word = kind === "profit" ? "Profit" : "Loss";
		const amount = format(Math.abs(net));
		if (h >= box.minTwo) return { ...at, label: [word, amount], callout: null };
		if (h >= box.minOne) return { ...at, label: [`${word} ${amount}`], callout: null };
		return { ...at, label: null, callout: `${word} ${amount}` };
	};

	const marker = drawn ? { y: y(net), solid: net >= 0 } : null;
	const nudge = (end: number): number =>
		marker !== null && Math.abs(marker.y - end) < NEAR ? NUDGE : 0;
	return {
		segments: pipe(
			stretchesOf(rev, exp, net),
			filter(([, from, to]: Stretch) => to - from > 0),
			map(segmentOf),
		),
		zero,
		marker,
		revenueLabel: { text: `Revenue ${format(rev)}`, y: barTop - ABOVE - nudge(barTop) },
		expenseLabel: { text: `Expenses ${format(exp)}`, y: barBottom + BELOW + nudge(barBottom) },
	};
};

/** The bar in words, for a screen reader. */
export const profitLossWordsOf = (
	name: string,
	figures: ProfitLossFigures,
	format: (cents: number) => string,
	enabled: boolean,
): string => {
	const net = figures.netCents;
	const netWords = net === 0 ? "break-even" : `${net > 0 ? "profit" : "loss"} ${format(Math.abs(net))}`;
	return `${name}: revenue ${format(figures.revenueCents)}, expenses ${format(figures.expenseCents)}, ${netWords}${enabled ? "" : ", disabled"}`;
};
