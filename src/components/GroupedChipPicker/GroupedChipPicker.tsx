// ============================================
// GroupedChipPicker — Composite (Depth 2), zero CSS.
// Tags: shows:chip, shows:count, shows:tabs, does:multi-select, does:toggle, data:grouped, role:control
// Composes NarrowStack + ClusterRow + WrapRow + SmallButton (`tone="accent"` while picked,
// `aria-pressed`) + Tabs + Icon + SmallCheckbox + TextSublabel.
//
// A two-tier quick-select over grouped items: a row of GROUP chips, then ONE
// wrapping row of the MEMBER chips of every selected group, in group order.
// The groups only FILTER which member chips show; the picked members are
// their own state, so dropping a group hides its chips but keeps its picks. A
// group chip always shows how many of its members are picked
// (`label (n/total)`, tabular figures), so selecting it, or picking one of its
// members, does not change its width. A member whose label also names a
// member of another group carries its group's label (`THC · FID`), so the one
// row never shows two chips that read the same. A picked chip is filled with
// the accent; an unpicked one is a bordered chip. Fully controlled: the
// caller owns both lists.
//
// `single`: the group row is SUI's `Tabs` (underline; tabs that don't fit
// fold into its ⋮ menu, labels and counts included; a tab with nothing
// picked is muted, and its chevron follows the label). The member row sits in
// a `TabPanelSurface` joined to the strip. The caller keeps at
// most ONE key in `selectedGroups`; a press on a tab reports its key, so the
// caller opens it, or closes it when it is the open one (an empty
// `selectedGroups` shows no member row). Every tab shows its count and a
// chevron that turns while it is open, and the member row names no group,
// since only one group shows.
//
// `mutedMembers`: dimmed member chips (e.g. metrics with no data): outlined
// while picked, muted while not, and named "label, <mutedLabel>".
//
// `sections`: no group row and no open group. Every group is its own
// section: a heading with its box (given `onMembersSet`), its label and its
// count, then its member chips, unsuffixed. A first row holds the box over
// every member and the total count. For a picker in a sheet or another
// tall, narrow box, where a vertical list beats a row of tabs. It ignores
// `selectedGroups`, `onGroupToggle`, `single` and `emptyHint`.
//
// `onMembersSet`: a tri-state `SmallCheckbox` starts each row. The group
// row's box covers every member; the member row's box covers the members it
// shows. Ticked = all picked (a press drops them), dash = some, empty = none
// (a press picks them all). One fixed-size box, so a press never shifts the
// row.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { For, Show, createMemo, type Component } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import { createButton } from "../Button/Button";
import { SmallButton } from "../Button/variants";
import { SmallCheckbox } from "../Checkbox/variants";
import { Icon } from "../Icon/Icon";
import { ClusterRow, NarrowStack, WrapRow } from "../Layout/variants";
import { TabPanelSurface } from "../Surface/variants";
import { Tabs } from "../Tabs/Tabs";

/** No wrapper: the member row as it is, outside `single` mode. */
const Fragment = (props: { children?: JSX.Element }): JSX.Element => <>{props.children}</>;
import { TextSublabel } from "../Text/variants";
import { filter, find, flatMap, groupBy, length, map, some } from "../../fn";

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
	/** The group row is a tab list: at most one group open, every tab counted, member labels unsuffixed. A press on the open tab reports its key, to close it. */
	single?: boolean;
	/** Pick (`picked: true`) or drop every member in `values` at once. Given, a tri-state box starts each row. */
	onMembersSet?: (values: readonly string[], picked: boolean) => void;
	/** Members to dim, e.g. metrics with no data: outlined while picked, muted while not. */
	mutedMembers?: readonly string[];
	/** Why a dimmed member is dim, added to its accessible name. Default "no data". */
	mutedLabel?: string;
	/** Every group as its own section, heading then chips, with no group row. For a sheet or another tall, narrow box. */
	sections?: boolean;
	/** With `sections`: the label of the first row, the one over every member. Default "All". */
	allLabel?: string;
}

/** A group chip. Its count changes in place, so every figure takes the same width. */
const GroupButton = createButton({ size: "sm", style: { "font-variant-numeric": "tabular-nums" } });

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

/** A member chip's tone: filled while picked, outlined while picked but dimmed, muted while dimmed and not picked. */
const memberTone = (picked: boolean, muted: boolean): "accent" | "outline" | "muted" | undefined =>
	picked ? (muted ? "outline" : "accent") : muted ? "muted" : undefined;

/** A tri-state box over `values`: ticked when every one is picked, mixed when some are; a press picks all, or drops all when every one is picked. */
const BulkBox: Component<{
	values: readonly string[];
	picked: readonly string[];
	what: string;
	onSet: (values: readonly string[], picked: boolean) => void;
}> = (props) => {
	const n = (): number => length(filter((v: string) => has(props.picked, v), props.values));
	const full = (): boolean => props.values.length > 0 && n() === props.values.length;
	return (
		<SmallCheckbox
			checked={full()}
			indeterminate={n() > 0 && !full()}
			aria-label={`${full() ? "Deselect" : "Select"} every ${props.what}`}
			title={`${full() ? "Deselect" : "Select"} every ${props.what}`}
			// No preventDefault: a cancelled checkbox click makes the browser restore
			// the pre-click checked and indeterminate after the handlers run, which
			// left a box that was mixed showing a dash after it went full.
			// onChange runs after the native toggle; full() is still the state before
			// the press, and the new state then sets checked and indeterminate.
			onChange={() => props.onSet(props.values, !full())}
		/>
	);
};

