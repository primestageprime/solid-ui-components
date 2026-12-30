// ============================================
// DialFooter — the round buttons at the foot of a MutationDial column.
// Composite (Depth 2), private to MutationDial; lowercase so it is not a
// component entry. Split out of dial.tsx (2026-12-02) when the details
// action arrived, to keep that file under 500 lines.
//
// FOUR SHAPES, resolved here in one place so the label, the glyph and the
// click can never disagree:
//   • DETAILS (owner, 2026-12-02, the approved payroll prototype): ⟳ Reset
//     beside ✎ Details — a role's footer, whose remove lives in its dialog.
//     A consumer's `action` (owner, 2026-12-04: the role change button) sits
//     after ✎ Details, in this shape only.
//   • SPLIT: ⟳ Reset | ⊗ Remove, when the consumer supplies both.
//   • LONE: ⟳ Reset alone, a collapsed group's footer (`resetOnly`).
//   • SINGLE: one slot, three states — ⊗ Remove, ↺ Restore on a removed
//     entity, or held empty and hidden when the consumer supplied neither.
// Reset is DISABLED, not hidden, when there is nothing to undo, so the button
// beside it never slides under the pointer.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ReservedRoundIconButton, RoundIconButton } from "../Button";
import { Icon } from "../Icon";
import { IconClusterRow } from "../Layout";

/** The remove affordance: `close` (×), a function so each button gets a node. */
const removeMark = (): JSX.Element => <Icon name="close" size="sm" />;

export interface DialFooterProps {
	/** The entity's label, for each button's accessible name. */
	label: string;
	/** The words for Remove and Restore. */
	words: { readonly remove: string; readonly restore: string };
	/** The entity is removed: the footer offers Restore. */
	removed: boolean;
	/** Whether Reset has anything to undo. */
	changed: boolean;
	/** The footer is a lone Reset (a collapsed group). */
	resetOnly?: boolean;
	onReset?: () => void;
	onRemove?: () => void;
	onRestore?: () => void;
	/** The ✎ details action. Supplied, the footer is Reset | Details. */
	onDetails?: () => void;
	/** A third control after ✎ Details (a `RoundIconButton`). Drawn only
	 *  with `onDetails`, on an entity that is not removed. */
	action?: JSX.Element;
}

export const DialFooter: Component<DialFooterProps> = (props) => {
	const reset = (act: () => void): JSX.Element => (
		<RoundIconButton
			aria-label={`Reset ${props.label}`}
			title="Reset"
			disabled={!props.changed}
			onClick={() => act()}
		>
			<Icon name="refresh" size="sm" />
		</RoundIconButton>
	);

	/** What the one slot does right now, or `null` with nothing to do. */
	const slot = (): {
		label: string;
		glyph: JSX.Element;
		act: () => void;
	} | null => {
		if (props.removed) {
			const onRestore = props.onRestore;
			return onRestore
				? {
						label: `${props.words.restore} ${props.label}`,
						glyph: <Icon name="undo" size="sm" />,
						act: onRestore,
					}
				: null;
		}
		const onRemove = props.onRemove;
		return onRemove
			? {
					label: `${props.words.remove} ${props.label}`,
					glyph: removeMark(),
					act: onRemove,
				}
			: null;
	};

	const single = (): JSX.Element => (
		<Show
			when={slot()}
			fallback={
				<ReservedRoundIconButton disabled aria-hidden="true">
					{removeMark()}
				</ReservedRoundIconButton>
			}
		>
			{(s) => (
				<RoundIconButton
					aria-label={attrValue(s().label)}
					title={s().label}
					onClick={() => s().act()}
				>
					{s().glyph}
				</RoundIconButton>
			)}
		</Show>
	);

	/** Reset | Remove, or `null` for another shape. */
	const pair = (): { reset: () => void; remove: () => void } | null => {
		const r = props.onReset;
		const remove = props.onRemove;
		return r && remove && !props.removed && !props.resetOnly
			? { reset: r, remove }
			: null;
	};
	const lone = (): (() => void) | null =>
		props.resetOnly && props.onReset && !props.removed ? props.onReset : null;
	const details = (): (() => void) | null =>
		props.onDetails && !props.removed ? props.onDetails : null;

	const splitOrLone = (): JSX.Element => (
		<Show
			when={pair()}
			fallback={
				<Show when={lone()} fallback={single()}>
					{(act) => reset(act())}
				</Show>
			}
		>
			{(p) => (
				<IconClusterRow>
					{reset(p().reset)}
					<RoundIconButton
						aria-label={`${props.words.remove} ${props.label}`}
						title={props.words.remove}
						onClick={() => p().remove()}
					>
						{removeMark()}
					</RoundIconButton>
				</IconClusterRow>
			)}
		</Show>
	);

	return (
		<Show when={details()} fallback={splitOrLone()}>
			{(open) => (
				<IconClusterRow>
					<Show when={props.onReset}>{(r) => reset(r())}</Show>
					<RoundIconButton
						aria-label={`Details for ${props.label}`}
						title="Details"
						onClick={() => open()()}
					>
						<Icon name="edit" size="sm" />
					</RoundIconButton>
					{props.action}
				</IconClusterRow>
			)}
		</Show>
	);
};
