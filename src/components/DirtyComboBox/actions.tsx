// DirtyComboBox's action clusters: the ✓ ↺ + beside a title-size name
// (TitleActions) and the md reset/create slot after the combo
// (ResetCreateSlot). Both read one ActionsProps that the body derives.
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { PendingBadge } from "../Badge";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { VerticalDivider } from "../Divider";
import { Icon } from "../Icon";
import { ClusterRow, TightClusterRow } from "../Layout";
import { SlideReveal } from "../SlideReveal";
import { TooltipIconButton } from "../TooltipIconButton";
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

/** TITLE SIZE (owner, 2026-12-09; the Material 3 header, 2026-12-17): the
 *  name is the page's title, plain text. While the draft is unsaved a badge
 *  says so, then one group of labelled buttons: Reset (a text button) and Save
 *  (the filled one). "New" is not here: it is the footer of the name's menu
 *  (`NewItemFooter`). The caller adds its own actions after the group. */
export const TitleActions: Component<ActionsProps> = (props) => (
	<ClusterRow>
		<SlideReveal when={props.view.canSave}>
			<PendingBadge label={props.labels.unsaved ?? "Unsaved changes"} />
		</SlideReveal>
		<Show when={props.view.canSave || props.view.canReset}>
			<VerticalDivider />
		</Show>
		<SlideReveal when={props.view.canReset && !props.spinning}>
			<SmallGhostButton aria-label={attrValue(props.labels.reset)} onClick={props.reset}>
				<TightClusterRow>
					<Icon name="undo" size="sm" />
					{props.labels.resetButton ?? props.labels.reset}
				</TightClusterRow>
			</SmallGhostButton>
		</SlideReveal>
		<SlideReveal when={props.view.canSave}>
			<SmallPrimaryButton
				aria-label={attrValue(props.saveLabel)}
				aria-busy={attrValue(props.busy)}
				onClick={props.save}
			>
				<Show when={props.spinning} fallback={props.labels.save}>
					<Icon name="spinner" size="sm" />
				</Show>
			</SmallPrimaryButton>
		</SlideReveal>
	</ClusterRow>
);

/** The name menu's footer at title size: "+ New …", shown while the caller
 *  can create (`onCreate` given and `view.canCreate`). */
export const NewItemFooter: Component<ActionsProps> = (props) => (
	<Show when={props.hasCreate && props.view.canCreate && !props.spinning}>
		<SmallGhostButton aria-label={attrValue(props.labels.create)} onClick={props.create}>
			<TightClusterRow>
				<Icon name="plus" size="sm" />
				{props.labels.create}
			</TightClusterRow>
		</SmallGhostButton>
	</Show>
);

/** The ↺ alone, or with `onCreate` the split [ ↺ reset | + new ]. */
export const ResetCreateSlot: Component<ActionsProps> = (props) => {
	const ResetButton = () => (
		<SlideReveal when={props.view.canReset && !props.spinning}>
			<TooltipIconButton
				icon="undo"
				label={props.labels.reset}
				onClick={props.reset}
			/>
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
					<TooltipIconButton
						icon="plus"
						label={props.labels.create ?? ""}
						onClick={props.create}
					/>
				</SlideReveal>
			</TightClusterRow>
		</Show>
	);
};
