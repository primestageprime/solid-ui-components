// ============================================
// AssetDetails — Composite (Depth 2)
// Tags: shows:field, shows:money, does:edit, does:toggle, does:multi-select, data:scalar, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// WHAT AN ASSET CARD'S MORE OPENS, ported from Thorcasting's `assetCard.tsx`
// (the asset details modal). Top to bottom:
//
//   [Asset ____] [Paid to ____]  Enable ⬤  [🗑]
//   From Mar 2027
//   [Unit cost] × [Quantity] = Total $48,000
//   Used by [Roofing, Exterior ▾]
//   Acquisition  [Buy | Loan | Lease | Rent]
//   [Deposit] [Payment] [Months]      the way's terms, or "Paid in full …"
//
// Data-only: the page reads every figure at its month and lands each edit.
// Money is integer cents (`priceCents`, a money term's `value`); the fields
// run in whole dollars and round once here. The total is the caller's
// (`totalCents`; null shows "—").
// ============================================
import { type Component, createMemo, For, Show } from "solid-js";
import { IconOnlyButton } from "../Button";
import { Icon } from "../Icon";
import { ThemedInput } from "../Inputs";
import { ClusterRow, FieldWrapRow, SpacedStack, TightStack } from "../Layout";
import {
	MultiSelectFilter,
	type MultiSelectOption,
} from "../MultiSelectFilter";
import { SegmentedControl } from "../SegmentedControl";
import { find, pluck } from "../../fn";
import { TextBody, TextLabel, TextSublabel } from "../Text";
import { SmallThemedNumberInput } from "../ThemedNumberInput";
import { LeftTruthToggle } from "../Toggle";
import { Tooltip } from "../Tooltip";

/** One of the way's terms: money in cents, or a count (months). */
export interface AssetTerm {
	readonly id: string;
	readonly label: string;
	readonly kind: "money" | "count";
	readonly value: number;
	/** What the term means, on the pointer. */
	readonly hint?: string;
}

export interface AssetDetailsProps {
	/** A stable id for the fields' names. */
	readonly id: string;
	readonly name: string;
	/** Who is paid. The "Paid to" field draws only with `onVendor`. */
	readonly vendor?: string;
	readonly inUse: boolean;
	/** The month the details read and write at, worded ("Mar 2027"). */
	readonly monthLabel: string;
	readonly priceCents: number;
	readonly quantity: number;
	/** Unit cost × quantity, in cents; null while the page has none. */
	readonly totalCents: number | null;
	readonly format: (cents: number) => string;
	/** What can use the asset, and what does. */
	readonly usedByOptions: readonly MultiSelectOption[];
	readonly usedBy: readonly string[];
	/** The ways to acquire it, and the one shown ("" for none). */
	readonly acquisitions: readonly {
		readonly value: string;
		readonly label: string;
	}[];
	readonly acquisition: string;
	/** The terms of the way in use at the month. Empty: paid in full. Null:
	 *  nothing is in use then, so the panel says nothing of payment. */
	readonly terms: readonly AssetTerm[] | null;
	/** What the pointer reveals on "From <month>", Used by and Acquisition. */
	readonly monthHint?: string;
	readonly usedByHint?: string;
	readonly acquisitionHint?: string;
	readonly onName: (name: string) => void;
	readonly onVendor?: (vendor: string) => void;
	readonly onInUse: (on: boolean) => void;
	readonly onPrice: (cents: number) => void;
	readonly onQuantity: (quantity: number) => void;
	readonly onUsedBy: (next: string[]) => void;
	readonly onAcquisition: (value: string) => void;
	/** A term's new value: cents for money, a whole count otherwise. */
	readonly onTerm: (id: string, value: number) => void;
	readonly onRemove: () => void;
}

const toDollars = (cents: number): number => cents / 100;
const toCents = (dollars: number): number => Math.round(dollars * 100);

/** A term's field value, and the value an edit states. */
const termShown = (t: AssetTerm): number =>
	t.kind === "money" ? toDollars(t.value) : t.value;
const termStated = (t: AssetTerm, n: number | undefined): number =>
	t.kind === "money" ? toCents(n ?? 0) : Math.max(1, Math.round(n ?? 1));

/** Pass an edit on only when it moves the figure. A number field reports
 *  its value as it mounts; forwarding that echo made a page that rebuilds
 *  its cards on each edit remount the fields, which echoed again, forever
 *  (the AssetCard showcase hung the tab, 2026-12-18). */
