// ============================================
// LaneMarks — Primitive (Depth 1). UNSTABLE: exported from `/unstable` only.
// SVG chart slot; composes no library components.
// Tags: shows:mark, shows:timeline, does:hover, data:schedule, role:slot
// Promoted 2026-10-26 on the owner's word, pending Peter's review.
//
// The marks of a LaneChart, drawn inside a `Chart` whose left margin is the
// name column: the month heads, the grid, a rule over each lane, the lane
// names, the Unmatched lane's month boxes (the lane is left out while it is
// empty, see `showsUnmatched`), each config lane's slots (one
// layer per payment), catch-up links and payment bars. The data comes in
// already stacked and scaled (see `stackLanes`, `scaleLanes`). Colours come from LaneChart.css; the
// late layers and the missing slots fill from the two pattern ids the
// caller defines. A hover on a bar or a layer calls `onHover` with its key,
// and with null on leave. The mark whose key is `hotKey` gets an accent edge.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { rectCorner } from "../../internal/style/corner";
import "./LaneChart.css";
import { filter } from "../../fn";
import {
	LANE_HEAD_HEIGHT,
	LANE_LINE_HEIGHT,
	LANE_NAME_TOP,
	LANE_NAME_WIDTH,
	type LaneDown,
	type LaneRow,
	laneNameLines,
	laneY,
} from "./laneGeometry";
import { LANE_SLOT_FLOOR } from "./laneStack";
import type { LaneBar, LaneChartData, LaneGhostSlot, LaneSlot } from "./types";

export interface LaneMarksProps {
	/** The scaled data. */
	readonly data: LaneChartData;
	/** The Unmatched row first (0 high while it is empty), then one row per lane. */
	readonly rows: readonly LaneRow[];
	/** The chart height in px. */
	readonly height: number;
	/** The id of the pattern that fills a missing slot. */
	readonly hatchId: string;
	/** The id of the pattern that fills a late layer. */
	readonly dotsId: string;
	readonly hotKey?: string;
	readonly onHover?: (key: string | null) => void;
	/** Keys that stay lit; every other payment mark dims. Unset: no dim. */
	readonly previewKeys?: ReadonlySet<string>;
	/** Ghost slots, already scaled to the px track. */
	readonly ghosts?: readonly LaneGhostSlot[];
	/** Time runs down: the lanes stand as columns, laid out so. */
	readonly down?: LaneDown;
}

/** The accent edge: on the hot mark, and on every mark a preview holds (one highlight for both). */
const hotClass = (key: string, hotKey: string | undefined, preview: ReadonlySet<string> | undefined): string =>
	key === hotKey || preview?.has(key) ? " sui-lane-chart__hot" : "";

/** The dim class for a payment mark: dim when a preview is set and the mark is outside it and is not the hot mark. */
const dimClass = (
	key: string,
	preview: ReadonlySet<string> | undefined,
	hotKey: string | undefined,
): string =>
	preview && !preview.has(key) && key !== hotKey ? " sui-lane-chart__dim" : "";

/** A slot's outline state: missing wins over late; open is the default. */
const slotState = (s: LaneSlot): "missing" | "late" | "open" =>
	s.missing ? "missing" : s.late ? "late" : "open";

/** A slot's floor. Stacked data (`stackLanes`) sets every one. */
const floorOf = (s: LaneSlot): number => s.bottom ?? LANE_SLOT_FLOOR;

/** Where a ghost's bottom edge sits, from the lane floor; null when its `slot` is out of range. */
const ghostFloor = (slots: readonly LaneSlot[], g: LaneGhostSlot): number | null => {
	if (g.slot === undefined) return g.bottom ?? LANE_SLOT_FLOOR;
	const s = slots[g.slot];
	return s === undefined ? null : floorOf(s) + (g.bottom ?? 0);
};

const Bars: Component<{
	row: LaneRow;
	bars: readonly LaneBar[];
	hotKey?: string;
	previewKeys?: ReadonlySet<string>;
	onHover?: (key: string | null) => void;
}> = (props) => (
	<For each={props.bars}>
		{(b) => (
			// biome-ignore lint/a11y/noStaticElementInteractions: hover only mirrors the payments pane, which is the keyboard path; the mark is not a control.
			<rect
				class={`sui-lane-chart__bar sui-lane-chart__bar--${b.kind}${hotClass(b.key, props.hotKey, props.previewKeys)}${dimClass(b.key, props.previewKeys, props.hotKey)}`}
				data-key={attrValue(b.key)}
				x={b.x}
				y={laneY(props.row, b.bottom, b.height)}
				width={b.width}
				height={Math.max(1, b.height)}
				onMouseEnter={() => props.onHover?.(b.key)}
				onMouseLeave={() => props.onHover?.(null)}
			/>
		)}
	</For>
);

