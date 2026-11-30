// ============================================
// BandedSeriesChart — Composite (Depth 2).
// Tags: shows:chart, shows:sparkline, data:time-series, data:range, does:view, does:select
// Composes Chart, Grid, XAxis, YAxis, XSpan, AreaSeries, LineSeries,
// ReferenceLine, Crosshair, DragRangeSelect and ChartTooltip. Owns no CSS.
//
// One or more series over a numeric x axis, read against a horizontal band of
// normal values (an "expected" range) and any number of shaded x spans (time
// outside a session, a selected window) and vertical markers (start, end).
// The same picture at three sizes: a sparkline in a tile, a full chart with
// axes, a brushable readout in a dialog; and with several series it overlays
// them for comparison.
//
// Every slot is an existing Chart slot; this composite only decides their
// order (spans under the band under the series) and fits the y domain to the
// series inside the x window (`fitYDomain`). A NaN y breaks a line.
// ============================================
import { For, type JSX, Show, createMemo, mergeProps, splitProps } from "solid-js";
import type { Component } from "solid-js";
import type { Tone } from "../../types";
import { Chart } from "../Chart/Chart";
import { Grid } from "../Chart/Grid";
import { XAxis, YAxis } from "../Chart/Axes";
import { AreaSeries, LineSeries, ReferenceLine } from "../Chart/Series";
import { XSpan } from "../Chart/XSpan";
import { Crosshair } from "../Chart/Crosshair";
import { DragRangeSelect } from "../Chart/DragRangeSelect";
import { ChartTooltip } from "../Chart/Tooltip";
import type { Margin } from "../Chart/context";
import { filter, map } from "../../fn";
import {
	type BandedEnvelopePoint,
	type BandedPoint,
	type BandedRange,
	bandEdgesInside,
	fitYDomain,
} from "./bandedGeometry";

export type { BandedEnvelopePoint, BandedPoint, BandedRange } from "./bandedGeometry";

/** One line. `color` is any SVG paint; the first series defaults to the accent. */
export interface BandedSeries {
	id: string;
	points: readonly BandedPoint[];
	color?: string;
}

/** A shaded stretch of x, under everything else. */
export interface BandedSpan {
	from: number;
	to: number;
	tone?: Tone;
	label?: string;
}

/** A vertical rule at one x (a start, an end, an alignment anchor). */
export interface BandedMarker {
	x: number;
	label?: string;
}

export interface BandedSeriesChartProps {
	series: readonly BandedSeries[];
	/** The x window drawn. Points outside it are clipped. */
	xDomain: [number, number];
	/** Held y domain. Omitted, it fits the series inside `xDomain`. */
	yDomain?: [number, number];
	/** The band of normal values, drawn as a green wash with dashed edges. */
	band?: BandedRange;
	spans?: readonly BandedSpan[];
	markers?: readonly BandedMarker[];
	/** A spread drawn as a grey wash between `lo` and `hi` under the lines: the min–max across several series, or each bucket's own min–max. A NaN breaks it. It does not widen the fitted y domain. */
	envelope?: readonly BandedEnvelopePoint[];
	xTickFormat?: (x: number) => string;
	yTickFormat?: (y: number) => string;
	/** Provided, the reader can drag across the plot; fires once on release with the x range. */
	onSelectRange?: (from: number, to: number) => void;
	/** Fires on every change of a drag in progress. */
	onSelectRangePreview?: (from: number, to: number) => void;
	/** Provided, clicking the plot reports the x under the pointer. */
	onPick?: (x: number) => void;
	/** Hover readout for the FIRST series' nearest point. */
	tooltip?: (point: BandedPoint) => JSX.Element;
	/** A heading over the plot, also the SVG `<title>`. Omit in a tile that labels itself. */
	title?: string;
	class?: string;
	// ── overrides, baked by the variants ──
	width?: number;
	height?: number;
	/** Draw the axes and grid. Default false (a sparkline). */
	axes?: boolean;
	/** Fill under a lone series. Default true. */
	fillUnder?: boolean;
	strokeWidth?: number;
	margin?: Partial<Margin>;
	/** Draw at the measured size of a parent with a definite height, instead of scaling a viewBox. */
	fill?: boolean;
	/** Draw at the measured width of the parent and exactly `height` px tall, one unit per px, so a strip keeps its height in any row and its text and strokes their natural size. */
	fixedHeight?: boolean;
}

export interface BandedSeriesChartOverrides {
	width?: number;
	height?: number;
	axes?: boolean;
	fillUnder?: boolean;
	strokeWidth?: number;
	margin?: Partial<Margin>;
	fill?: boolean;
	fixedHeight?: boolean;
}

export type BandedSeriesChartDataProps = Omit<
	BandedSeriesChartProps,
	keyof BandedSeriesChartOverrides
>;

const SPARK_MARGIN: Margin = { top: 3, right: 1, bottom: 3, left: 1 };
const AXES_MARGIN: Margin = { top: 14, right: 16, bottom: 26, left: 58 };
const BAND_FILL = "var(--sui-success)";
const SERIES_FALLBACK = "var(--sui-accent)";
const MARKER_STROKE = "var(--sui-text-muted)";

