// ============================================
// DivisionCard — Composite (Depth 3)
// Tags: shows:card, shows:money, shows:bar, does:toggle, does:select, data:scalar, role:container
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only). Composes FixedCard (Depth 2),
// ProfitLossBar, ScenarioGlyph, TruthToggle and Tooltip (Depth 1).
//
// ONE DIVISION ON THE DIVISIONS BUILDER, ported from Thorcasting's
// `divisionCard.tsx` (the "Chart bar" card). A FixedCard, top to bottom:
//
//   [▲ Roofing]                [Enabled ⬤]   or "Signed work only"
//   ┌ the division's chart bar ┐               revenue up, expenses down
//   Fixed $0 · Per unit $112k
//
// The swatch is the division's chart mark (`mark`: shape and colour).
// A click on the card focuses it (`onFocus`); the switch does not.
//
// The mark stays filled when the division is off: on a Divisions page a hollow
// mark means a loss. The name keeps its size and turns muted.
//
// THE PAGE STATES EVERY FIGURE: revenue, expenses, net and the cost split. The
// bar (`ProfitLossBar`) draws them; the card works out none.
//
// Money is integer cents through the caller's `format`.
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, Show } from "solid-js";
import { ScenarioGlyph } from "../Badge";
import type { Descriptor } from "../Chart";
import { FixedCard } from "../FixedCard";
import { ClusterRow, SpreadRow, TightStack } from "../Layout";
import { ProfitLossBar } from "../ProfitLossBar";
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
	readonly expenseCents: number;
	readonly netCents: number;
	/** The expenses split: what the footer names. */
	readonly fixedCents: number;
	readonly perUnitCents: number;
	/** What the pointer reveals on the split; a default says what each part is. */
	readonly splitHint?: string;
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

const REVENUE_TIP =
	"Everything this division brings in over the window: signed contracts and projected jobs.";
const EXPENSES_TIP =
	"What this division costs over the window: its fixed costs plus the costs that scale with its jobs.";
const netTip = (netCents: number): string =>
	netCents < 0 ? "Expenses less revenue over the window." : "Revenue less expenses over the window.";

/** One division: its mark and name, the switch, the chart bar and the cost split. */
export const DivisionCard: Component<DivisionCardProps> = (props) => (
	<FixedCard title={props.label} active={props.focused} onClick={() => props.onFocus()}>
		<TightStack>
			<SpreadRow>
				<ClusterRow>
					<ScenarioGlyph color={props.mark.color} shape={props.mark.shape} filled />
					<TextLabel data-name tone={props.enabled ? "default" : "muted"}>
						{props.label}
					</TextLabel>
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
			<ProfitLossBar
				name={props.label}
				mark={props.mark}
				revenueCents={props.revenueCents}
				expenseCents={props.expenseCents}
				netCents={props.netCents}
				format={props.format}
				enabled={props.enabled}
				netHint={netTip(props.netCents)}
				revenueHint={REVENUE_TIP}
				expenseHint={EXPENSES_TIP}
			/>
			<Tooltip content={props.splitHint ?? FOOTER_TIP} triggerAs="span">
				<TextSublabel>{`Fixed ${props.format(props.fixedCents)} · Per unit ${props.format(props.perUnitCents)}`}</TextSublabel>
			</Tooltip>
		</TightStack>
	</FixedCard>
);
