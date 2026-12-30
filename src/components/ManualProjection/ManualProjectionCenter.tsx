// ============================================
// ManualProjectionCenter — Composite (Depth 2). UNSTABLE: exported from `/unstable` only.
// Tags: shows:header, shows:card, shows:notice, shows:legend, does:click, data:list, role:section
// Promoted 2026-10-26 on the owner's word, pending Peter's review.
//
// The center pieces of the Manual (projection) step.
// `ManualProjectionHeader`: the done alert, the drop warning, the group
// title with its reason badge, and two muted lines. `ManualChartLegend`: the
// legend of the lane chart. `ManualSuggestionCards`: the new config
// suggestions, each with Add; a card may carry amount guesses as chips
// (`options`, the `picked` one pressed) and a muted `reason` line. `ManualConfigCards`: the group's configs, each
// with edit and delete icon buttons. Each card list has its section title
// and an empty state.
//
// No CSS. Composes SuccessAlert, WarningAlert, SmStatusBadge, Legend,
// CompactSurface, LooseFillCardGrid, WrapRow, IconOnlyButton, Icon, SmallButton,
// SmallOutlinedButton, MutedEmptyState, Layout variants and Text variants.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { findIndex } from "../../fn";
import { SmStatusBadge } from "../Badge";
import { IconOnlyButton, SmallButton, SmallOutlinedButton } from "../Button";
import { MutedEmptyState, SuccessAlert, WarningAlert } from "../Feedback";
import { Icon } from "../Icon";
import {
	ClusterRow,
	ContentStack,
	LooseFillCardGrid,
	SpreadRow,
	TightStack,
	WrapRow,
} from "../Layout";
import { Legend } from "../Legend";
import { CompactSurface } from "../Surface";
import {
	MonoMeta,
	MonoValue,
	MutedBody,
	SectionTitle,
	TextSublabel,
	TextTitle,
} from "../Text";
import type { ManualConfig, ManualDoneNotice, ManualSuggestion } from "./types";
import "../../internal/style/rowDelete.css";

export interface ManualProjectionHeaderProps {
	readonly title: string;
	/** The reason badge text. */
	readonly why: string;
	/** True shows the reason badge as a warning. */
	readonly whyWarn: boolean;
	readonly sub: string;
	/** A second muted line. Empty for none. */
	readonly desc: string;
	/** The done alert. Absent when the review is not done. */
	readonly done?: ManualDoneNotice;
	readonly onDone?: () => void;
	/** A warning line. Empty or absent for none. */
	readonly dropNote?: string;
}

export const ManualProjectionHeader: Component<ManualProjectionHeaderProps> = (
	props,
) => (
	<ContentStack>
		<Show when={props.done}>
			{(done) => (
				<SuccessAlert
					title={done().title}
					description={done().text}
					action={
						<SmallButton onClick={() => props.onDone?.()}>
							{done().next}
						</SmallButton>
					}
				/>
			)}
		</Show>
		<Show when={props.dropNote}>
			<WarningAlert description={props.dropNote} />
		</Show>
		<TightStack>
			<ClusterRow>
				<TextTitle>{props.title}</TextTitle>
				<SmStatusBadge
					variant={props.whyWarn ? "warning" : "compliant"}
					label={props.why}
				/>
			</ClusterRow>
			<MutedBody>{props.sub}</MutedBody>
			<Show when={props.desc}>
				<MutedBody>{props.desc}</MutedBody>
			</Show>
		</TightStack>
	</ContentStack>
);

const LEGEND = [
	{ label: "On time", color: "var(--sui-success)" },
	{ label: "Late", color: "var(--sui-warning)" },
	{ label: "Catch-up", color: "var(--sui-warning)", line: { dash: "3 3" } },
	{ label: "Missing", color: "var(--sui-danger)" },
];

/** The legend of the LaneChart marks. */
export const ManualChartLegend: Component = () => <Legend items={LEGEND} />;

/** The option index of the chip that holds `el` (or is it), or null. */
const chipIndex = (el: EventTarget | null): number | null => {
	const n = el instanceof Element ? el.closest("[data-option-index]") : null;
	const v = n?.getAttribute("data-option-index");
	return v === null || v === undefined ? null : Number(v);
};

/** A suggestion's amount guesses as pressable chips. */
const SuggestionOptions: Component<{
	s: ManualSuggestion;
	onPick?: (suggestionKey: string, optionKey: string) => void;
	/** Called with a chip's index on hover or focus; with the picked index on leave. */
	onChip?: (optionIndex: number | null) => void;
	/** The picked option's index, or null. */
	pickedIndex: number | null;
}> = (props) => (
	<Show when={(props.s.options?.length ?? 0) > 0}>
		<WrapRow role="group" aria-label={`${props.s.title} amount guesses`}>
			<For each={props.s.options}>
				{(o, i) => (
					<SmallButton
						casing="normal"
						active={o.key === props.s.picked}
						aria-pressed={attrValue(o.key === props.s.picked)}
						onPointerEnter={() => props.onChip?.(i())}
						onPointerLeave={() => props.onChip?.(props.pickedIndex)}
						data-option-index={attrValue(i())}
						onClick={() => props.onPick?.(props.s.key, o.key)}
					>
						{o.label} <MonoMeta>{o.amount}</MonoMeta>
					</SmallButton>
				)}
			</For>
		</WrapRow>
	</Show>
);

