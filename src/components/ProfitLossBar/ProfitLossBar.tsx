// ============================================
// ProfitLossBar — Structural Primitive (Depth 1)
// Tags: shows:bar, shows:money, does:view, data:scalar, role:slot
// Owns CSS (ProfitLossBar.css). Composes ShapeGlyph (Chart, Depth 1).
//
// ONE FIGURE'S PROFIT OR LOSS AS A BAR ON $0. Revenue rises above the line,
// expenses hang below it. The Profit slice, or the hatched Loss slice, sits on
// the line and names itself: the word says which, never the colour alone. The
// totals stand at the bar's ends. The caller's mark stands at the net, solid
// for a profit and hollow for a loss. A slice too thin for its label gets a
// callout beside the bar. `enabled={false}` fades the bar and keeps the
// numbers.
//
// THE SCALE IS PER BAR: each bar fills its own box, so two bars are not
// comparable by height.
//
// THE PAGE STATES THE NET. The bar draws the three figures it is given and
// works out none of them. Money is integer cents through `format`.
//
// Colours are theme tokens: `--sui-pnl-bar`, `--sui-pnl-profit`,
// `--sui-pnl-loss`, and `--sui-pnl-on-profit` / `--sui-pnl-on-loss` for text.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, createMemo, createUniqueId, For, Show } from "solid-js";
import { type Descriptor, ShapeGlyph } from "../Chart/shapes";
import {
	type ProfitLossFigures,
	type ProfitLossSegment,
	type ProfitLossSegmentKind,
	profitLossLayoutOf,
	profitLossWordsOf,
} from "./geometry";
import "./ProfitLossBar.css";

export interface ProfitLossBarProps extends ProfitLossFigures {
	/** What the bar is about, for a screen reader. */
	readonly name: string;
	/** The mark at the net: its shape and colour (`size` unused). */
	readonly mark: Descriptor;
	readonly format: (cents: number) => string;
	/** Off: the bar fades and keeps its numbers. */
	readonly enabled: boolean;
	/** What the pointer reveals on the slice and on the two totals. */
	readonly netHint?: string;
	readonly revenueHint?: string;
	readonly expenseHint?: string;
	/** The drawing's box, in px. Baked in by a curried variant. */
	readonly width?: number;
	readonly height?: number;
}

/** The bar's place in the box: left of centre, so a callout has the room to its right. */
const BAR = { x: 52, w: 120 } as const;
const CENTRE = BAR.x + BAR.w / 2;
const RIGHT = BAR.x + BAR.w;
const LABEL_ROOM = { minTwo: 34, minOne: 15, line: 22 } as const;
/** The mark's drawn width, and its halo's and outline's. */
const MARK = 14.9;
const HALO_SOLID = 4;
const HALO_HOLLOW = 6;
const OUTLINE = 3.2;
/** A stretch never vanishes: a sliver still draws a line. */
const SLIVER = 0.75;

const PRIMARY = "var(--sui-text-primary)";
const SECONDARY = "var(--sui-text-secondary)";
/** A card's colour is see-through over the shell, so a mark that hides what is under it paints both. */
const UNDER = "var(--sui-bg-deep)";
const GROUND = "var(--sui-bg-secondary)";

const FILL: Readonly<Record<ProfitLossSegmentKind, string>> = {
	profit: "var(--sui-pnl-profit)",
	loss: "var(--sui-pnl-loss)",
	revenue: "var(--sui-pnl-bar)",
	expense: "var(--sui-pnl-bar)",
};

const px = (n: number): string => n.toFixed(1);

/** The mark at the net: solid, or an outline with the card's colour inside. */
const NetMark: Component<{ mark: Descriptor; y: number; solid: boolean }> = (props) => {
	// A path's stroke scales with its shape, so a width in px is divided by that scale.
	const scale = (): number => {
		const s = props.mark.shape;
		return s === "circle" ? 1 : MARK / Math.max(...(typeof s === "object" ? (s.viewBox ?? [16, 16]) : [16, 16]));
	};
	const Pass: Component<{ color: string; width: number }> = (pass) => (
		<ShapeGlyph
			descriptor={{ shape: props.mark.shape, color: pass.color }}
			cx={CENTRE}
			cy={props.y}
			size={MARK}
			stroke={pass.color}
			strokeWidth={pass.width / scale()}
		/>
	);
	const halo = (): number => (props.solid ? HALO_SOLID : HALO_HOLLOW);
	return (
		<g data-marker data-solid={attrValue(props.solid ? "" : undefined)}>
			<Pass color={UNDER} width={halo()} />
			<Pass color={GROUND} width={halo()} />
			<Pass color={props.mark.color} width={props.solid ? 0 : OUTLINE} />
			<Show when={!props.solid}>
				<Pass color={UNDER} width={0} />
				<Pass color={GROUND} width={0} />
			</Show>
		</g>
	);
};

