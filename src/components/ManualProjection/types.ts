// ManualProjection display types. Every value is display text the consumer
// computed; the pieces only call back with a key.
import type { Tone } from "../../types";

/** One section of the group rail. */
export interface ManualRailSection {
	readonly key: string;
	readonly title: string;
	readonly tone: Tone;
	readonly emptyText: string;
}

/** One group in the rail. */
export interface ManualRailItem {
	readonly key: string;
	/** The key of its section. */
	readonly section: string;
	readonly name: string;
	readonly note: string;
	/** False for a row that only informs: a click does nothing. */
	readonly pickable: boolean;
}

/** One group in the card rail (approved 2026-10-28): the name on top, the
 *  count bottom left, the total bottom right. */
export interface ManualRailCardItem extends ManualRailItem {
	/** e.g. "52 payments". */
	readonly count: string;
	/** The group's total, money-formatted, e.g. "-$146,900". */
	readonly total: string;
	/** A TO REVIEW group's unmatched amount, e.g. "$1,200 unmatched"; drawn in warning ink. */
	readonly unmatched?: string;
}

/** One config group in the payments pane. */
export interface ManualPaneGroup {
	readonly key: string;
	readonly name: string;
	/** Shown when the group has no payments. */
	readonly desc: string;
	readonly count: string;
	readonly total: string;
	/** True starts the group open. */
	readonly expanded: boolean;
	/** True tints the count in warning ink (the unmatched group). */
	readonly warn: boolean;
}

/** One payment in the payments pane. */
export interface ManualPaneRow {
	readonly key: string;
	/** The key of its pane group. */
	readonly group: string;
	/** The payment's day, "YYYY-MM-DD"; drawn by DateCell in UTC. */
	readonly date: string;
	/** @deprecated Not drawn since 2026-10-28 (Peter: "Don't show when they're
	 *  due"). Kept so existing consumers still type-check; remove once none set it. */
	readonly slot?: string;
	readonly amount: string;
	/** Text after the amount, e.g. " of $7,000". */
	readonly of: string;
	/**
	 * The amount's ink by meaning, e.g. success for on time, warning for late
	 * or unmatched. Default "default".
	 */
	readonly tone?: Tone;
}

/** One guess of a suggestion's amount, e.g. "Latest" $7,000. */
export interface ManualSuggestionOption {
	readonly key: string;
	readonly label: string;
	/** Money-formatted, e.g. "$7,000". */
	readonly amount: string;
}

/** A new config the consumer suggests. */
export interface ManualSuggestion {
	readonly key: string;
	readonly title: string;
	readonly amount: string;
	readonly sub: string;
	/** The amount guesses, drawn as chips under the amount. Absent or empty: no chips. */
	readonly options?: readonly ManualSuggestionOption[];
	/** The key of the picked option; that chip is drawn pressed. */
	readonly picked?: string;
	/** Why the card guesses this amount, drawn as a muted line. */
	readonly reason?: string;
}

/** A config of the open group. */
export interface ManualConfig {
	readonly key: string;
	readonly name: string;
	readonly amount: string;
	readonly sub: string;
	/** The edit button's label, e.g. "Edit Retainer". */
	readonly editLabel: string;
	/** The delete button's label, e.g. "Delete Retainer". */
	readonly deleteLabel: string;
}

/** The "review is done" alert. */
export interface ManualDoneNotice {
	readonly title: string;
	readonly text: string;
	/** The button label, e.g. "Next: Summary". */
	readonly next: string;
}

/** One payment the one-off confirm lists. */
export interface ManualOneOffItem {
	readonly id: string;
	readonly payee: string;
	readonly where: string;
	readonly date: string;
	readonly amount: string;
}