const LaneLabel: Component<{
	row: LaneRow;
	name: string;
	sub: string;
	warn?: boolean;
	ghost?: boolean;
	/** Where the label starts; unset, the name column left of the row. */
	at?: { readonly x: number; readonly y: number; readonly chars: number };
}> = (props) => {
	// SVG text does not wrap: one tspan per line of the name, the sub under the last.
	const lines = () => laneNameLines(props.name, props.at?.chars);
	const x = () => props.at?.x ?? -LANE_NAME_WIDTH + 4;
	const y = () => props.at?.y ?? props.row.top + LANE_NAME_TOP;
	const anchor = () => (props.at ? "middle" : undefined);
	return (
		<>
			<text
				class={`sui-lane-chart__name${props.ghost ? " sui-lane-chart__name--ghost" : ""}`}
				x={x()}
				y={y()}
				text-anchor={anchor()}
			>
				<For each={lines()}>
					{(line, i) => (
						<tspan
							x={x()}
							dy={i() === 0 ? 0 : LANE_LINE_HEIGHT}
						>
							{line}
						</tspan>
					)}
				</For>
			</text>
			<text
				class={`sui-lane-chart__sub${props.warn ? " sui-lane-chart__sub--warn" : ""}`}
				x={x()}
				y={y() + lines().length * LANE_LINE_HEIGHT}
				text-anchor={anchor()}
			>
				{props.sub}
			</text>
		</>
	);
};

