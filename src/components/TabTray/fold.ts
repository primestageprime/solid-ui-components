// ============================================
// TabTray's fold decision — pure (Depth 0). No Solid, no DOM.
//
// Which main tabs stay on the bar, given the room the tabs have and each
// tab's natural width. The rest go into a "+N" menu at the end of the row.
//
//   • Everything fits → every tab, no menu.
//   • Otherwise the leading tabs that fit beside the menu's reserve.
//   • The open tab always shows: when it would fold, it takes the place of
//     the last tab that fits (so the row keeps its order, open tab last).
//   • No layout at all (every width 0: jsdom, SSR, a hidden parent) → `null`,
//     so the caller keeps every tab rather than folding on no evidence.
// ============================================
import { every, find, map, sum } from "../../fn";

export interface TabTrayFoldInput {
	/** The tabs region's width, px. */
	readonly room: number;
	/** Each main tab's natural width, px, in order. */
	readonly widths: readonly number[];
	/** Width held back for the "+N" trigger, px. */
	readonly reserve: number;
	/** The open tab's index among the main tabs, or -1 (a lead tab is open). */
	readonly active: number;
}

/** Indices of the main tabs to keep on the bar, in bar order, or `null`. */
export function tabTrayVisible(input: TabTrayFoldInput): readonly number[] | null {
	const { room, widths, reserve, active } = input;
	if (widths.length === 0) return [];
	if (every((w: number) => w <= 0, widths)) return null;
	const all = Array.from({ length: widths.length }, (_, i) => i);
	if (sum(widths) <= room) return all;
	const fits = (indices: readonly number[]) =>
		sum(map((i: number) => widths[i] ?? 0, indices)) <= room - reserve;
	const leading = (n: number): readonly number[] => all.slice(0, n);
	const withActive = (n: number): readonly number[] =>
		active < 0 || active < n ? leading(n) : [...leading(n - 1), active];
	// The most tabs that fit with the open one among them (at least the open one).
	const counts = Array.from({ length: widths.length }, (_, i) => widths.length - 1 - i);
	const n = find((c: number) => c >= 1 && fits(withActive(c)), counts) ?? 1;
	return active < 0 && !fits(leading(n)) ? [] : withActive(n);
}

/** Width held back for the "+N" trigger, px. */
export const TAB_TRAY_MORE_RESERVE_PX = 72;
