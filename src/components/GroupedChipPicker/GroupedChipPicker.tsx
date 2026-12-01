// ============================================
// GroupedChipPicker — Composite (Depth 2), zero CSS.
// Tags: shows:chip, shows:count, shows:tabs, does:multi-select, does:toggle, data:grouped, role:control
// Composes NarrowStack + WrapRow + SmallButton (`tone="accent"` while picked,
// `aria-pressed`) + TextSublabel.
//
// A two-tier quick-select over grouped items: a row of GROUP chips, then ONE
// wrapping row of the MEMBER chips of every selected group, in group order.
// The groups only FILTER which member chips show; the picked members are
// their own state, so dropping a group hides its chips but keeps its picks. A
// group chip shows how many of its members are picked (`label (n/total)`)
// while it is selected or has any picked. A member whose label also names a
// member of another group carries its group's label (`THC · FID`), so the one
// row never shows two chips that read the same. A picked chip is filled with
// the accent; an unpicked one is a bordered chip. Fully controlled: the
// caller owns both lists.
//
// `single`: the group row is a tab list. The caller keeps ONE key in
// `selectedGroups` and a group press opens that tab. Every tab shows its
// count, and the member row names no group, since only one group shows.
// ============================================
import { For, Show, createMemo } from "solid-js";
import type { Component } from "solid-js";
import { SmallButton } from "../Button/variants";
import { NarrowStack, WrapRow } from "../Layout/variants";
import { TextSublabel } from "../Text/variants";
import { filter, flatMap, groupBy, length, map, some } from "../../fn";

/** One pickable member of a group. `label` falls back to `value`. */
export interface GroupedChipMember {
	value: string;
	label?: string;
}

/** A group of members, shown as one chip in the top row. */
export interface GroupedChipGroup {
	key: string;
	label: string;
	members: readonly GroupedChipMember[];
}

export interface GroupedChipPickerProps {
	groups: readonly GroupedChipGroup[];
	/** Keys of the selected groups; their members share one row. */
	selectedGroups: readonly string[];
	/** Values of the picked members, across every group. */
	selectedMembers: readonly string[];
	/** A press on a group chip: show or hide that group's member chips. */
	onGroupToggle: (key: string) => void;
	/** A press on a member chip: pick or drop that member. */
	onMemberToggle: (value: string) => void;
	/** Accessible name of the group row. Default "Groups". */
	groupsLabel?: string;
	/** Accessible name of the member row. Default "Members". */
	membersLabel?: string;
	/** Shown in place of the member row while no group is selected. */
	emptyHint?: string;
	/** The group row is a tab list: one group open at a time, every tab counted, member labels unsuffixed. */
	single?: boolean;
}

const has = (xs: readonly string[], x: string): boolean => some((y: string) => y === x, xs);
const memberLabel = (m: GroupedChipMember): string => m.label ?? m.value;

/** A member chip as drawn: its value, and its label with the group named when the label repeats across groups. */
interface MemberChip {
	value: string;
	text: string;
}

/** The member chips of the selected groups, in group order. A label shared with a member of ANY other group names its group, so a chip reads the same whichever groups are shown. */
const memberChips = (
	groups: readonly GroupedChipGroup[],
	selected: readonly string[],
	single: boolean,
): MemberChip[] => {
	const all = flatMap((g: GroupedChipGroup) => map((m: GroupedChipMember) => ({ g, m }), g.members), groups);
	const groupsOf = groupBy(({ m }: { m: GroupedChipMember }) => memberLabel(m), all);
	const repeats = (label: string): boolean =>
		new Set(map(({ g }: { g: GroupedChipGroup }) => g.key, groupsOf.get(label) ?? [])).size > 1;
	return map(
		({ g, m }: { g: GroupedChipGroup; m: GroupedChipMember }) => ({
			value: m.value,
			text: !single && repeats(memberLabel(m)) ? `${memberLabel(m)} · ${g.label}` : memberLabel(m),
		}),
		filter(({ g }: { g: GroupedChipGroup }) => has(selected, g.key), all),
	);
};

export const GroupedChipPicker: Component<GroupedChipPickerProps> = (props) => {
	const picked = (g: GroupedChipGroup): number =>
		length(filter((m: GroupedChipMember) => has(props.selectedMembers, m.value), g.members));
	const isSelected = (key: string): boolean => has(props.selectedGroups, key);
	const chips = createMemo(() => memberChips(props.groups, props.selectedGroups, props.single ?? false));
	const counted = (g: GroupedChipGroup): boolean => props.single || isSelected(g.key) || picked(g) > 0;
	return (
		<NarrowStack>
			<WrapRow role={props.single ? "tablist" : "group"} aria-label={props.groupsLabel ?? "Groups"}>
				<For each={props.groups}>
					{(g) => (
						<SmallButton
							tone={isSelected(g.key) ? "accent" : undefined}
							role={props.single ? "tab" : undefined}
							aria-selected={props.single ? isSelected(g.key) : undefined}
							aria-pressed={props.single ? undefined : isSelected(g.key)}
							onClick={() => props.onGroupToggle(g.key)}
						>
							{counted(g) ? `${g.label} (${picked(g)}/${g.members.length})` : g.label}
						</SmallButton>
					)}
				</For>
			</WrapRow>
			<Show
				when={chips().length > 0}
				fallback={<Show when={props.emptyHint}>{(h) => <TextSublabel>{h()}</TextSublabel>}</Show>}
			>
				<WrapRow role="group" aria-label={props.membersLabel ?? "Members"}>
					<For each={chips()}>
						{(c) => (
							<SmallButton
								tone={has(props.selectedMembers, c.value) ? "accent" : undefined}
								aria-pressed={has(props.selectedMembers, c.value)}
								onClick={() => props.onMemberToggle(c.value)}
							>
								{c.text}
							</SmallButton>
						)}
					</For>
				</WrapRow>
			</Show>
		</NarrowStack>
	);
};
