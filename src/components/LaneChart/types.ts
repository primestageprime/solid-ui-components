// LaneChart display types. Every x and width is in TRACK units (0 to
// `trackWidth`): the chart scales them to fit its panel. Every `bottom` and
// `height` is in px inside its lane, from the lane's floor up. The consumer
// computes all of it elsewhere (thorcasting: in the wasm engine) and only
// passes it in. One exception: a slot with no `bottom` is STACKED by the
// chart (see ./laneStack.ts), and its own `bars` and `links` move with it.

/** How a payment mark is coloured. */
export type LaneMarkKind = "ontime" | "late" | "unmatched";

/** A payment bar at its arrival day. Its width stays in px when the track scales. */
export interface LaneBar {
	/** Unique in the chart: `hotKey` and `onHover` name a mark by it. */
	readonly key: string;
	readonly x: number;
	/** In px. Not scaled. */
	readonly width: number;
	/** From the lane floor; for a bar in `LaneSlot.bars`, from the slot floor. */
	readonly bottom: number;
	readonly height: number;
	readonly kind: LaneMarkKind;
	/** The config the bar belongs to. A bar in `LaneSlot.bars` takes its slot's group. */
	readonly group?: string;
	/** The key of the Unmatched bar this payment came from: a replay moves the bar from there. */
	readonly origin?: string;
}

/** One payment's layer inside a slot. On time fills green; late fills with dots. */
export interface LaneSlotPart {
	readonly key: string;
	/** From the slot floor. */
	readonly bottom: number;
	readonly height: number;
	readonly kind: "ontime" | "late";
	/** The key of the Unmatched bar this payment came from: a replay moves the layer from there. */
	readonly origin?: string;
}

/** An expected slot: a lozenge as wide as its window, as tall as its amount. */
export interface LaneSlot {
	readonly x: number;
	readonly width: number;
	/**
	 * The slot floor in px from the lane floor. Omit it and the chart stacks
	 * the slot: on the lane floor (`LANE_SLOT_FLOOR`), or on top of the
	 * highest earlier slot whose window overlaps it in x.
	 */
	readonly bottom?: number;
	readonly height: number;
	/** The hover title. */
	readonly title: string;
	/** True draws red hatch: nothing came. */
	readonly missing: boolean;
	/**
	 * True draws a warning outline: the money came late or in a later month
	 * (catch-up). A missing slot ignores it. Default false.
	 */
	readonly late?: boolean;
	readonly parts: readonly LaneSlotPart[];
	/** The config the slot belongs to; a replay animates one config's marks. */
	readonly group?: string;
	/** Payment bars that move with the slot. Their `bottom` is from the slot floor. */
	readonly bars?: readonly LaneBar[];
	/** Catch-up links that move with the slot. Their `bottom` is from the slot floor. */
	readonly links?: readonly LaneLink[];
}

/** A dashed line from a catch-up payment to its slot. */
export interface LaneLink {
	readonly x: number;
	readonly width: number;
	/** From the lane floor; for a link in `LaneSlot.links`, from the slot floor. */
	readonly bottom: number;
}

/** One config lane. */
export interface Lane {
	readonly name: string;
	/** A mono line under the name. */
	readonly sub: string;
	/**
	 * The least lane height in px. The chart grows the lane to fit its
	 * stacked slots (`LANE_TOP_ROOM` over the top one). Omit to size the lane
	 * by its stacked slots alone.
	 */
	readonly height?: number;
	readonly slots: readonly LaneSlot[];
	readonly bars: readonly LaneBar[];
	readonly links: readonly LaneLink[];
	/**
	 * A ghost lane: a lane that does not exist yet. Its name draws faint. Use
	 * it to keep a spare row that a hover preview fills with ghost slots, so
	 * the chart height does not change under the pointer.
	 */
	readonly ghost?: boolean;
}

/** A dashed box around one month of unmatched payments. */
export interface LaneBox {
	readonly x: number;
	readonly width: number;
	readonly bottom: number;
	readonly height: number;
}

/** The Unmatched lane on top. */
export interface LaneUnmatched {
	readonly height: number;
	/** The total text under the lane name. */
	readonly total: string;
	readonly boxes: readonly LaneBox[];
	readonly bars: readonly LaneBar[];
}

/** A month label over the track. `fresh` shows it in accent ink. */
export interface LaneMonthHead {
	readonly x: number;
	readonly width: number;
	readonly label: string;
	readonly fresh: boolean;
}

/** A vertical grid line. `strong` is brighter. */
export interface LaneGridLine {
	readonly x: number;
	readonly strong: boolean;
}

export interface LaneChartData {
	/** The track width the x positions are in. */
	readonly trackWidth: number;
	readonly heads: readonly LaneMonthHead[];
	readonly grid: readonly LaneGridLine[];
	readonly unmatched: LaneUnmatched;
	readonly lanes: readonly Lane[];
}

/**
 * A preview mark in lane `lane`, drawn over the lane's own marks. It takes no
 * room: the lane keeps its height. `x` and `width` are in track units (a `bar`
 * width is in px, as for `LaneBar`), `bottom` and `height` in px.
 *
 * - `slot` (default): a dashed empty outline, a slot that waits for a payment.
 * - `part`: a faint filled block, a payment layer stacked in a slot.
 * - `bar`: a faint tick, a payment on its day.
 */
export interface LaneGhostSlot {
	/** The index of the lane in `LaneChartData.lanes`. An index out of range draws nothing. */
	readonly lane: number;
	readonly kind?: "slot" | "part" | "bar";
	/** Stack on this slot of the lane (its index in `Lane.slots`): `bottom` counts from that
	 *  slot's floor, which SUI sets when it stacks the lane. An index out of range draws nothing. */
	readonly slot?: number;
	readonly x: number;
	readonly width: number;
	/** From the floor: the slot's floor when `slot` is set (default 0), else the lane floor
	 *  (default: the lane's slot floor). */
	readonly bottom?: number;
	readonly height: number;
}
