// ============================================
// ContractTypeCard — Composite (Depth 4)
// Tags: shows:card, shows:money, shows:diff, does:drag, does:edit, data:scalar, role:container
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only). Composes MutationSliders (Depth 3).
//
// ONE PROJECTED CONTRACT TYPE AS A CARD, ported from Thorcasting's Contracts
// builder (`contractTypeCard.tsx`, `newContractTypeCard.tsx`). Top to bottom:
//
//   [Name ______________]
//   (a warning, and short notes, when the page gives them)
//   [Avg amount] [Avg duration] [Cost share]   three vertical dials
//   [↶] [🗑]                        [Details]
//
// THE DIALS (`ContractTypeDials`) are the other builders' vertical dials
// (MutationSliders, readout beside, the figure typed in place). Each figure
// is in its own unit, so each is a row of ONE dial, side by side. A dial's
// prior mark is what the saved scenario states (`saved…`); none marks
// nothing. A `fresh` dial (a type not stated yet) has no prior and reads
// "New" under its figure. The cost dial draws only when `onCostPct` is given.
//
// MONEY IS INTEGER CENTS at the edges (`amountCents`, `onAmount`); the dial
// runs in whole dollars, as every builder's does, and rounds once here.
//
// The card holds no state and states no act: each control calls back with
// the figure it shows, and the page decides whether it is an edit. Details
// is a callback, not a dialog: the page owns what opens.
//
// NewContractTypeCard is the "+ New type" card beside the type cards: a
// title, the name, the same dials (fresh), and one primary button. The page
// holds the draft figures (controlled props).
//
// RemovedContractTypesCard stands where the removed types stood: one "Put
// back" button each. ContractTypeCardRow is the row all of these stand in: one
// row at the panel's height, the cards sharing its width.
//
// Data-only: every prop is call-site data, so there is no factory and no
// curried variant (the TooltipIconButton rule).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { For, type Component, createMemo, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { GhostButton, IconOnlyButton, PrimaryButton } from "../Button";
import { WarningAlert } from "../Feedback";
import { Icon } from "../Icon";
import { ThemedInput } from "../Inputs";
import {
	ActionSlot,
	ClusterRow,
	FillStretchRow,
	GrowFillBox,
	SpreadRow,
} from "../Layout";
import { type MutationEntity, MutationSliders } from "../MutationSliders";
import { AccentPanel } from "../Panel";
import { NoteText, TextTitle } from "../Text";
import "../../internal/style/rowDelete.css";

/** The dials' names. */
export const CONTRACT_TYPE_AMOUNT_LABEL = "Avg amount";
export const CONTRACT_TYPE_DURATION_LABEL = "Avg duration";
export const CONTRACT_TYPE_COST_LABEL = "Cost share";
/** The New type card's button. */
export const NEW_CONTRACT_TYPE_LABEL = "New contract type";

/** The two tracks a type's dials run on. */
export interface ContractTypeRanges {
	/** The amount dial's top, in cents. */
	readonly amountMaxCents: number;
	/** The amount dial's step, in cents. */
	readonly amountStepCents: number;
	/** The duration dial's top, in days. */
	readonly daysMax: number;
}

/** A warning the card draws under the name (e.g. a second line of the type). */
export interface ContractTypeWarning {
	readonly title: string;
	readonly description: string;
}

