import { describe, expect, it } from "vitest";
import { render } from "@solidjs/testing-library";
import { GroupedChipPicker, type GroupedChipGroup } from "./GroupedChipPicker";

const GROUPS: GroupedChipGroup[] = [
	{ key: "A", label: "Alpha", members: [{ value: "a1", label: "one" }, { value: "a2" }] },
	{ key: "B", label: "Beta", members: [{ value: "b1" }] },
	{ key: "C", label: "Gamma", members: [{ value: "c1" }] },
];

describe("GroupedChipPicker", () => {
	it("counts picked members on selected groups and lists a row per selected group", () => {
		const { getByText, queryByText } = render(() => (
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
		expect(getByText("one").closest("button")?.getAttribute("aria-pressed")).toBe("true");
		expect(getByText("a2").closest("button")?.getAttribute("aria-pressed")).toBe("false");
		expect(getByText("b1")).toBeTruthy();
		expect(queryByText("c1")).toBeNull();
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
});
