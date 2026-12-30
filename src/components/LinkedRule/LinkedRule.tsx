// ============================================
// LinkedRule — Composite (Depth 4, zero CSS)
// Tags: shows:text, shows:table, does:hover, does:view, data:pair, role:section
// A rule beside the day it is read on, as two halves that light each other.
// The rule marks each clause met or not, next to what the day is, so it says
// why without a hover (Adlai, 2026-12-24: picked over a sentence and a plain
// checklist). The halves can sit in different panels: createLinkedRule returns
// both, bound to one private link, so a page can't pair a rule with another
// rule's facts.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Accessor, type Component, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DD, DRow, DT, DTable } from "../../components/DataList";
import { Icon } from "../../components/Icon";
import { TightClusterRow, TightStack } from "../../components/Layout";
import { MutedBody, TextBody } from "../../components/Text";
import { filter, join, map, pipe, some } from "../../fn";
import { type Link, type RuleClause, type RuleOnDay, clausesOf, createLink } from "./link";
import { LinkedText } from "./LinkedText";

interface HalfProps<K extends string> {
	readonly on: RuleOnDay<K>;
	readonly link: Link<K>;
}

type Verdict = "yes" | "no" | "unknown";
const verdictOf = (met: boolean | null): Verdict => (met === null ? "unknown" : met ? "yes" : "no");
const FIRES = { yes: "Fires on this day", no: "Doesn't fire on this day", unknown: "The day alone can't tell" } as const;
const MARK = {
	yes: { icon: "check", label: "met", tone: "muted" },
	no: { icon: "error", label: "not met", tone: "danger" },
	unknown: { icon: "info", label: "can't tell", tone: "warning" },
} as const;

const Mark: Component<{ readonly met: boolean | null }> = (props) => {
	const mark = () => MARK[verdictOf(props.met)];
	return (
		<TextBody tone={mark().tone}>
			<Icon name={mark().icon} size="xs" aria-label={attrValue(mark().label)} />
		</TextBody>
	);
};

const RuleHalf = <K extends string>(props: HalfProps<K>): JSX.Element => {
	const dayIs = (clause: RuleClause<K>) =>
		pipe(
			props.on.facts,
			filter((f) => clause.reads.includes(f.key)),
			map((f) => f.value),
			join(", "),
		);
	const none = () => (props.on.rule.kind === "none" ? props.on.rule : null);
	const read = () => (props.on.rule.kind === "clauses" ? props.on.rule : null);
	return (
		<>
			<Show when={none()}>{(n) => <MutedBody>{n().why}</MutedBody>}</Show>
			<Show when={read()}>
				{(r) => (
					<TightStack>
						<TextBody>{FIRES[verdictOf(r().fires)]}</TextBody>
						<DTable>
							<For each={r().clauses}>
								{(clause) => (
									<DRow>
										<DT>
											<TightClusterRow>
												<Mark met={clause.met} />
												<TextBody>
													<LinkedText link={props.link} keys={clause.reads}>
														{clause.text}
													</LinkedText>
												</TextBody>
											</TightClusterRow>
										</DT>
										<DD>{dayIs(clause)}</DD>
									</DRow>
								)}
							</For>
						</DTable>
						<Show when={r().note}>{(note) => <MutedBody>{note()}</MutedBody>}</Show>
					</TightStack>
				)}
			</Show>
		</>
	);
};

/** A fact the rule reads carries the cue; the rest are plain. */
const FactsHalf = <K extends string>(props: HalfProps<K>): JSX.Element => {
	const linkedKeys = (key: K): readonly K[] => (some((c) => c.reads.includes(key), clausesOf(props.on.rule)) ? [key] : []);
	return (
		<DTable>
			<For each={props.on.facts}>
				{(fact) => (
					<DRow class={props.link.isLit(linkedKeys(fact.key)) ? "linked-row--lit" : ""}>
						<DT>
							<LinkedText link={props.link} keys={linkedKeys(fact.key)}>
								{fact.label}
							</LinkedText>
						</DT>
						<DD>{fact.value}</DD>
					</DRow>
				)}
			</For>
		</DTable>
	);
};

/** The two halves of one rule on one day. Place each where the page wants it. */
export const createLinkedRule = <K extends string>(on: Accessor<RuleOnDay<K>>): { readonly Rule: Component; readonly Facts: Component } => {
	const link = createLink<K>();
	return {
		Rule: () => <RuleHalf on={on()} link={link} />,
		Facts: () => <FactsHalf on={on()} link={link} />,
	};
};
