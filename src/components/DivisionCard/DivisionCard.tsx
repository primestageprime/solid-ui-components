// ============================================
// DivisionCard — Composite (Depth 3)
// Tags: shows:card, shows:money, shows:placeholder, does:toggle, does:select, data:scalar, role:container
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only). Composes FixedCard and GapBox (Depth 2),
// ScenarioGlyph, TruthToggle and Tooltip (Depth 1).
//
// ONE DIVISION ON THE DIVISIONS BUILDER, ported from Thorcasting's
// `divisionCard.tsx` (the "Chart bar" card). A FixedCard, top to bottom:
//
//   [▲ Roofing]                [Enabled ⬤]   or "Signed work only"
//   ┌ the division's chart bar ┐               revenue up, expenses down
//   Fixed $0 · Per unit $112k
//
// The swatch is the division's chart mark (`mark`: shape and colour): filled when
// enabled, hollow when not; a disabled division's name turns secondary.
// A click on the card focuses it (`onFocus`); the switch does not.
//
// THE BAR IS A GAP. The app draws it as its own SVG (a diverging bar with a
// Profit or Loss slice on $0, the marker at the net and callout labels). No
// SUI Primitive draws that, and a Composite may draw no SVG, so the card
// shows a GapBox with the bar's figures until a Primitive lands.
//
// Money is integer cents through the caller's `format`.
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, Show } from "solid-js";
import { ScenarioGlyph } from "../Badge";
import type { Descriptor } from "../Chart";
import { FixedCard } from "../FixedCard";
import { GapBox } from "../GapBox";
import { ClusterRow, SpreadRow, TightStack } from "../Layout";
import { TextLabel, TextSublabel } from "../Text";
import { TruthToggle } from "../Toggle";
import { Tooltip } from "../Tooltip";

export interface DivisionCardProps {
	/** The division's name. */
	readonly label: string;
	/** The division's chart mark: its shape and its CSS colour (`size` unused). */
	readonly mark: Descriptor;
	/** On in the selected segment. */
	readonly enabled: boolean;
	/** The card is the focused one. */
	readonly focused: boolean;
	/** The division has signed contracts only: no switch. */
	readonly signedOnly: boolean;
	/** Where the switch acts, worded ("from Mar 2027"). */
	readonly segmentWords: string;
	/** The window's totals, in cents. */
	readonly revenueCents: number;
	readonly fixedCents: number;
	readonly perUnitCents: number;
	readonly format: (cents: number) => string;
	readonly onFocus: () => void;
	readonly onEnabled: (on: boolean) => void;
}

const SIGNED_ONLY_TIP =
	"This division has signed contracts only, so there are no projected jobs to switch off.";
const FOOTER_TIP =
	"Fixed: costs this division carries whatever the number of jobs. Per unit: the costs that scale with its jobs.";
const switchTip = (segmentWords: string): string =>
	`Switches this division ${segmentWords}. Its projected jobs and their costs go; signed contracts finish out; shared costs stay.`;

/** The bar's figures: what the gap stands for. */
export const divisionBarOf = (p: {
	readonly revenueCents: number;
	readonly fixedCents: number;
	readonly perUnitCents: number;
}): { revenueCents: number; expenseCents: number; netCents: number } => {
	const expenseCents = p.fixedCents + p.perUnitCents;
	return { revenueCents: p.revenueCents, expenseCents, netCents: p.revenueCents - expenseCents };
};

/** One division: its mark and name, the switch, the chart bar and the cost split. */
export const DivisionCard: Component<DivisionCardProps> = (props) => (
	<FixedCard title={props.label} active={props.focused} onClick={() => props.onFocus()}>
		<TightStack>
			<SpreadRow>
				<ClusterRow>
					<ScenarioGlyph color={props.mark.color} shape={props.mark.shape} filled={props.enabled} />
					<Show when={props.enabled} fallback={<TextSublabel>{props.label}</TextSublabel>}>
						<TextLabel>{props.label}</TextLabel>
					</Show>
				</ClusterRow>
				<Show
					when={!props.signedOnly}
					fallback={
						<Tooltip content={SIGNED_ONLY_TIP} triggerAs="span">
							<TextSublabel>Signed work only</TextSublabel>
						</Tooltip>
					}
				>
					<Tooltip content={switchTip(props.segmentWords)} triggerAs="span">
						<TruthToggle
							label="Enabled"
							checked={props.enabled}
							onClick={(e: MouseEvent) => e.stopPropagation()}
							onCheckedChange={(on: boolean) => props.onEnabled(on)}
						/>
					</Tooltip>
				</Show>
			</SpreadRow>
			<GapBox
				title="Division chart bar"
				kind="visual"
				nearest="SlotStackChart"
				props={{ ...divisionBarOf(props), enabled: props.enabled }}
			/>
			<Tooltip content={FOOTER_TIP} triggerAs="span">
				<TextSublabel>{`Fixed ${props.format(props.fixedCents)} · Per unit ${props.format(props.perUnitCents)}`}</TextSublabel>
			</Tooltip>
		</TightStack>
	</FixedCard>
);
