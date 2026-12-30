// ============================================
// DialFoot — everything under a MutationDial's dial: the muted readout, the
// amount and the round buttons. Composite (Depth 2), private to MutationDial;
// lowercase so it is not a component entry. Split out of dial.tsx
// (2026-12-02) when the filling layout arrived, to keep that file under 500
// lines.
//
// TWO LAYOUTS:
//   • STACKED (the default): every muted line ABOVE the amount ("3 × $72K"
//     over "$216K"), the amount over its flag line, then the footer.
//   • FILL (MutationDial `fill`, the approved payroll prototype, version 82,
//     owner 2026-12-02): three rows of stated height (stripRows.ts) — ONE
//     muted line at the bottom of a 16px row, where the `flag` (the OFF
//     RANGE tag) REPLACES the line when the consumer gives one; the total on
//     an 18px row, the same 14px bold figure on a role card and a group card;
//     and the 30px buttons at the bottom of a 36px row.
// ============================================
import { For, type Component, Show } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import {
	AmountSlotRow,
	DialFigureStack,
	DialMathStack,
	FlagLineRow,
	StripFooterRow,
	StripReadoutRow,
	StripTotalRow,
} from "../Layout";
import { SliderField } from "../Slider";
import {
	DialMathText,
	DialTotalText,
	EllipsisMonoValue,
	ReservedDialMathText,
	StripReadoutText,
} from "../Text";
import { DialFooter, type DialFooterProps } from "./dialFooter";

/** A non-breaking space: an empty text slot keeps its line with it. */
const NBSP = " ";

export interface DialFootProps {
	/** The filling layout (MutationDial `fill`). */
	fill: boolean;
	/** The muted lines, one per entry; the filling layout shows the first. */
	lines: readonly string[];
	/** The amount, formatted. */
	amount: string;
	/** The text the field edits. */
	editValue: string;
	/** The entity's label, for the field's accessible name. */
	label: string;
	/** The entity is off its range: the amount takes the warning colour. */
	offRange: boolean;
	/** The amount can be typed. */
	typable: boolean;
	onType?: (text: string) => void;
	/** The flag: `undefined` for no flag line, `null` for an empty one. */
	flag?: JSX.Element | null;
	/** The footer's buttons. */
	footer: DialFooterProps;
}

export const DialFoot: Component<DialFootProps> = (props) => {
	const tone = (): "warning" | undefined =>
		props.offRange ? "warning" : undefined;

	/** The amount, typed or static, at the given field size. */
	const amount = (
		field: "lg" | "total",
		still: () => JSX.Element,
	): JSX.Element => (
		<Show when={props.typable} fallback={still()}>
			<SliderField
				label={`${props.label} amount`}
				value={props.amount}
				editValue={props.editValue}
				size={field}
				tone={tone()}
				onCommit={(text) => props.onType?.(text)}
			/>
		</Show>
	);

	const stacked = (): JSX.Element => (
		<>
			{/* Each muted line is ALWAYS RENDERED and merely hidden when it has
          nothing to say (Peter, 2026-09-16), so the control never moves. */}
			<DialMathStack>
				<For keyed={false} each={props.lines}>
					{(line) => (
						<Dynamic
							component={line() === "" ? ReservedDialMathText : DialMathText}
							title={line() || undefined}
						>
							{line() || NBSP}
						</Dynamic>
					)}
				</For>
			</DialMathStack>
			<DialFigureStack>
				<AmountSlotRow>
					{amount("lg", () => (
						<EllipsisMonoValue title={props.amount}>
							{props.amount}
						</EllipsisMonoValue>
					))}
				</AmountSlotRow>
				<Show when={props.flag !== undefined}>
					<FlagLineRow>{props.flag}</FlagLineRow>
				</Show>
			</DialFigureStack>
			<DialFooter {...props.footer} />
		</>
	);

	const first = (): string => props.lines[0] ?? "";

	const filled = (): JSX.Element => (
		<>
			<StripReadoutRow>
				<Show
					when={props.flag}
					fallback={
						<StripReadoutText title={first() || undefined}>
							{first() || NBSP}
						</StripReadoutText>
					}
				>
					{props.flag}
				</Show>
			</StripReadoutRow>
			<StripTotalRow>
				{amount("total", () => (
					<DialTotalText title={props.amount} tone={tone()}>
						{props.amount}
					</DialTotalText>
				))}
			</StripTotalRow>
			<StripFooterRow>
				<DialFooter {...props.footer} />
			</StripFooterRow>
		</>
	);

	return (
		<Show when={props.fill} fallback={stacked()}>
			{filled()}
		</Show>
	);
};