/** One member chip: filled while picked, dimmed per `mutedMembers`, its press reported. */
const MemberButton: Component<{ chip: MemberChip; props: GroupedChipPickerProps }> = (p) => {
	const picked = (): boolean => has(p.props.selectedMembers, p.chip.value);
	const muted = (): boolean => has(p.props.mutedMembers ?? [], p.chip.value);
	return (
		<SmallButton
			tone={memberTone(picked(), muted())}
			aria-pressed={attrValue(picked())}
			aria-label={attrValue(muted() ? `${p.chip.text}, ${p.props.mutedLabel ?? "no data"}` : undefined)}
			onClick={() => p.props.onMemberToggle(p.chip.value)}
		>
			{p.chip.text}
		</SmallButton>
	);
};

/** The `sections` layout: a row over every member, then one headed section per group. */
const SectionsPicker: Component<GroupedChipPickerProps> = (props) => {
	const picked = (values: readonly string[]): number =>
		length(filter((v: string) => has(props.selectedMembers, v), values));
	const valuesOf = (g: GroupedChipGroup): string[] => map((m: GroupedChipMember) => m.value, g.members);
	const allValues = createMemo(() => flatMap(valuesOf, props.groups));
	return (
		<NarrowStack>
			<ClusterRow>
				<Show when={props.onMembersSet}>
					{(set) => <BulkBox values={allValues()} picked={props.selectedMembers} what="member" onSet={set()} />}
				</Show>
				<TextSublabel>
					{props.allLabel ?? "All"} ({picked(allValues())}/{allValues().length})
				</TextSublabel>
			</ClusterRow>
			<For each={props.groups}>
				{(g) => (
					<NarrowStack role="group" aria-label={attrValue(g.label)}>
						<ClusterRow>
							<Show when={props.onMembersSet}>
								{(set) => (
									<BulkBox values={valuesOf(g)} picked={props.selectedMembers} what={`${g.label} member`} onSet={set()} />
								)}
							</Show>
							<TextSublabel>
								{g.label} ({picked(valuesOf(g))}/{g.members.length})
							</TextSublabel>
						</ClusterRow>
						<WrapRow role="group" aria-label={`${g.label} ${props.membersLabel ?? "Members"}`}>
							<For each={g.members}>
								{(m) => <MemberButton chip={{ value: m.value, text: memberLabel(m) }} props={props} />}
							</For>
						</WrapRow>
					</NarrowStack>
				)}
			</For>
		</NarrowStack>
	);
};

/** The default and `single` layouts: a group row, then the member row of the selected groups. */
const RowsPicker: Component<GroupedChipPickerProps> = (props) => {
	const picked = (g: GroupedChipGroup): number =>
		length(filter((m: GroupedChipMember) => has(props.selectedMembers, m.value), g.members));
	const isSelected = (key: string): boolean => has(props.selectedGroups, key);
	const chips = createMemo(() => memberChips(props.groups, props.selectedGroups, props.single ?? false));
	const allValues = createMemo(() => flatMap((g: GroupedChipGroup) => map((m: GroupedChipMember) => m.value, g.members), props.groups));
	const openGroup = (): GroupedChipGroup | undefined => find((g: GroupedChipGroup) => isSelected(g.key), props.groups);
	return (
		<NarrowStack>
			<ClusterRow>
				<Show when={props.onMembersSet}>
					{(set) => (
						<BulkBox
							values={allValues()}
							picked={props.selectedMembers}
							what="member"
							onSet={set()}
						/>
					)}
				</Show>
				<Show
					when={props.single}
					fallback={
						<WrapRow role="group" aria-label={attrValue(props.groupsLabel ?? "Groups")}>
							<For each={props.groups}>
								{(g) => (
									<GroupButton
										tone={isSelected(g.key) ? "accent" : undefined}
										aria-pressed={attrValue(isSelected(g.key))}
										onClick={() => props.onGroupToggle(g.key)}
									>
										{`${g.label} (${picked(g)}/${g.members.length})`}
									</GroupButton>
								)}
							</For>
						</WrapRow>
					}
				>
					<Tabs
						variant="underline"
						size="compact"
						label={props.groupsLabel ?? "Groups"}
						activeTab={props.selectedGroups[0] ?? ""}
						onTabChange={props.onGroupToggle}
						tabs={map(
							(g: GroupedChipGroup) => ({
								id: g.key,
								label: `${g.label} (${picked(g)}/${g.members.length})`,
								muted: picked(g) === 0,
								iconEnd: <Icon name="chevron-down" size="sm" flipped={isSelected(g.key)} aria-hidden="true" />,
							}),
							props.groups,
						)}
					/>
				</Show>
			</ClusterRow>
			<Show
				when={chips().length > 0}
				fallback={<Show when={props.emptyHint}>{(h) => <TextSublabel>{h()}</TextSublabel>}</Show>}
			>
				<Dynamic component={props.single ? TabPanelSurface : Fragment}>
				<ClusterRow>
				<Show when={props.onMembersSet}>
					{(set) => (
						<BulkBox
							values={map((c: MemberChip) => c.value, chips())}
							picked={props.selectedMembers}
							what={props.single && openGroup() ? `${openGroup()?.label} member` : "shown member"}
							onSet={set()}
						/>
					)}
				</Show>
				<WrapRow role="group" aria-label={attrValue(props.membersLabel ?? "Members")}>
					<For each={chips()}>{(c) => <MemberButton chip={c} props={props} />}</For>
				</WrapRow>
				</ClusterRow>
				</Dynamic>
			</Show>
		</NarrowStack>
	);
};

export const GroupedChipPicker: Component<GroupedChipPickerProps> = (props) => (
	<Show when={props.sections} fallback={<RowsPicker {...props} />}>
		<SectionsPicker {...props} />
	</Show>
);
