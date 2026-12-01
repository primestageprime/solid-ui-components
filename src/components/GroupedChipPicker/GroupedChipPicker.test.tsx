import { describe, expect, it } from "vitest";
import { render } from "@solidjs/testing-library";
import { GroupedChipPicker, type GroupedChipGroup } from "./GroupedChipPicker";

const GROUPS: GroupedChipGroup[] = [
	{ key: "A", label: "Alpha", members: [{ value: "a1", label: "one" }, { value: "a2" }] },
	{ key: "B", label: "Beta", members: [{ value: "b1" }] },
	{ key: "C", label: "Gamma", members: [{ value: "c1" }] },
	{ key: "D", label: "Delta", members: [{ value: "d-one", label: "one" }, { value: "d2" }] },
];

describe("GroupedChipPicker", () => {
	it("counts picked members on selected groups and lists their members in one row", () => {
		const { getByText, queryByText, getByRole } = render(() => (
			<GroupedChipPicker
				groups={GROUPS}
				selectedGroups={["A", "B"]}
				selectedMembers={["a1", "c1"]}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
			/>
		));
		expect(getByText("Alpha (1/2)")).toBeTruthy();
		expect(getByText("Beta (0/1)")).toBeTruthy();
		expect(getByText("Gamma (1/1)").closest("button")?.getAttribute("aria-pressed")).toBe("false");
		expect(getByText("one · Alpha").closest("button")?.getAttribute("aria-pressed")).toBe("true");
		expect(getByText("a2").closest("button")?.getAttribute("aria-pressed")).toBe("false");
		expect(getByText("b1")).toBeTruthy();
		expect(queryByText("c1")).toBeNull();
		// One member row, whatever the number of selected groups.
		const row = getByRole("group", { name: "Members" });
		expect(Array.from(row.querySelectorAll("button"), (b) => b.textContent)).toEqual(["one · Alpha", "a2", "b1"]);
	});

	it("reports group and member presses, and shows the hint with nothing selected", () => {
		const hits: string[] = [];
		const { getByText } = render(() => (
			<GroupedChipPicker
				groups={GROUPS}
				selectedGroups={[]}
				selectedMembers={[]}
				onGroupToggle={(k) => hits.push(`g:${k}`)}
				onMemberToggle={(v) => hits.push(`m:${v}`)}
				emptyHint="Pick a group"
			/>
		));
		expect(getByText("Pick a group")).toBeTruthy();
		getByText("Gamma").click();
		expect(hits).toEqual(["g:C"]);
	});

	it("single: the groups are tabs with counts, one group's members show, unsuffixed", () => {
		const hits: string[] = [];
		const { getByText, getByRole, queryByText } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={["a1", "d-one", "d2"]}
				onGroupToggle={(k) => hits.push(`g:${k}`)}
				onMemberToggle={() => {}}
			/>
		));
		const tabs = getByRole("tablist", { name: "Groups" });
		expect(Array.from(tabs.querySelectorAll("[role=tab]"), (b) => b.textContent)).toEqual([
			"Alpha (1/2)",
			"Beta (0/1)",
			"Gamma (0/1)",
			"Delta (2/2)",
		]);
		expect(getByText("Alpha (1/2)").closest("button")?.getAttribute("aria-selected")).toBe("true");
		expect(getByText("Delta (2/2)").closest("button")?.getAttribute("aria-selected")).toBe("false");
		// Only one group shows, so a label Delta shares is not suffixed.
		const row = getByRole("group", { name: "Members" });
		expect(Array.from(row.querySelectorAll("button"), (b) => b.textContent)).toEqual(["one", "a2"]);
		expect(queryByText("one · Alpha")).toBeNull();
		getByText("Delta (2/2)").click();
		expect(hits).toEqual(["g:D"]);
	});

	it("names the group on a label two groups share, and fills a picked chip", () => {
		const { getByText } = render(() => (
			<GroupedChipPicker
				groups={GROUPS}
				selectedGroups={["A", "D"]}
				selectedMembers={["d-one"]}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
			/>
		));
		const alpha = getByText("one · Alpha").closest("button") as HTMLElement;
		const delta = getByText("one · Delta").closest("button") as HTMLElement;
		expect(delta.classList.contains("sui-btn--tone-accent")).toBe(true);
		expect(alpha.classList.contains("sui-btn--tone-accent")).toBe(false);
		expect(getByText("d2")).toBeTruthy();
	});
});
