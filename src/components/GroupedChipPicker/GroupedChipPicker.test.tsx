import { createSignal } from "../../internal/solid-compat";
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

	it("a group chip reads the same selected or not, so selecting it does not change its width", () => {
		const [groups, setGroups] = createSignal<string[]>([]);
		const { getByRole } = render(() => (
			<GroupedChipPicker
				groups={GROUPS}
				selectedGroups={groups()}
				selectedMembers={["a1"]}
				onGroupToggle={(k) => setGroups([k])}
				onMemberToggle={() => {}}
			/>
		));
		const chips = (): (string | null)[] =>
			Array.from(getByRole("group", { name: "Groups" }).querySelectorAll("button"), (b) => b.textContent);
		const atRest = chips();
		expect(atRest).toEqual(["Alpha (1/2)", "Beta (0/1)", "Gamma (0/1)", "Delta (0/2)"]);
		const beta = getByRole("button", { name: "Beta (0/1)" });
		beta.click();
		expect(beta.getAttribute("aria-pressed")).toBe("true");
		expect(chips()).toEqual(atRest);
		// jsdom has no layout: the figures keep one width as the count changes.
		expect(beta.style.getPropertyValue("font-variant-numeric")).toBe("tabular-nums");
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
		getByText("Gamma (0/1)").click();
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

	it("single: a press on the open tab reports its key, so the caller can close it; with none open, no member row", () => {
		const hits: string[] = [];
		const { getByText, queryByRole, getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={[]}
				selectedMembers={["a1"]}
				onGroupToggle={(k) => hits.push(`g:${k}`)}
				onMemberToggle={() => {}}
			/>
		));
		expect(queryByRole("group", { name: "Members" })).toBeNull();
		// The chevron is decoration: a tab is named by its label and count alone.
		expect(getByRole("tab", { name: "Alpha (1/2)" })).toBeTruthy();
		const tabs = getByRole("tablist", { name: "Groups" });
		expect(tabs.querySelectorAll("[aria-selected=true]")).toHaveLength(0);
		getByText("Alpha (1/2)").click();
		expect(hits).toEqual(["g:A"]);
	});

	it("with onMembersSet, a tri-state box starts each row: every member, then the shown members", () => {
		const sets: string[] = [];
		const { getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={["a1", "a2"]}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
				onMembersSet={(values, picked) => sets.push(`${picked}:${values.join(",")}`)}
			/>
		));
		const all = getByRole("checkbox", { name: "Select every member" }) as HTMLInputElement;
		const shown = getByRole("checkbox", { name: "Deselect every Alpha member" }) as HTMLInputElement;
		// Some of every member are picked: mixed. All of Alpha's are: checked.
		expect(all.indeterminate).toBe(true);
		expect(all.checked).toBe(false);
		expect(shown.checked).toBe(true);
		expect(shown.indeterminate).toBe(false);
		all.click();
		shown.click();
		expect(sets).toEqual(["true:a1,a2,b1,c1,d-one,d2", "false:a1,a2"]);
	});

	it("keeps each box on its row's line: the box and its tabs or chips share one row that never wraps", () => {
		const { getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={[]}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
				onMembersSet={() => {}}
			/>
		));
		const pairs: [HTMLElement, HTMLElement][] = [
			[getByRole("checkbox", { name: "Select every member" }), getByRole("tablist", { name: "Groups" })],
			[getByRole("checkbox", { name: "Select every Alpha member" }), getByRole("group", { name: "Members" })],
		];
		for (const [box, items] of pairs) {
			// The closest element holding both is the row they share.
			let row = items.parentElement as HTMLElement;
			while (!row.contains(box)) row = row.parentElement as HTMLElement;
			expect(row.className).toMatch(/\brow\b/);
			expect(row.className).not.toMatch(/row--wrap/);
		}
	});

	it("draws no tri-state box without onMembersSet", () => {
		const { queryByRole } = render(() => (
			<GroupedChipPicker groups={GROUPS} selectedGroups={["A"]} selectedMembers={[]} onGroupToggle={() => {}} onMemberToggle={() => {}} />
		));
		expect(queryByRole("checkbox")).toBeNull();
	});

	it("dims the members in mutedMembers: outlined when picked, muted when not, and says why to a screen reader", () => {
		const { getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={["a1"]}
				mutedMembers={["a1", "a2"]}
				mutedLabel="no readings"
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
			/>
		));
		const picked = getByRole("button", { name: "one, no readings" });
		const unpicked = getByRole("button", { name: "a2, no readings" });
		expect(picked.classList.contains("sui-btn--tone-outline")).toBe(true);
		expect(picked.getAttribute("aria-pressed")).toBe("true");
		expect(unpicked.classList.contains("sui-btn--tone-muted")).toBe(true);
	});

	it("single: the member row sits in a tab panel, a tab with none picked is muted, and the chevron follows the label", () => {
		const { getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={["a1"]}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
			/>
		));
		const members = getByRole("group", { name: "Members" });
		expect(members.closest(".surface")).toBeTruthy();
		expect(getByRole("tab", { name: "Beta (0/1)" }).className).toMatch(/sui-tab--muted/);
		expect(getByRole("tab", { name: "Alpha (1/2)" }).className).not.toMatch(/sui-tab--muted/);
		const alpha = getByRole("tab", { name: "Alpha (1/2)" });
		expect(alpha.lastElementChild?.querySelector("svg, .sui-icon")).toBeTruthy();
	});

	it("a press on a mixed box picks every member and the box then shows ticked, not a dash", async () => {
		const [picked, setPicked] = createSignal<readonly string[]>(["a1"]);
		const { getByRole } = render(() => (
			<GroupedChipPicker
				single
				groups={GROUPS}
				selectedGroups={["A"]}
				selectedMembers={picked()}
				onGroupToggle={() => {}}
				onMemberToggle={() => {}}
				onMembersSet={(values, on) => setPicked(on ? [...new Set([...picked(), ...values])] : picked().filter((v) => !values.includes(v)))}
			/>
		));
		const box = getByRole("checkbox", { name: "Select every member" }) as HTMLInputElement;
		expect(box.indeterminate).toBe(true);
		box.click();
		await Promise.resolve();
		const after = getByRole("checkbox", { name: "Deselect every member" }) as HTMLInputElement;
		expect(after.indeterminate).toBe(false);
		expect(after.checked).toBe(true);
	});

	it("sections: every group is a headed section with its count and chips; the boxes pick a group or all", () => {
		const [picked, setPicked] = createSignal<readonly string[]>(["a1"]);
		const { getByText, getByRole, queryByRole, getByLabelText } = render(() => (
			<GroupedChipPicker
				sections
				allLabel="All metrics"
				groups={GROUPS}
				selectedGroups={[]}
				selectedMembers={picked()}
				onGroupToggle={() => {}}
				onMemberToggle={(v) => setPicked((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))}
				onMembersSet={(values, on) =>
					setPicked((cur) => (on ? [...new Set([...cur, ...values])] : cur.filter((x) => !values.includes(x))))
				}
			/>
		));
		expect(queryByRole("tablist")).toBeNull();
		expect(getByText("All metrics (1/6)")).toBeTruthy();
		expect(getByText("Alpha (1/2)")).toBeTruthy();
		expect(getByText("Delta (0/2)")).toBeTruthy();
		// Labels stay unsuffixed: each section names its own group.
		expect(getByRole("group", { name: "Delta Members" }).textContent).toContain("one");
		getByLabelText("Select every Delta member").click();
		expect(getByText("Delta (2/2)")).toBeTruthy();
		expect(getByText("All metrics (3/6)")).toBeTruthy();
		getByText("b1").click();
		expect(getByText("Beta (1/1)")).toBeTruthy();
	});
});