export const ManualSuggestionCards: Component<{
	items: readonly ManualSuggestion[];
	onAdd: (key: string) => void;
	/** Called when the user picks an amount guess on a card. */
	onPickOption?: (suggestionKey: string, optionKey: string) => void;
	/**
	 * A hover preview. Called with the card's key and an option index:
	 * on pointer enter or focus-within of a card, with the picked option's
	 * index (null when the card has no picked option); while a chip is hovered
	 * or focused, with that chip's index; and with `(null, null)` when the
	 * pointer and the focus both leave the card.
	 */
	onPreview?: (suggestionKey: string | null, optionIndex: number | null) => void;
}> = (props) => (
	<ContentStack>
		<SectionTitle>NEW CONFIG SUGGESTIONS</SectionTitle>
		<Show
			when={props.items.length > 0}
			fallback={
				<MutedEmptyState message="Every payment in this group is matched. Nothing to suggest." />
			}
		>
			<LooseFillCardGrid>
				<For each={props.items}>
					{(s) => {
						const picked = (): number | null => {
							const i = findIndex((o: { key: string }) => o.key === s.picked, s.options ?? []);
							return i < 0 ? null : i;
						};
						return (
						<CompactSurface
							onPointerEnter={() => props.onPreview?.(s.key, picked())}
							onPointerLeave={() => props.onPreview?.(null, null)}
							onFocusIn={(e: FocusEvent) =>
								props.onPreview?.(s.key, chipIndex(e.target) ?? picked())}
							onFocusOut={(e: FocusEvent) =>
								e.currentTarget instanceof Node &&
								e.relatedTarget instanceof Node &&
								e.currentTarget.contains(e.relatedTarget)
									? undefined
									: props.onPreview?.(null, null)}
						>
							<TightStack>
								<TextTitle>{s.title}</TextTitle>
								<MonoValue>{s.amount}</MonoValue>
								<MutedBody>{s.sub}</MutedBody>
								<SuggestionOptions
									s={s}
									onPick={props.onPickOption}
									pickedIndex={picked()}
									onChip={(i) => props.onPreview?.(s.key, i)}
								/>
								<Show when={s.reason}>
									<TextSublabel>{s.reason}</TextSublabel>
								</Show>
								<SmallOutlinedButton onClick={() => props.onAdd(s.key)}>
									Add
								</SmallOutlinedButton>
							</TightStack>
						</CompactSurface>
						);
					}}
				</For>
			</LooseFillCardGrid>
		</Show>
	</ContentStack>
);

const ConfigCard: Component<{
	cfg: ManualConfig;
	onEdit: (key: string) => void;
	onDelete: (key: string) => void;
	onPreview?: (configKey: string | null) => void;
}> = (props) => (
	<CompactSurface
		class="sui-delete-row"
		onPointerEnter={() => props.onPreview?.(props.cfg.key)}
		onPointerLeave={() => props.onPreview?.(null)}
		onFocusIn={() => props.onPreview?.(props.cfg.key)}
		onFocusOut={(e: FocusEvent) =>
			e.currentTarget instanceof Node &&
			e.relatedTarget instanceof Node &&
			e.currentTarget.contains(e.relatedTarget)
				? undefined
				: props.onPreview?.(null)}
	>
		<TightStack>
			<SpreadRow>
				<TextTitle>{props.cfg.name}</TextTitle>
				<ClusterRow>
					<IconOnlyButton
						aria-label={attrValue(props.cfg.editLabel)}
						title={props.cfg.editLabel}
						onClick={() => props.onEdit(props.cfg.key)}
					>
						<Icon name="edit" size="sm" />
					</IconOnlyButton>
					<IconOnlyButton
						class="sui-delete-mark"
						aria-label={attrValue(props.cfg.deleteLabel)}
						title={props.cfg.deleteLabel}
						onClick={() => props.onDelete(props.cfg.key)}
					>
						<Icon name="trash" size="sm" />
					</IconOnlyButton>
				</ClusterRow>
			</SpreadRow>
			<MonoValue>{props.cfg.amount}</MonoValue>
			<MutedBody>{props.cfg.sub}</MutedBody>
		</TightStack>
	</CompactSurface>
);

export const ManualConfigCards: Component<{
	items: readonly ManualConfig[];
	onEdit: (key: string) => void;
	/** Called on the delete button. The consumer asks to confirm. */
	onDelete: (key: string) => void;
	/**
	 * Called with the card's config key when the pointer or the focus enters a
	 * card, and with `null` when both leave it.
	 */
	onPreview?: (configKey: string | null) => void;
}> = (props) => (
	<ContentStack>
		<SectionTitle>CONFIGS</SectionTitle>
		<Show
			when={props.items.length > 0}
			fallback={
				<MutedEmptyState message="No configs yet. Add one from the suggestions." />
			}
		>
			<LooseFillCardGrid>
				<For each={props.items}>
					{(c) => (
						<ConfigCard
							cfg={c}
							onEdit={props.onEdit}
							onDelete={props.onDelete}
							onPreview={props.onPreview}
						/>
					)}
				</For>
			</LooseFillCardGrid>
		</Show>
	</ContentStack>
);
