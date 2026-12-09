// DirtyComboBox's action clusters: the ✓ ↺ + beside a title-size name
// (TitleActions) and the md reset/create slot after the combo
// (ResetCreateSlot). Both read one ActionsProps that the body derives.
import { type Component, Show } from "solid-js";
import { IconOnlyButton, SmallButton, SmallPrimaryButton } from "../Button";
import { VerticalDivider } from "../Divider";
import { Icon } from "../Icon";
import { TightClusterRow } from "../Layout";
import { SlideReveal } from "../SlideReveal";
import type { DirtyComboView } from "./dirtyComboModel";
import type { DirtyComboBoxLabels } from "./props";

/** What the action clusters need from the body. */
export interface ActionsProps {
	labels: DirtyComboBoxLabels;
	view: DirtyComboView;
	/** True when the caller gave `onCreate`. */
	hasCreate: boolean;
	/** A slow save is out and its spinner shows. */
	spinning: boolean;
	/** A save is out (pending or spinning). */
	busy: boolean;
	/** The save button's accessible name: "Saving…" while spinning. */
	saveLabel: string;
	/** The save button's glyph: the spinner while spinning, else the check. */
	saveIcon: "spinner" | "check";
	save: () => void;
	reset: () => void;
	create: () => void;
}

/** TITLE SIZE (owner, 2026-12-09): the name is the page's title, plain text.
 *  ✓ ↺ + stand beside it as three separate 28px buttons, ✓ the primary one,
 *  as the prototype draws them. */
export const TitleActions: Component<ActionsProps> = (props) => (
	<TightClusterRow>
		<SlideReveal when={props.view.canSave}>
			<SmallPrimaryButton
				aria-label={props.saveLabel}
				aria-busy={props.busy}
				onClick={props.save}
			>
				<Icon name={props.saveIcon} size="sm" />
			</SmallPrimaryButton>
		</SlideReveal>
		<SlideReveal when={props.view.canReset && !props.spinning}>
			<SmallButton aria-label={props.labels.reset} onClick={props.reset}>
				<Icon name="undo" size="sm" />
			</SmallButton>
		</SlideReveal>
		<SlideReveal
			when={props.hasCreate && props.view.canCreate && !props.spinning}
		>
			<SmallButton aria-label={props.labels.create} onClick={props.create}>
				<Icon name="plus" size="sm" />
			</SmallButton>
		</SlideReveal>
	</TightClusterRow>
);

/** The ↺ alone, or with `onCreate` the split [ ↺ reset | + new ]. */
export const ResetCreateSlot: Component<ActionsProps> = (props) => {
	const ResetButton = () => (
		<SlideReveal when={props.view.canReset && !props.spinning}>
			<IconOnlyButton
				aria-label={props.labels.reset}
				title={props.labels.reset}
				onClick={props.reset}
			>
				<Icon name="undo" size="sm" />
			</IconOnlyButton>
		</SlideReveal>
	);
	return (
		<Show when={props.hasCreate} fallback={<ResetButton />}>
			{/* THE SPLIT [ ↺ reset | + new ] (Peter, 2026-09-24). Shown ONLY
          while dirty — a new item that differs from no existing one makes
          no sense — so it slides in with the ✓ segment, inside the same
          ReservedWidth, and nothing outside the control moves. ↺ and + are
          gated INDEPENDENTLY on canReset/canCreate (2026-09-28): a caller
          with nothing of its own to drop (canReset false) still gets +
          alone — thorcasting's ScenarioChips no longer has to hide the
          whole split to hide the reset half. */}
			{/* Hidden while a slow save shows its spinner (Peter, 2026-09-25):
          nothing to reset or fork mid-save. Back on reject. */}
			<TightClusterRow>
				<ResetButton />
				<Show
					when={props.view.canReset && props.view.canCreate && !props.spinning}
				>
					<VerticalDivider />
				</Show>
				<SlideReveal when={props.view.canCreate && !props.spinning}>
					<IconOnlyButton
						aria-label={props.labels.create}
						title={props.labels.create}
						onClick={props.create}
					>
						<Icon name="plus" size="sm" />
					</IconOnlyButton>
				</SlideReveal>
			</TightClusterRow>
		</Show>
	);
};
