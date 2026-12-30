// ============================================
// SeriesTile — Composite (Depth 2), zero CSS.
// Tags: shows:card, shows:sparkline, data:time-series, does:click
// Composes CardSurface's shape (Surface) + BaselineWrapRow + SpreadRow +
// ClusterRow + TextLabel + TextSublabel + WarningBadge / ViolationBadge /
// InfoBadge + CompactMonoValue.
//
// One series in a grid of them: a heading (name, with a sublabel such as
// label · unit on the same line, wrapping below it only when the tile is narrow), an optional flag at the top right, the chart the caller
// passes as `children` (a `BandedSparkline`, usually), and a foot of short
// stats. `onOpen` makes the whole tile open a closer look (click, or Enter /
// Space with focus on it).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { For, Match, Show, Switch, type Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { InfoBadge, ViolationBadge, WarningBadge } from "../Badge/variants";
import { BaselineWrapRow, ClusterRow, SpreadRow } from "../Layout/variants";
import { Surface } from "../Surface/Surface";
import { CompactMonoValue, TextLabel, TextSublabel } from "../Text/variants";

/** A flag at the tile's top right. `violation` for a hard limit crossed, `warning` for a soft one, `info` for a note (no data). */
export interface SeriesTileFlag {
	label: string;
	tone: "violation" | "warning" | "info";
}

/** One stat in the foot: a short label and its formatted value. */
export interface SeriesTileStat {
	label: string;
	value: string;
}

export interface SeriesTileProps {
	/** The series' name, the tile's heading. */
	title: string;
	/** A second line under the heading (label · unit). */
	subtitle?: string;
	flag?: SeriesTileFlag;
	/** Provided, the tile is a button that opens a closer look. */
	onOpen?: () => void;
	stats?: readonly SeriesTileStat[];
	/** The chart. */
	children?: JSX.Element;
}

export const SeriesTile: Component<SeriesTileProps> = (props) => {
	const open = () => {
		if (!props.onOpen) return;
		props.onOpen();
	};
	const key = (e: KeyboardEvent) => {
		if (!props.onOpen) return;
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			props.onOpen();
		}
	};
	return (
		<Surface
			padding="md"
			radius="md"
			direction="column"
			gap="sm"
			interactive={props.onOpen !== undefined}
			role={props.onOpen ? "button" : undefined}
			tabindex={props.onOpen ? 0 : undefined}
			aria-label={attrValue(props.onOpen ? `Open ${props.title}` : undefined)}
			onClick={open}
			onKeyDown={key}
		>
			<SpreadRow>
				<ClusterRow>
					<BaselineWrapRow>
						<TextLabel>{props.title}</TextLabel>
						<Show when={props.subtitle}>
							<TextSublabel>{props.subtitle}</TextSublabel>
						</Show>
					</BaselineWrapRow>
				</ClusterRow>
				<Show when={props.flag}>
					{(f) => (
						<Switch>
							<Match when={f().tone === "violation"}>
								<ViolationBadge label={f().label} />
							</Match>
							<Match when={f().tone === "warning"}>
								<WarningBadge label={f().label} />
							</Match>
							<Match when={f().tone === "info"}>
								<InfoBadge label={f().label} />
							</Match>
						</Switch>
					)}
				</Show>
			</SpreadRow>
			{props.children}
			<Show when={(props.stats?.length ?? 0) > 0}>
				<SpreadRow>
					<For each={props.stats}>
						{(s) => (
							<ClusterRow>
								<TextSublabel>{s.label}</TextSublabel>
								<CompactMonoValue>{s.value}</CompactMonoValue>
							</ClusterRow>
						)}
					</For>
				</SpreadRow>
			</Show>
		</Surface>
	);
};
