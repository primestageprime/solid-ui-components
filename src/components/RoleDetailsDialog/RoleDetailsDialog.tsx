// ============================================
// RoleDetailsDialog — Composite (Depth 3, zero CSS)
// Tags: shows:dialog, shows:field, does:edit, does:submit, data:range, role:overlay
// Composes Modal + ThemedInput + Select + RangeAmountGroup (Depth 2) with two
// CurrencyInputs + Button variants + GrowBox + DangerSublabel + TightStack.
//
// One role's details (the approved payroll prototype, owner 2026-12-02):
// Name, Group (Ungrouped and every group), Min and Max side by side; Remove
// (or Restore) on the left in the danger colour, Cancel and Save on the right.
// Without `onToggleRemoved` the dialog has no Remove/Restore: the add mode.
// Save checks the name ("Enter a name") and then the range with the pure
// `checkLock` ("Enter a number", "Max must be greater than min"); the one
// error shows under the fields, after a Save only.
//
// IT OPENS ON A FIELD: `focus` names the field the cursor starts in — the
// name (the details button), the min or the max (a range cap). The field is
// marked `data-autofocus`, which Modal's `focusOnOpen` honours.
//
// THE DRAFT IS DERIVED, like YAxisLockDialog's: each field reads the reader's
// edit, else the role, so a number field that reads its value at mount
// already has it. Closing drops the edits.
// ============================================
import { effectOn, attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, createMemo, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { find, map } from "../../fn";
import { checkLock } from "../../hooks/createYAxisStrategy";
import { SmallButton, SmallDangerButton, SmallPrimaryButton } from "../Button";
import { CurrencyInput } from "../CurrencyInput";
import { ThemedInput } from "../Inputs";
import { GrowBox, TightStack } from "../Layout";
import { Modal } from "../Modal";
import { RangeAmountGroup } from "../RangeAmountGroup";
import { Select, type SelectOption } from "../Select";
import { DangerSublabel } from "../Text";

/** The field the dialog opens on. */
export type RoleDetailsField = "name" | "min" | "max";

/** The role as the dialog edits it. */
export interface RoleDetails {
	readonly name: string;
	readonly min: number;
	readonly max: number;
	/** The group's id, or `""` for Ungrouped. */
	readonly group: string;
}

/** Every word the dialog says. Presentational: curried, never inline. */
export interface RoleDetailsDialogLabels {
	/** The edit mode's title (with `onToggleRemoved`). */
	readonly title: string;
	/** The add mode's title (without `onToggleRemoved`). */
	readonly addTitle: string;
	readonly description: string;
	readonly name: string;
	readonly group: string;
	readonly ungrouped: string;
	readonly min: string;
	readonly max: string;
	/** The edit mode's submit button. */
	readonly save: string;
	/** The add mode's submit button. */
	readonly add: string;
	readonly cancel: string;
	readonly remove: string;
	readonly restore: string;
	readonly noName: string;
	readonly notANumber: string;
	readonly notAboveMin: string;
}

export interface RoleDetailsDialogProps {
	/** Controlled. */
	open: boolean;
	/** The role to seed the fields with. */
	role: RoleDetails;
	/** The groups a role can join, without Ungrouped (the dialog adds it). */
	groups: readonly { readonly id: string; readonly name: string }[];
	/** Whether the role is removed: the left button restores it. */
	removed: boolean;
	/** The field the cursor starts in. Default `"name"`. */
	focus?: RoleDetailsField;
	/** A valid Save: the trimmed name, the range and the group. */
	onSave: (role: RoleDetails) => void;
	/**
	 * Remove, or Restore on a removed role. The dialog does not close itself.
	 * Absent = no Remove/Restore button: the add mode, where the role exists
	 * only after Save (labels say "Add a role" and "Add").
	 */
	onToggleRemoved?: () => void;
	/** Cancel, Escape or the overlay. */
	onClose: () => void;
	/** The words. */
	labels: RoleDetailsDialogLabels;
}

/** The Ungrouped option's value inside the select; `""` outside it. */
const UNGROUPED = "\u0000ungrouped";

/** One field's draft: `null` = untouched (read the role), else the edit. */
type Edit<T> = { readonly value: T } | null;

const RoleDetailsDialogBase: Component<RoleDetailsDialogProps> = (props) => {
	const [nameEdit, setNameEdit] = createSignal<Edit<string>>(null);
	const [groupEdit, setGroupEdit] = createSignal<Edit<string>>(null);
	const [minEdit, setMinEdit] = createSignal<Edit<number | undefined>>(null);
	const [maxEdit, setMaxEdit] = createSignal<Edit<number | undefined>>(null);
	const [tried, setTried] = createSignal(false);
	/** No Remove/Restore: the role exists only after the submit. */
	const adding = (): boolean => props.onToggleRemoved === undefined;

	const name = (): string => nameEdit()?.value ?? props.role.name;
	const group = (): string => groupEdit()?.value ?? props.role.group;
	const min = (): number | undefined => {
		const edit = minEdit();
		return edit === null ? props.role.min : edit.value;
	};
	const max = (): number | undefined => {
		const edit = maxEdit();
		return edit === null ? props.role.max : edit.value;
	};

	/**
	 * ONE list of option objects (a memo): the select matches its value by
	 * identity, so a fresh list per read showed the placeholder after a pick.
	 * Ungrouped carries a non-empty value of its own for the same reason.
	 */
	const options = createMemo((): SelectOption[] => [
		{ value: UNGROUPED, label: props.labels.ungrouped },
		...map((g) => ({ value: g.id, label: g.name }), props.groups),
	]);
	const chosen = (): SelectOption | null =>
		find(
			(o: SelectOption) => o.value === (group() === "" ? UNGROUPED : group()),
			options(),
		) ?? null;

	/** The one error, or `null`: the name first, then the range. */
	const error = (): string | null => {
		if (name().trim() === "") return props.labels.noName;
		const check = checkLock(min(), max());
		if (check.ok) return null;
		const code = check.minError ?? check.maxError;
		return code === undefined ? null : props.labels[code];
	};

	effectOn(() => props.open,
			(open) => {
				if (open) return;
				setNameEdit(null);
				setGroupEdit(null);
				setMinEdit(null);
				setMaxEdit(null);
				setTried(false);
			},
		);

	const save = (): void => {
		setTried(true);
		const lo = min();
		const hi = max();
		if (error() !== null || lo === undefined || hi === undefined) return;
		props.onSave({ name: name().trim(), min: lo, max: hi, group: group() });
	};

	const autofocus = (field: RoleDetailsField): "" | undefined =>
		(props.focus ?? "name") === field ? "" : undefined;

	return (
		<Modal
			open={props.open}
			onClose={props.onClose}
			title={adding() ? props.labels.addTitle : props.labels.title}
			subtitle={props.labels.description}
			onSubmit={save}
			footer={
				<>
					<Show when={props.onToggleRemoved}>
						{(toggle) => (
							<SmallDangerButton onClick={() => toggle()()}>
								{props.removed ? props.labels.restore : props.labels.remove}
							</SmallDangerButton>
						)}
					</Show>
					<GrowBox />
					<SmallButton onClick={() => props.onClose()}>
						{props.labels.cancel}
					</SmallButton>
					<SmallPrimaryButton type="submit">
						{adding() ? props.labels.add : props.labels.save}
					</SmallPrimaryButton>
				</>
			}
		>
			<TightStack>
				<ThemedInput
					label={props.labels.name}
					value={name()}
					data-autofocus={attrValue(autofocus("name"))}
					onInput={(event) => setNameEdit({ value: event.currentTarget.value })}
				/>
				<Select
					label={props.labels.group}
					options={options}
					value={chosen}
					onChange={(option) =>
						setGroupEdit({
							value:
								option === null || option.value === UNGROUPED
									? ""
									: String(option.value),
						})
					}
				/>
				<RangeAmountGroup>
					<CurrencyInput
						name="role-min"
						label={props.labels.min}
						value={min}
						data-autofocus={attrValue(autofocus("min"))}
						onChange={(value) => setMinEdit({ value })}
					/>
					<CurrencyInput
						name="role-max"
						label={props.labels.max}
						value={max}
						data-autofocus={attrValue(autofocus("max"))}
						onChange={(value) => setMaxEdit({ value })}
					/>
				</RangeAmountGroup>
				<Show when={tried() && error()}>
					{(message) => (
						<DangerSublabel role="alert">{message()}</DangerSublabel>
					)}
				</Show>
			</TightStack>
		</Modal>
	);
};

/** What a curried variant locks: the words. */
export type RoleDetailsDialogOverrides = Pick<RoleDetailsDialogProps, "labels">;

/** What a curried variant exposes. */
export type RoleDetailsDialogDataProps = Omit<
	RoleDetailsDialogProps,
	keyof RoleDetailsDialogOverrides
>;

export function createRoleDetailsDialog(
	defaults: RoleDetailsDialogOverrides,
): Component<RoleDetailsDialogDataProps> {
	return (props) => <RoleDetailsDialogBase {...mergeProps(defaults, props)} />;
}

/** The approved payroll prototype's words, word for word. */
export const ROLE_DETAILS_LABELS: RoleDetailsDialogLabels = {
	title: "Edit the role",
	addTitle: "Add a role",
	description:
		"A drag stays inside the range. A typed amount can go outside it.",
	name: "Name",
	group: "Group",
	ungrouped: "Ungrouped",
	min: "Min",
	max: "Max",
	save: "Save",
	add: "Add",
	cancel: "Cancel",
	remove: "Remove role",
	restore: "Restore role",
	noName: "Enter a name",
	notANumber: "Enter a number",
	notAboveMin: "Max must be greater than min",
};

/**
 * RoleDetailsDialog — the drop-in, with the prototype's words.
 *
 * @example
 *   <RoleDetailsDialog
 *     open={open()}
 *     role={{ name: "Field tech", min: 60_000, max: 75_000, group: "" }}
 *     groups={[{ id: "ft", name: "Field Technicians" }]}
 *     removed={false}
 *     focus="max"
 *     onSave={save}
 *     onToggleRemoved={toggle}
 *     onClose={close}
 *   />
 */
export const RoleDetailsDialog: Component<RoleDetailsDialogDataProps> =
	createRoleDetailsDialog({ labels: ROLE_DETAILS_LABELS });