/** A Profit or Loss slice's words: inside it with the room, else on a callout beside the bar. */
const SliceWords: Component<{
	segment: ProfitLossSegment;
	kind: "profit" | "loss";
	hint: string | undefined;
}> = (props) => {
	const ink = (): string => (props.kind === "profit" ? "var(--sui-pnl-on-profit)" : "var(--sui-pnl-on-loss)");
	const mid = (): number => props.segment.y + props.segment.h / 2;
	/** The callout's line: above a profit, below a loss, so it clears $0. */
	const at = (): number => mid() + (props.kind === "profit" ? -10 : 10);
	const lines = (): readonly string[] => props.segment.label ?? [];
	return (
		<g data-slice-words={attrValue(props.kind)}>
			<Show when={props.hint}>{(hint) => <title>{hint()}</title>}</Show>
			<Show when={lines().length > 0}>
				<text
					class="sui-profit-loss-bar__words sui-profit-loss-bar__words--slice"
					x={CENTRE}
					y={mid() + (lines().length === 2 ? -3 : 4)}
					fill={ink()}
				>
					{lines()[0]}
				</text>
			</Show>
			<Show when={lines().length === 2}>
				<text
					class="sui-profit-loss-bar__words sui-profit-loss-bar__words--slice sui-profit-loss-bar__words--amount"
					x={CENTRE}
					y={mid() + 13}
					fill={ink()}
				>
					{lines()[1]}
				</text>
			</Show>
			<Show when={props.segment.callout}>
				{(words) => (
					<>
						<polyline
							data-callout={attrValue(props.kind)}
							points={`${RIGHT},${px(mid())} ${RIGHT + 8},${px(mid())} ${RIGHT + 14},${px(at())} ${RIGHT + 18},${px(at())}`}
							fill="none"
							stroke={SECONDARY}
							stroke-width="1"
						/>
						<rect x={RIGHT + 21} y={at() - 5} width="8" height="8" fill={FILL[props.kind]} />
						<text class="sui-profit-loss-bar__words" x={RIGHT + 33} y={at() + 3.5} fill={PRIMARY}>
							{words()}
						</text>
					</>
				)}
			</Show>
		</g>
	);
};

/** One stretch of the bar; a Loss is hatched, a slice says its words. */
const Stretch: Component<{ segment: ProfitLossSegment; hatch: string; hint: string | undefined }> = (props) => {
	const slice = (): "profit" | "loss" | null =>
		props.segment.kind === "profit" || props.segment.kind === "loss" ? props.segment.kind : null;
	const box = () => ({
		x: BAR.x,
		y: px(props.segment.y),
		width: BAR.w,
		height: px(Math.max(props.segment.h, SLIVER)),
	});
	return (
		<>
			<rect data-seg={attrValue(props.segment.kind)} {...box()} fill={FILL[props.segment.kind]} stroke={GROUND} stroke-width="1" />
			<Show when={props.segment.kind === "loss"}>
				<rect {...box()} fill={`url(#${props.hatch})`} />
			</Show>
			<Show when={slice()}>{(kind) => <SliceWords segment={props.segment} kind={kind()} hint={props.hint} />}</Show>
		</>
	);
};

/** One figure's profit or loss as a bar on $0. */
export const ProfitLossBarBase: Component<ProfitLossBarProps> = (raw) => {
	const props = mergeProps({ width: 288, height: 158 }, raw);
	const hatch = `sui-pnl-loss-hatch-${createUniqueId()}`;
	const layout = createMemo(() =>
		profitLossLayoutOf(props, props.format, { top: 0, bottom: props.height, ...LABEL_ROOM }),
	);
	return (
		<svg
			role="img"
			class="sui-profit-loss-bar"
			aria-label={attrValue(profitLossWordsOf(props.name, props, props.format, props.enabled))}
			width={props.width}
			height={props.height}
			viewBox={`0 0 ${props.width} ${props.height}`}
		>
			<defs>
				<pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
					<line x1="0" y1="0" x2="0" y2="5" stroke="var(--sui-pnl-on-loss)" stroke-opacity="0.3" stroke-width="1.5" />
				</pattern>
			</defs>
			<g class="sui-profit-loss-bar__bar" data-bar data-off={attrValue(props.enabled ? undefined : "")}>
				<For each={layout().segments}>{(s) => <Stretch segment={s} hatch={hatch} hint={props.netHint} />}</For>
				<line
					data-zero
					x1="0"
					x2={props.width}
					y1={px(layout().zero)}
					y2={px(layout().zero)}
					stroke={SECONDARY}
					stroke-width="1.25"
				/>
				<text class="sui-profit-loss-bar__zero" x="0" y={layout().zero - 4} fill={SECONDARY}>
					$0
				</text>
				<text data-total="revenue" class="sui-profit-loss-bar__total" x={CENTRE} y={layout().revenueLabel.y} fill={PRIMARY}>
					<Show when={props.revenueHint}>{(hint) => <title>{hint()}</title>}</Show>
					{layout().revenueLabel.text}
				</text>
				<text data-total="expenses" class="sui-profit-loss-bar__total" x={CENTRE} y={layout().expenseLabel.y} fill={PRIMARY}>
					<Show when={props.expenseHint}>{(hint) => <title>{hint()}</title>}</Show>
					{layout().expenseLabel.text}
				</text>
				<Show when={layout().marker}>
					{(m) => <NetMark mark={props.mark} y={m().y} solid={m().solid} />}
				</Show>
			</g>
		</svg>
	);
};

/** The visual props a curried variant bakes in. */
export type ProfitLossBarOverrides = Pick<ProfitLossBarProps, "width" | "height">;
export type ProfitLossBarDataProps = Omit<ProfitLossBarProps, keyof ProfitLossBarOverrides>;

export const createProfitLossBar =
	(defaults: ProfitLossBarOverrides): Component<ProfitLossBarDataProps> =>
	(props) => <ProfitLossBarBase {...mergeProps(defaults, props)} />;