export const LaneMarks: Component<LaneMarksProps> = (props) => {
	const unRow = (): LaneRow =>
		props.rows[0] ?? { top: LANE_HEAD_HEIGHT, height: 0 };
	const laneRow = (i: number): LaneRow =>
		props.rows[i + 1] ?? { top: 0, height: 0 };
	/** Running down, a label heads its column; the geometry swaps its axes. */
	const column = (row: LaneRow, i: number) => {
		const d = props.down;
		if (!d) return undefined;
		return {
			x: d.x0 + d.ky * (row.top - LANE_HEAD_HEIGHT + row.height / 2),
			y: LANE_LINE_HEIGHT - 4,
			chars: d.chars[i] ?? 1,
		};
	};
	const turn = () => {
		const d = props.down;
		return d
			? `matrix(0 1 ${d.ky} 0 ${d.x0 - d.ky * LANE_HEAD_HEIGHT} ${d.y0})`
			: undefined;
	};
	/** Where a rule over a lane starts: across the lane's name. */
	const ruleStart = () => (props.down ? -props.down.y0 : -LANE_NAME_WIDTH);
	const laneName = (l: LaneChartData["lanes"][number], i: number) => (
		<LaneLabel row={laneRow(i)} name={l.name} sub={l.sub} ghost={l.ghost} at={column(laneRow(i), i + 1)} />
	);
	return (
		<>
		<Show when={props.down}>
			{(d) => (
				<g class="sui-lane-chart">
					<For each={props.data.heads}>
						{(h) => (
							<text
								class={`sui-lane-chart__head${h.fresh ? " sui-lane-chart__head--fresh" : ""}`}
								x={d().x0 - 4}
								y={d().y0 + h.x + h.width / 2}
								text-anchor="end"
							>
								{h.label}
							</text>
						)}
					</For>
					<Show when={unRow().height > 0}>
						<LaneLabel row={unRow()} name="Unmatched" sub={props.data.unmatched.total} warn at={column(unRow(), 0)} />
					</Show>
					<For each={props.data.lanes}>{(l, i) => laneName(l, i())}</For>
				</g>
			)}
		</Show>
		<g class={`sui-lane-chart${props.down ? " sui-lane-chart--down" : ""}`} transform={turn()}>
			<For each={props.down ? [] : props.data.heads}>
				{(h) => (
					<text
						class={`sui-lane-chart__head${h.fresh ? " sui-lane-chart__head--fresh" : ""}`}
						x={h.x + h.width / 2}
						y={LANE_HEAD_HEIGHT - 6}
						text-anchor="middle"
					>
						{h.label}
					</text>
				)}
			</For>
			<For each={props.data.grid}>
				{(g) => (
					<line
						class={`sui-lane-chart__grid${g.strong ? " sui-lane-chart__grid--strong" : ""}`}
						x1={g.x}
						x2={g.x}
						y1={LANE_HEAD_HEIGHT}
						y2={props.height}
					/>
				)}
			</For>
			<For each={props.rows}>
				{(r) => (
					<Show when={r.height > 0}>
						<line
							class="sui-lane-chart__rule"
							x1={ruleStart()}
							x2={props.data.trackWidth}
							y1={r.top}
							y2={r.top}
						/>
					</Show>
				)}
			</For>
			<Show when={unRow().height > 0}>
				<Show when={!props.down}>
					<LaneLabel
						row={unRow()}
						name="Unmatched"
						sub={props.data.unmatched.total}
						warn
					/>
				</Show>
				<For each={props.data.unmatched.boxes}>
					{(b) => (
						<rect
							class="sui-lane-chart__box"
							x={b.x}
							y={laneY(unRow(), b.bottom, b.height)}
							width={b.width}
							height={b.height}
							{...rectCorner(4)}
						/>
					)}
				</For>
				<Bars
					row={unRow()}
					bars={props.data.unmatched.bars}
					hotKey={props.hotKey}
					previewKeys={props.previewKeys}
					onHover={props.onHover}
				/>
			</Show>
			<For each={props.data.lanes}>
				{(l, i) => (
					<g class={`sui-lane-chart__lane${l.ghost ? " sui-lane-chart__lane--ghost" : ""}`}>
						<Show when={!props.down}>{laneName(l, i())}</Show>
						<For each={l.slots}>
							{(s, j) => (
								<g>
									<rect
										class={`sui-lane-chart__slot sui-lane-chart__slot--${slotState(s)}`}
										data-slot={`${i()}:${j()}`}
										x={s.x}
										y={laneY(laneRow(i()), floorOf(s), s.height)}
										width={s.width}
										height={s.height}
										{...rectCorner(3)}
										fill={s.missing ? `url(#${props.hatchId})` : undefined}
									>
										<title>{s.title}</title>
									</rect>
									<For each={s.parts}>
										{(p) => (
											// biome-ignore lint/a11y/noStaticElementInteractions: hover only mirrors the payments pane, which is the keyboard path; the mark is not a control.
											<rect
												class={`sui-lane-chart__part sui-lane-chart__part--${p.kind}${hotClass(p.key, props.hotKey, props.previewKeys)}${dimClass(p.key, props.previewKeys, props.hotKey)}`}
												data-key={attrValue(p.key)}
												x={s.x}
												y={laneY(laneRow(i()), floorOf(s) + p.bottom, p.height)}
												width={s.width}
												height={p.height}
												fill={
													p.kind === "late" ? `url(#${props.dotsId})` : undefined
												}
												onMouseEnter={() => props.onHover?.(p.key)}
												onMouseLeave={() => props.onHover?.(null)}
											/>
										)}
									</For>
								</g>
							)}
						</For>
						<For each={l.links}>
							{(k) => (
								<line
									class="sui-lane-chart__link"
									x1={k.x}
									x2={k.x + k.width}
									y1={laneY(laneRow(i()), k.bottom, 0)}
									y2={laneY(laneRow(i()), k.bottom, 0)}
								/>
							)}
						</For>
						<For each={filter((g: LaneGhostSlot) => g.lane === i() && ghostFloor(l.slots, g) !== null, props.ghosts ?? [])}>
							{(g) => (
								<rect
									class={`sui-lane-chart__ghost sui-lane-chart__ghost--${g.kind ?? "slot"}`}
									data-ghost={`${i()}`}
									x={g.x}
									y={laneY(laneRow(i()), ghostFloor(l.slots, g) ?? 0, g.height)}
									width={g.width}
									height={Math.max(1, g.height)}
									{...rectCorner(g.kind === "bar" ? 0 : 3)}
								/>
							)}
						</For>
						<Bars
							row={laneRow(i())}
							bars={l.bars}
							hotKey={props.hotKey}
							previewKeys={props.previewKeys}
							onHover={props.onHover}
						/>
					</g>
				)}
			</For>
		</g>
		</>
	);
};

/** The pattern of a late layer: a faint ground with a dot every 4px. */
export const LaneDotsPattern: Component<{ id: string }> = (props) => (
	<pattern id={props.id} width={4} height={4} patternUnits="userSpaceOnUse">
		<rect class="sui-lane-chart__dots-ground" width={4} height={4} />
		<circle class="sui-lane-chart__dots-dot" cx={2} cy={2} r={0.9} />
	</pattern>
);
