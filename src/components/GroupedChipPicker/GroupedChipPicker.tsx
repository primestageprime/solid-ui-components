// ============================================
// GroupedChipPicker — Composite (Depth 2), zero CSS.
// Tags: shows:chip, shows:count, does:multi-select, does:toggle, data:grouped, role:control
// Composes NarrowStack + WrapRow + ClusterRow + SmallGhostButton (`active`,
// `aria-pressed`) + TextSublabel.
//
// A two-tier quick-select over grouped items: a row of GROUP chips, then one
// labelled row of MEMBER chips for each selected group, in group order. The
// groups only FILTER which member chips show; the picked members are their own
// state, so dropping a group hides its chips but keeps its picks. A group chip
// shows how many of its members are picked (`label (n/total)`) while it is
// selected or has any picked. Fully controlled: the caller owns both lists.
// ============================================
import { For, Show, createMemo } from "solid-js";
import type { Component } from "solid-js";
import { SmallGhostButton } from "../Button/variants";
import { ClusterRow, NarrowStack, WrapRow } from "../Layout/variants";
import { TextSublabel } from "../Text/variants";
import { filter, length, some } from "../../fn";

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
	/** Keys of the selected groups; each gets a row of its members. */
	selectedGroups: readonly string[];
	/** Values of the picked members, across every group. */
	selectedMembers: readonly string[];
	/** A press on a group chip: show or hide that group's member chips. */
	onGroupToggle: (key: string) => void;
	/** A press on a member chip: pick or drop that member. */
	onMemberToggle: (value: string) => void;
	/** Accessible name of the group row. Default "Groups". */
	groupsLabel?: string;
	/** Shown in place of the member rows while no group is selected. */
	emptyHint?: string;
}

const has = (xs: readonly string[], x: string): boolean => some((y: string) => y === x, xs);
const memberLabel = (m: GroupedChipMember): string => m.label ?? m.value;

export const GroupedChipPicker: Component<GroupedChipPickerProps> = (props) => {
	const picked = (g: GroupedChipGroup): number =>
		length(filter((m: GroupedChipMember) => has(props.selectedMembers, m.value), g.members));
	const isSelected = (key: string): boolean => has(props.selectedGroups, key);
	const rows = createMemo(() => filter((g: GroupedChipGroup) => isSelected(g.key), props.groups));
	return (
		<NarrowStack>
			<WrapRow role="group" aria-label={props.groupsLabel ?? "Groups"}>
				<For each={props.groups}>
					{(g) => (
						<SmallGhostButton
							active={isSelected(g.key)}
							aria-pressed={isSelected(g.key)}
							onClick={() => props.onGroupToggle(g.key)}
						>
							{isSelected(g.key) || picked(g) > 0 ? `${g.label} (${picked(g)}/${g.members.length})` : g.label}
						</SmallGhostButton>
					)}
				</For>
			</WrapRow>
			<Show
				when={rows().length > 0}
				fallback={<Show when={props.emptyHint}>{(h) => <TextSublabel>{h()}</TextSublabel>}</Show>}
			>
				<For each={rows()}>
					{(g) => (
						<ClusterRow>
							<TextSublabel>{g.label}</TextSublabel>
							<WrapRow role="group" aria-label={`${g.label} members`}>
								<For each={g.members}>
									{(m) => (
										<SmallGhostButton
											active={has(props.selectedMembers, m.value)}
											aria-pressed={has(props.selectedMembers, m.value)}
											onClick={() => props.onMemberToggle(m.value)}
										>
											{memberLabel(m)}
										</SmallGhostButton>
									)}
								</For>
							</WrapRow>
						</ClusterRow>
					)}
				</For>
			</Show>
		</NarrowStack>
	);
};
