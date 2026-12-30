// The link between a rule's clauses and the facts of one day: which facts are
// lit now, and who lit them. One link serves one rule and its facts, so two
// rules on a page can't light each other.
import type { Accessor } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { some } from "../../fn";

/** One clause of a rule. `K` names the facts, so a clause can only read a fact that exists. */
export interface RuleClause<K extends string> {
	readonly text: string;
	/** The facts this clause reads. None: the clause has nothing to light. */
	readonly reads: readonly K[];
	/** Whether the day meets the clause; null when the day alone can't say. */
	readonly met: boolean | null;
}

/** One fact of the day. */
export interface DayFact<K extends string> {
	readonly key: K;
	readonly label: string;
	readonly value: string;
}

/** What the page knows of the rule. An item with no rule has a reason to show
 *  in its place, so an empty rule can't pass for one that is met. */
export type Rule<K extends string> =
	| {
			readonly kind: "clauses";
			/** The engine's own verdict for the day; null when it can't say. Never worked out here from the clauses. */
			readonly fires: boolean | null;
			readonly clauses: readonly RuleClause<K>[];
			/** Said under the clauses, e.g. that they are read on an earlier day. */
			readonly note?: string;
	  }
	| { readonly kind: "none"; readonly why: string };

export interface RuleOnDay<K extends string> {
	readonly rule: Rule<K>;
	readonly facts: readonly DayFact<K>[];
}

/** The clauses to draw and to link: none for an item with no rule. */
export const clausesOf = <K extends string>(rule: Rule<K>): readonly RuleClause<K>[] => (rule.kind === "clauses" ? rule.clauses : []);

/** One element's own handle on the link. It can only let go of what it lit. */
export interface Lighter {
	readonly point: () => void;
	readonly unpoint: () => void;
	readonly focus: () => void;
	readonly blur: () => void;
}

export interface Link<K extends string> {
	readonly isLit: (keys: readonly K[]) => boolean;
	readonly lighter: (keys: Accessor<readonly K[]>) => Lighter;
}

interface Held<K extends string> {
	readonly by: symbol;
	readonly keys: Accessor<readonly K[]>;
}

/** The pointer wins over the keyboard's focus while both hold something. */
export const createLink = <K extends string>(): Link<K> => {
	const [pointed, setPointed] = createSignal<Held<K> | null>(null);
	const [focused, setFocused] = createSignal<Held<K> | null>(null);
	const lit = () => (pointed() ?? focused())?.keys() ?? [];
	const unless = (by: symbol) => (held: Held<K> | null) => (held?.by === by ? null : held);
	return {
		isLit: (keys) => some((k) => lit().includes(k), keys),
		lighter: (keys) => {
			const by = Symbol("lighter");
			return {
				point: () => setPointed({ by, keys }),
				unpoint: () => setPointed(unless(by)),
				focus: () => setFocused({ by, keys }),
				blur: () => setFocused(unless(by)),
			};
		},
	};
};
