// ============================================
// RoleDetailsDialog — the role's details (the approved payroll prototype,
// owner 2026-12-02): the fields seed from the role, Save checks the name and
// the range in that order, Remove/Restore reports, and the field named by
// `focus` carries the autofocus mark.
// ============================================
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RoleDetailsDialog, type RoleDetailsField } from "./RoleDetailsDialog";

afterEach(cleanup);

const ROLE = { name: "Field tech", min: 60_000, max: 75_000, group: "" };
const GROUPS = [{ id: "ft", name: "Field Technicians" }];

const mount = (
	over: {
		focus?: RoleDetailsField;
		removed?: boolean;
		role?: typeof ROLE;
	} = {},
) => {
	const onSave = vi.fn();
	const onToggleRemoved = vi.fn();
	const onClose = vi.fn();
	render(() => (
		<RoleDetailsDialog
			open
			role={over.role ?? ROLE}
			groups={GROUPS}
			removed={over.removed ?? false}
			focus={over.focus}
			onSave={onSave}
			onToggleRemoved={onToggleRemoved}
			onClose={onClose}
		/>
	));
	return { onSave, onToggleRemoved, onClose };
};

const nameField = () => screen.getByLabelText("Name") as HTMLInputElement;
const save = () =>
	fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("RoleDetailsDialog", () => {
	it("seeds the name and saves the role unchanged", () => {
		const { onSave } = mount();
		expect(nameField().value).toBe("Field tech");
		save();
		expect(onSave).toHaveBeenCalledWith(ROLE);
	});

	it("refuses an empty name with 'Enter a name'", () => {
		const { onSave } = mount();
		fireEvent.input(nameField(), { target: { value: "  " } });
		save();
		expect(screen.getByRole("alert").textContent).toBe("Enter a name");
		expect(onSave).not.toHaveBeenCalled();
	});

	it("refuses a max not above the min", () => {
		const { onSave } = mount({ role: { ...ROLE, max: 60_000 } });
		save();
		expect(screen.getByRole("alert").textContent).toBe(
			"Max must be greater than min",
		);
		expect(onSave).not.toHaveBeenCalled();
	});

	it("shows no error before a Save", () => {
		mount({ role: { ...ROLE, max: 60_000 } });
		expect(screen.queryByRole("alert")).toBeNull();
	});

	it("offers Remove role, and Restore role on a removed role", () => {
		const { onToggleRemoved } = mount();
		fireEvent.click(screen.getByRole("button", { name: "Remove role" }));
		expect(onToggleRemoved).toHaveBeenCalledOnce();
		cleanup();
		mount({ removed: true });
		expect(screen.getByRole("button", { name: "Restore role" })).toBeTruthy();
	});

	it("draws no Remove button without onToggleRemoved (the add mode)", () => {
		render(() => (
			<RoleDetailsDialog
				open
				role={ROLE}
				groups={GROUPS}
				removed={false}
				onSave={vi.fn()}
				onClose={vi.fn()}
			/>
		));
		expect(screen.queryByRole("button", { name: "Remove role" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Restore role" })).toBeNull();
		cleanup();
		mount();
		expect(screen.getByRole("button", { name: "Remove role" })).toBeTruthy();
	});

	it("says Add a role and Add in the add mode, and saves through Add", () => {
		const onSave = vi.fn();
		render(() => (
			<RoleDetailsDialog
				open
				role={ROLE}
				groups={GROUPS}
				removed={false}
				onSave={onSave}
				onClose={vi.fn()}
			/>
		));
		expect(screen.getByText("Add a role")).toBeTruthy();
		expect(screen.queryByText("Edit the role")).toBeNull();
		expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Add" }));
		expect(onSave).toHaveBeenCalledWith(ROLE);
	});

	it("says Edit the role and Save in the edit mode", () => {
		mount();
		expect(screen.getByText("Edit the role")).toBeTruthy();
		expect(screen.queryByText("Add a role")).toBeNull();
		expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
	});

	it("marks the field named by focus for the open focus", () => {
		mount({ focus: "max" });
		const marked = document.querySelectorAll("[data-autofocus]");
		expect(marked.length).toBe(1);
		expect(marked[0]?.textContent).toContain("Max");
	});
});
