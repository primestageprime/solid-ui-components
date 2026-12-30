// GroupedChipPicker — groups filter which member chips show, all in one row;
// the picked members are their own state (drop FID and FID_THC stays picked).
// THC and NO repeat across instruments, so those chips name theirs.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { GroupedChipPicker, type GroupedChipGroup } from "../../src/components/GroupedChipPicker";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const GROUPS: GroupedChipGroup[] = [
	{ key: "FTIR.I", label: "FTIR.I", members: ["NO", "THC", "H2O"].map((m) => ({ value: `FTIR.I_${m}`, label: m })) },
	{ key: "FTIR.O", label: "FTIR.O", members: ["NO", "NO2", "N2O", "NH3", "THC"].map((m) => ({ value: `FTIR.O_${m}`, label: m })) },
	{ key: "SCR", label: "SCR", members: ["NOXo", "O2o", "Ti"].map((m) => ({ value: `SCR.JM_${m}`, label: m })) },
	{ key: "FID", label: "FID", members: [{ value: "FID_THC", label: "THC" }] },
	{ key: "DPF", label: "DPF", members: ["Pi", "Po", "dP"].map((m) => ({ value: `DPF_${m}`, label: m })) },
];

const toggle = (xs: string[], x: string): string[] => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

export const GroupedChipPickerShowcase: Component = () => {
	const [groups, setGroups] = createSignal<string[]>(["FTIR.O", "SCR", "FID"]);
	const [members, setMembers] = createSignal<string[]>(["FTIR.O_NO", "FTIR.O_N2O", "FTIR.O_NH3", "SCR.JM_NOXo", "SCR.JM_O2o", "FID_THC"]);
	const [tab, setTab] = createSignal("FTIR.I");
	const [all, setAll] = createSignal<string[]>(GROUPS.flatMap((g) => g.members.map((m) => m.value)));
	const [sheet, setSheet] = createSignal<string[]>(GROUPS.flatMap((g) => g.members.map((m) => m.value)));
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>GroupedChipPicker — instruments, then their metrics</SectionTitle>
				<MutedBody>Picked: {members().join(", ") || "none"}.</MutedBody>
				<GroupedChipPicker
					groups={GROUPS}
					selectedGroups={groups()}
					selectedMembers={members()}
					onGroupToggle={(k) => setGroups(toggle(groups(), k))}
					onMemberToggle={(v) => setMembers(toggle(members(), v))}
					groupsLabel="Instruments"
					membersLabel="Metrics"
					emptyHint="Pick an instrument to choose its metrics."
				/>
			</div>
			<div class="example-group">
				<SectionTitle>single — instrument tabs, every metric picked to start</SectionTitle>
				<MutedBody>Open one tab at a time and drop metrics; each tab keeps its count.</MutedBody>
				<GroupedChipPicker
					single
					groups={GROUPS}
					selectedGroups={[tab()]}
					selectedMembers={all()}
					onGroupToggle={setTab}
					onMemberToggle={(v) => setAll(toggle(all(), v))}
					groupsLabel="Instruments"
					membersLabel="Metrics"
				/>
			</div>
			<div class="example-group">
				<SectionTitle>sections — one headed section per instrument, for a sheet</SectionTitle>
				<MutedBody>No tabs: each instrument has its box, its count and its chips. The first row covers every metric.</MutedBody>
				<GroupedChipPicker
					sections
					allLabel="All metrics"
					groups={GROUPS}
					selectedGroups={[]}
					selectedMembers={sheet()}
					onGroupToggle={() => {}}
					onMemberToggle={(v) => setSheet(toggle(sheet(), v))}
					onMembersSet={(values, on) =>
						setSheet(on ? [...new Set([...sheet(), ...values])] : sheet().filter((v) => !values.includes(v)))
					}
					membersLabel="Metrics"
				/>
			</div>
		</div>
	);
};
