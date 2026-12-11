/**
 * RoleDetailsDialog showcase: one role's details, as the approved payroll
 * prototype draws them (owner, 2026-12-02). Three openers show the three
 * fields it can open on; Save prints what it would store.
 */
import { type Component, createSignal } from "solid-js";
import { SmallButton } from "../../src/components/Button";
import { ClusterRow } from "../../src/components/Layout";
import {
	createRoleDetailsDialog,
	ROLE_DETAILS_LABELS,
	type RoleDetails,
	RoleDetailsDialog,
	type RoleDetailsField,
} from "../../src/components/RoleDetailsDialog";

const GROUPS = [
	{ id: "ft", name: "Field Technicians" },
	{ id: "ap", name: "Apprentices" },
];

/** The add mode: its own words, and no onToggleRemoved, so no Remove. */
const AddRoleDialog = createRoleDetailsDialog({
	labels: { ...ROLE_DETAILS_LABELS, title: "Add a role", save: "Add" },
});

const NEW_ROLE: RoleDetails = { name: "", min: 50_000, max: 60_000, group: "" };

export const RoleDetailsDialogShowcase: Component = () => {
	const [role, setRole] = createSignal<RoleDetails>({
		name: "Field tech",
		min: 60_000,
		max: 75_000,
		group: "",
	});
	const [removed, setRemoved] = createSignal(false);
	const [focus, setFocus] = createSignal<RoleDetailsField | null>(null);
	const open = (field: RoleDetailsField) => () => setFocus(field);
	const [adding, setAdding] = createSignal(false);
	const [added, setAdded] = createSignal<RoleDetails | null>(null);

	return (
		<div class="component-section">
			<h2>RoleDetailsDialog — Composite (Depth 3)</h2>
			<p class="text-meta">
				Name, Group, Min and Max; Remove or Restore on the left; Save checks the
				name, then the range. It opens on the field its opener names.
			</p>
			<div class="example-group">
				<h3>Open on a field</h3>
				<ClusterRow>
					<SmallButton onClick={open("name")}>Details (name)</SmallButton>
					<SmallButton onClick={open("min")}>Min cap</SmallButton>
					<SmallButton onClick={open("max")}>Max cap</SmallButton>
				</ClusterRow>
				<p class="text-meta">
					{role().name}: ${role().min.toLocaleString()} to $
					{role().max.toLocaleString()}, group "{role().group || "none"}"
					{removed() ? ", removed" : ""}
				</p>
			</div>
			<div class="example-group">
				<h3>Add mode (no Remove)</h3>
				<p class="text-meta">
					Without onToggleRemoved the dialog has no Remove button: the role
					exists only after Add.
				</p>
				<ClusterRow>
					<SmallButton onClick={() => setAdding(true)}>
						+ Add a role
					</SmallButton>
				</ClusterRow>
				<p class="text-meta">{added()?.name ?? "Nothing added yet"}</p>
			</div>
			<AddRoleDialog
				open={adding()}
				role={NEW_ROLE}
				groups={GROUPS}
				removed={false}
				onSave={(next) => {
					setAdded(next);
					setAdding(false);
				}}
				onClose={() => setAdding(false)}
			/>
			<RoleDetailsDialog
				open={focus() !== null}
				focus={focus() ?? "name"}
				role={role()}
				groups={GROUPS}
				removed={removed()}
				onSave={(next) => {
					setRole(next);
					setFocus(null);
				}}
				onToggleRemoved={() => {
					setRemoved(!removed());
					setFocus(null);
				}}
				onClose={() => setFocus(null)}
			/>
		</div>
	);
};