const COST_TOP_PCT = 100;
const WHOLE = 0;
const toDollars = (cents: number): number => cents / 100;
const toCents = (dollars: number): number => Math.round(dollars * 100);
const dollarsText = (dollars: number): string =>
	`$${dollars.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const daysText = (days: number): string => `${days.toLocaleString()} days`;
const pctText = (pct: number): string => `${pct.toLocaleString()}%`;

/** A dial's prior: the saved figure; with none, a fresh dial has no prior and
 *  a stated one takes its own figure (no mark, no difference). */
export const contractDialPriorOf = (
	saved: number | null,
	own: number,
	fresh: boolean,
): number | null => saved ?? (fresh ? null : own);

export interface ContractTypeDialsProps {
	/** Whose dials these are: the type's id. */
	readonly id: string;
	/** A type not stated yet: no prior, the dials read "New". */
	readonly fresh?: boolean;
	/** The amount shown, in cents, and what the saved scenario states (or null). */
	readonly amountCents: number;
	readonly savedAmountCents: number | null;
	readonly onAmount: (cents: number) => void;
	/** The duration shown, in days, and what the saved scenario states (or null). */
	readonly days: number;
	readonly savedDays: number | null;
	readonly onDays: (days: number) => void;
	readonly ranges: ContractTypeRanges;
	/** A gesture ended: the pointer was released, or a key finished its step. */
	readonly onSettled?: () => void;
	/** The cost share, a whole percent; the dial draws only with `onCostPct`. */
	readonly costPct?: number;
	readonly savedCostPct?: number;
	readonly onCostPct?: (pct: number) => void;
}

/** A type's vertical dials: Avg amount, Avg duration and (optional) Cost share. */
export const ContractTypeDials: Component<ContractTypeDialsProps> = (props) => {
	const fresh = (): boolean => props.fresh === true;
	const amountTop = (): number => toDollars(props.ranges.amountMaxCents);
	const amount = createMemo<MutationEntity[]>(() => [
		{
			id: `${props.id}:amount`,
			label: CONTRACT_TYPE_AMOUNT_LABEL,
			old: contractDialPriorOf(
				props.savedAmountCents === null
					? null
					: toDollars(props.savedAmountCents),
				toDollars(props.amountCents),
				fresh(),
			),
			value: toDollars(props.amountCents),
			range: [0, amountTop()],
		},
	]);
	const duration = createMemo<MutationEntity[]>(() => [
		{
			id: `${props.id}:duration`,
			label: CONTRACT_TYPE_DURATION_LABEL,
			old: contractDialPriorOf(props.savedDays, props.days, fresh()),
			value: props.days,
			range: [0, props.ranges.daysMax],
		},
	]);
	const cost = createMemo<MutationEntity[]>(() => [
		{
			id: `${props.id}:cost`,
			label: CONTRACT_TYPE_COST_LABEL,
			old: props.savedCostPct ?? props.costPct ?? 0,
			value: props.costPct ?? 0,
			range: [0, COST_TOP_PCT],
		},
	]);
	return (
		<FillStretchRow>
			<MutationSliders
				entities={amount()}
				domain={[0, amountTop()]}
				snap={toDollars(props.ranges.amountStepCents)}
				format={dollarsText}
				readout="beside"
				precision={WHOLE}
				onChange={(_id: string, dollars: number) =>
					props.onAmount(toCents(dollars))
				}
				onChangeEnd={() => props.onSettled?.()}
			/>
			<MutationSliders
				entities={duration()}
				domain={[0, props.ranges.daysMax]}
				snap={1}
				format={daysText}
				readout="beside"
				precision={WHOLE}
				onChange={(_id: string, days: number) => props.onDays(Math.round(days))}
				onChangeEnd={() => props.onSettled?.()}
			/>
			<Show when={props.onCostPct}>
				{(onCostPct) => (
					<MutationSliders
						entities={cost()}
						domain={[0, COST_TOP_PCT]}
						snap={1}
						format={pctText}
						readout="beside"
						precision={WHOLE}
						onChange={(_id: string, pct: number) =>
							onCostPct()(Math.round(pct))
						}
						onChangeEnd={() => props.onSettled?.()}
					/>
				)}
			</Show>
		</FillStretchRow>
	);
};

export interface ContractTypeCardProps {
	readonly id: string;
	readonly name: string;
	readonly amountCents: number;
	readonly savedAmountCents: number | null;
	readonly days: number;
	readonly savedDays: number | null;
	readonly ranges: ContractTypeRanges;
	/** The cost share, a whole percent, and the saved one. */
	readonly costPct: number;
	readonly savedCostPct: number;
	/** The page holds a change to this type: Reset is live. */
	readonly touched: boolean;
	/** Drawn under the name when given. */
	readonly warning?: ContractTypeWarning | null;
	/** Short notes under the name, one line each ("Forecast defaults: 30/70 split"). */
	readonly notes?: readonly string[];
	/** The name, on change (Enter or blur). */
	readonly onName: (name: string) => void;
	readonly onAmount: (cents: number) => void;
	readonly onDays: (days: number) => void;
	readonly onCostPct: (pct: number) => void;
	readonly onSettled?: () => void;
	readonly onReset: () => void;
	readonly onRemove: () => void;
	/** The Details button; absent, no button. */
	readonly onDetails?: () => void;
}

/** What the pointer reveals on the card's two icons. */
export const contractTypeResetHint = (name: string): string =>
	`Put ${name} back to what the saved scenario states`;
export const contractTypeRemoveHint = (name: string): string =>
	`Remove ${name} from the draft. Its signed contracts stay; the tab offers to put it back.`;

/** One contract type: name, dials, reset, remove, details. */
export const ContractTypeCard: Component<ContractTypeCardProps> = (props) => (
	<AccentPanel fill class="sui-delete-row" data-contract-type-card={attrValue(props.id)}>
		<ActionSlot>
			<ThemedInput
				label="Name"
				value={props.name}
				onChange={(e) => props.onName(e.currentTarget.value)}
			/>
		</ActionSlot>
		<Show when={props.warning}>
			{(w) => <WarningAlert title={w().title} description={w().description} />}
		</Show>
		<For each={props.notes}>{(note) => <NoteText>{note}</NoteText>}</For>
		<GrowFillBox>
			<ContractTypeDials
				id={props.id}
				amountCents={props.amountCents}
				savedAmountCents={props.savedAmountCents}
				onAmount={props.onAmount}
				days={props.days}
				savedDays={props.savedDays}
				onDays={props.onDays}
				ranges={props.ranges}
				costPct={props.costPct}
				savedCostPct={props.savedCostPct}
				onCostPct={props.onCostPct}
				{...(props.onSettled === undefined
					? {}
					: { onSettled: props.onSettled })}
			/>
		</GrowFillBox>
		<SpreadRow>
			<ClusterRow>
				<IconOnlyButton
					aria-label={`Reset ${props.name}`}
					title={contractTypeResetHint(props.name)}
					disabled={!props.touched}
					onClick={() => props.onReset()}
				>
					<Icon name="undo" />
				</IconOnlyButton>
				<IconOnlyButton
					class="sui-delete-mark"
					aria-label={`Remove ${props.name}`}
					title={contractTypeRemoveHint(props.name)}
					onClick={() => props.onRemove()}
				>
					<Icon name="trash" />
				</IconOnlyButton>
			</ClusterRow>
			<Show when={props.onDetails}>
				{(onDetails) => (
					<GhostButton onClick={() => onDetails()()}>Details</GhostButton>
				)}
			</Show>
		</SpreadRow>
	</AccentPanel>
);

export interface NewContractTypeCardProps {
	/** The draft name, amount (cents) and duration (days); the page holds them. */
	readonly name: string;
	readonly amountCents: number;
	readonly days: number;
	readonly ranges: ContractTypeRanges;
	readonly onName: (name: string) => void;
	readonly onAmount: (cents: number) => void;
	readonly onDays: (days: number) => void;
	readonly onSettled?: () => void;
	/** The primary button, and Enter in the name. */
	readonly onAdd: () => void;
}

const NEW_TYPE_ID = "new-type";

/** Enter in the name submits, as the primary button does. */
const onEnterKey =
	(run: () => void): JSX.EventHandler<HTMLDivElement, KeyboardEvent> =>
	(e) => {
		if (e.key === "Enter") run();
	};

/** The "+ New type" card: a name, the same dials (fresh) and New contract type. */
export const NewContractTypeCard: Component<NewContractTypeCardProps> = (
	props,
) => (
	<AccentPanel fill data-new-contract-type-card="">
		<TextTitle>+ New type</TextTitle>
		<ActionSlot onKeyDown={onEnterKey(() => props.onAdd())}>
			<ThemedInput
				label="Name"
				placeholder="Exterior"
				value={props.name}
				onInput={(e) => props.onName(e.currentTarget.value)}
			/>
		</ActionSlot>
		<GrowFillBox>
			<ContractTypeDials
				id={NEW_TYPE_ID}
				fresh
				amountCents={props.amountCents}
				savedAmountCents={null}
				onAmount={props.onAmount}
				days={props.days}
				savedDays={null}
				onDays={props.onDays}
				ranges={props.ranges}
				{...(props.onSettled === undefined
					? {}
					: { onSettled: props.onSettled })}
			/>
		</GrowFillBox>
		<PrimaryButton onClick={() => props.onAdd()}>
			{NEW_CONTRACT_TYPE_LABEL}
		</PrimaryButton>
	</AccentPanel>
);

/** What the way back for a removed type is called. */
export const contractTypePutBackLabel = (name: string): string =>
	`Put back ${name}`;

export interface RemovedContractTypesCardProps {
	/** The types the draft removes. */
	readonly types: readonly { readonly id: string; readonly name: string }[];
	readonly onPutBack: (id: string) => void;
}

/** The types the draft removes, each with its way back. */
export const RemovedContractTypesCard: Component<
	RemovedContractTypesCardProps
> = (props) => (
	<AccentPanel fill data-removed-contract-types="">
		<TextTitle>Removed</TextTitle>
		<For keyed={false} each={props.types}>
			{(type) => (
				<GhostButton onClick={() => props.onPutBack(type().id)}>
					{contractTypePutBackLabel(type().name)}
				</GhostButton>
			)}
		</For>
	</AccentPanel>
);

/** The row the contract type cards stand in: the panel's height, equal widths. */
export const ContractTypeCardRow: Component<{ readonly children: JSX.Element }> = (
	props,
) => <FillStretchRow equal>{props.children}</FillStretchRow>;