const ENVELOPE_FILL = "var(--sui-text-muted)";

const xOf = (p: { x: number }) => p.x;
const yOf = (p: BandedPoint) => p.y;

export const BandedSeriesChart: Component<BandedSeriesChartProps> = (raw) => {
	const props = mergeProps(
		{ width: 320, height: 64, axes: false, fillUnder: true, strokeWidth: 1.25 },
		raw,
	);
	const [local] = splitProps(props, ["series", "xDomain", "yDomain", "band"]);
	const yDomain = createMemo<[number, number]>(
		() => local.yDomain ?? fitYDomain(map((s) => s.points, local.series), local.xDomain),
	);
	const bandSpan = createMemo(() =>
		local.band
			? [
					{ x: local.xDomain[0], y: local.band.max },
					{ x: local.xDomain[1], y: local.band.max },
				]
			: [],
	);
	const margin = () => ({ ...(props.axes ? AXES_MARGIN : SPARK_MARGIN), ...props.margin });
	const colorOf = (s: BandedSeries, i: number) =>
		s.color ?? (i === 0 ? SERIES_FALLBACK : `var(--sui-series-${(i % 8) + 1})`);
	const lone = () => local.series.length === 1 && props.fillUnder;
	const first = () => local.series[0];

	return (
		<Chart
			responsive={!props.fill && !props.fixedHeight}
			fill={props.fill || props.fixedHeight}
			style={props.fixedHeight ? { height: `${props.height}px` } : undefined}
			width={props.width}
			height={props.height}
			xDomain={local.xDomain}
			yDomain={yDomain()}
			margin={margin()}
			title={props.title}
			titleAlign="start"
			class={props.class}
			onPick={props.onPick ? (x) => props.onPick?.(Number(x)) : undefined}
		>
			<For each={props.spans ?? []}>
				{(s) => <XSpan from={s.from} to={s.to} tone={s.tone} label={s.label} />}
			</For>
			<Show when={local.band}>
				{(band) => (
					<>
						<AreaSeries
							data={bandSpan()}
							x={xOf}
							y={yOf}
							lower={() => band().min}
							fill={BAND_FILL}
							fillOpacity={0.08}
						/>
						<For each={bandEdgesInside(band(), yDomain())}>
							{(v) => (
								<ReferenceLine
									orientation="horizontal"
									value={v}
									color={BAND_FILL}
									strokeDasharray="4 3"
									opacity={0.5}
								/>
							)}
						</For>
					</>
				)}
			</Show>
			<Show when={props.envelope}>
				{(env) => (
					<AreaSeries
						data={env()}
						x={xOf}
						y={(p) => p.hi}
						lower={(p) => p.lo}
						fill={ENVELOPE_FILL}
						fillOpacity={0.18}
					/>
				)}
			</Show>
			<Show when={props.axes}>
				<Grid />
				<XAxis tickFormat={props.xTickFormat} />
				<YAxis tickFormat={props.yTickFormat} />
			</Show>
			<For each={props.markers ?? []}>
				{(m) => (
					<ReferenceLine
						orientation="vertical"
						value={m.x}
						label={props.axes ? m.label : undefined}
						color={MARKER_STROKE}
						strokeDasharray="3 3"
					/>
				)}
			</For>
			<Show when={lone() && first()}>
				{(s) => (
					<AreaSeries
						data={s().points}
						x={xOf}
						y={yOf}
						fill={colorOf(s(), 0)}
						fillOpacity={0.1}
					/>
				)}
			</Show>
			<For each={local.series}>
				{(s, i) => (
					<LineSeries
						data={s.points}
						x={xOf}
						y={yOf}
						stroke={colorOf(s, i())}
						strokeWidth={props.strokeWidth}
					/>
				)}
			</For>
			<Show when={props.onSelectRange || props.onSelectRangePreview}>
				<DragRangeSelect
					onRange={(a, b) => props.onSelectRange?.(Math.min(a, b), Math.max(a, b))}
					onRangePreview={(a, b) =>
						props.onSelectRangePreview?.(Math.min(a, b), Math.max(a, b))
					}
				/>
			</Show>
			<Show when={props.tooltip && first()}>
				{(s) => (
					<>
						<Crosshair
							series={[
								{
									data: filter((p) => Number.isFinite(p.y), s().points),
									x: xOf,
									y: yOf,
									stroke: colorOf(s(), 0),
								},
							]}
						/>
						<ChartTooltip data={s().points} x={xOf}>
							{(p) => props.tooltip?.(p)}
						</ChartTooltip>
					</>
				)}
			</Show>
		</Chart>
	);
};

/** Factory: bake the overrides, keep the data runtime. */
export function createBandedSeriesChart(
	defaults: BandedSeriesChartOverrides,
): Component<BandedSeriesChartDataProps> {
	return (props) => <BandedSeriesChart {...mergeProps(defaults, props)} />;
}
