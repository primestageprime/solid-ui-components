// BandedSeriesChart — one series (or several) read against a band of normal
// values, with shaded spans (time outside a session, a picked window) and
// vertical markers (start, end). Three sizes: a sparkline for a tile, a
// detail chart with axes and a drag selection, and small multiples that
// overlay several series.
//
// The showcase plays the CONSUMER: x is minutes from a session's start, the
// session runs 0..300, and 4h of padding either side is shaded.
import { type Component, createSignal } from "solid-js";
import {
	BandedDetailChart,
	BandedMultipleChart,
	BandedSparkline,
	type BandedPoint,
} from "../../src/components/BandedSeriesChart";
import { ChartFrame } from "../../src/components/ChartFrame";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const wave = (phase: number, amp: number): BandedPoint[] =>
	Array.from({ length: 109 }, (_, i) => {
		const x = -240 + i * 5;
		const gap = x > 120 && x < 140;
		return { x, y: gap ? Number.NaN : 6 + amp * Math.sin((x + phase) / 40) + (x > 200 ? 3 : 0) };
	});

const SPANS = [
	{ from: -240, to: 0, tone: "muted" as const },
	{ from: 300, to: 300, tone: "muted" as const },
];
const MARKERS = [
	{ x: 0, label: "connect" },
	{ x: 300, label: "disconnect" },
];
const BAND = { min: 3, max: 9 };
const rel = (m: number) => `${m < 0 ? "−" : "+"}${Math.abs(Math.round(m / 60))}h`;

export const BandedSeriesChartShowcase: Component = () => {
	const [range, setRange] = createSignal<[number, number] | undefined>();
	const spans = () => {
		const r = range();
		return r ? [...SPANS, { from: r[0], to: r[1], tone: "warning" as const }] : SPANS;
	};
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>BandedSparkline — in a tile</SectionTitle>
				<MutedBody>The band is the expected range; the grey span is time before the session; a NaN breaks the line.</MutedBody>
				<BandedSparkline series={[{ id: "a", points: wave(0, 4) }]} xDomain={[-240, 540]} band={BAND} spans={spans()} markers={MARKERS} />
			</div>
			<div class="example-group">
				<SectionTitle>BandedDetailChart — drag to pick a window</SectionTitle>
				<MutedBody>Picked: {range() ? `${rel(range()![0])} to ${rel(range()![1])}` : "none"}.</MutedBody>
				<ChartFrame title="NOx out (ppm)">
					<BandedDetailChart
						series={[{ id: "a", points: wave(0, 4) }]}
						xDomain={[-240, 540]}
						band={BAND}
						spans={spans()}
						markers={MARKERS}
						xTickFormat={rel}
						onSelectRange={(a, b) => setRange([a, b])}
						tooltip={(p) => <MutedBody>{p.y.toFixed(2)} at {rel(p.x)}</MutedBody>}
					/>
				</ChartFrame>
			</div>
			<div class="example-group">
				<SectionTitle>BandedMultipleChart — three sessions overlaid</SectionTitle>
				<BandedMultipleChart
					title="SCR.JM_NOXo"
					series={[
						{ id: "a", points: wave(0, 4) },
						{ id: "b", points: wave(60, 3) },
						{ id: "c", points: wave(120, 5) },
					]}
					xDomain={[-240, 540]}
					band={BAND}
					markers={[{ x: 0, label: "start" }]}
					xTickFormat={rel}
				/>
			</div>
		</div>
	);
};