const whenMoved = <T,>(shown: T, next: T, state: (next: T) => void): void => {
	if (next !== shown) state(next);
};

/** The term fields, KEYED BY ID: a page rebuilds its terms on every edit, and
 *  a row over the objects would remount the field that is being typed in. */
const TermFields: Component<Pick<AssetDetailsProps, "id" | "onTerm"> & { terms: readonly AssetTerm[] }> = (props) => {
	const ids = createMemo(() => pluck("id", props.terms), [], {
		equals: (a: readonly string[], b: readonly string[]) => a.join("\n") === b.join("\n"),
	});
	const termOf = (id: string): AssetTerm | undefined => find((t) => t.id === id, props.terms);
	return (
		<FieldWrapRow>
			<For each={ids()}>
				{(id) => (
					<Show when={termOf(id)}>
						{(t) => (
							<Tooltip content={t().hint ?? t().label} triggerAs="span">
								<SmallThemedNumberInput
									name={`${props.id}-${id}`}
									label={t().label}
									min={t().kind === "count" ? 1 : 0}
									step={t().kind === "count" ? 1 : 100}
									value={() => termShown(t())}
									onChange={(n) =>
										whenMoved(t().value, termStated(t(), n), (v) => props.onTerm(id, v))
									}
								/>
							</Tooltip>
						)}
					</Show>
				)}
			</For>
		</FieldWrapRow>
	);
};

/** The asset's full editor: name, payee, switch, cost × quantity, uses, acquisition, terms. */
export const AssetDetails: Component<AssetDetailsProps> = (props) => (
	<SpacedStack>
		<FieldWrapRow>
			<ThemedInput
				label="Asset"
				value={props.name}
				onChange={(e) => props.onName(e.currentTarget.value)}
			/>
			<Show when={props.onVendor}>
				{(onVendor) => (
					<ThemedInput
						label="Paid to"
						value={props.vendor ?? ""}
						onChange={(e) => onVendor()(e.currentTarget.value)}
					/>
				)}
			</Show>
			<LeftTruthToggle
				label="Enable"
				checked={props.inUse}
				title={
					props.inUse ? "In this scenario" : "Off: the card writes no lines"
				}
				onCheckedChange={(on: boolean) => props.onInUse(on)}
			/>
			<IconOnlyButton
				aria-label={`Remove ${props.name}`}
				title={`Remove ${props.name}`}
				onClick={() => props.onRemove()}
			>
				<Icon name="trash" size="sm" />
			</IconOnlyButton>
		</FieldWrapRow>
		<TextSublabel title={props.monthHint ?? "Pick another month on the page to edit it"}>
			From {props.monthLabel}
		</TextSublabel>
		<FieldWrapRow>
			<SmallThemedNumberInput
				name={`${props.id}-price`}
				label="Unit cost"
				min={0}
				step={500}
				value={() => toDollars(props.priceCents)}
				onChange={(n) => whenMoved(props.priceCents, toCents(n ?? 0), props.onPrice)}
			/>
			<TextBody>×</TextBody>
			<SmallThemedNumberInput
				name={`${props.id}-quantity`}
				label="Quantity"
				min={0}
				step={1}
				value={() => props.quantity}
				onChange={(n) =>
					whenMoved(props.quantity, Math.max(0, Math.round(n ?? 0)), props.onQuantity)
				}
			/>
			<TextBody>=</TextBody>
			<TightStack>
				<TextSublabel>Total</TextSublabel>
				<TextLabel>
					{props.totalCents === null ? "—" : props.format(props.totalCents)}
				</TextLabel>
			</TightStack>
		</FieldWrapRow>
		<ClusterRow title={props.usedByHint}>
			<MultiSelectFilter
				label="Used by"
				options={props.usedByOptions}
				selected={props.usedBy}
				onChange={(next: string[]) => props.onUsedBy(next)}
			/>
		</ClusterRow>
		<TightStack>
			<TextSublabel title={props.acquisitionHint}>Acquisition</TextSublabel>
			<SegmentedControl
				options={[...props.acquisitions]}
				value={props.acquisition}
				onValueChange={(v: string) => whenMoved(props.acquisition, v, props.onAcquisition)}
			/>
		</TightStack>
		<Show when={props.terms}>
			{(terms) => (
				<Show
					when={terms().length > 0}
					fallback={<TextSublabel>Paid in full when it lands.</TextSublabel>}
				>
					<TermFields id={props.id} terms={terms()} onTerm={props.onTerm} />
				</Show>
			)}
		</Show>
	</SpacedStack>
);
