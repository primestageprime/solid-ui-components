// BandedSeriesChart — one series (or several) read against a band of normal
// values (two dashed lines), vertical markers (start, end) and a focus: the
// line is in colour inside the session and muted grey outside it. The only
// shade is a selection. Three sizes: a sparkline for a tile, a detail chart
// with axes and a drag selection, and small multiples that overlay several
// series.
//
// The showcase plays the CONSUMER: x is minutes from a session's start, the
// session runs 0..300, and 4h either side is drawn muted.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
	BandedDetailChart,
	BandedCompactChart,
	BandedMultipleChart,
	BandedSparkline,
	type BandedPoint,
} from "../../src/components/BandedSeriesChart";
import { ChartFrame } from "../../src/components/ChartFrame";
import { CardGrid } from "../../src/components/Layout";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const wave = (phase: number, amp: number): BandedPoint[] =>
	Array.from({ length: 109 }, (_, i) => {
		const x = -240 + i * 5;
		const gap = x > 120 && x < 140;
		return { x, y: gap ? Number.NaN : 6 + amp * Math.sin((x + phase) / 40) + (x > 200 ? 3 : 0) };
	});

const FOCUS = [0, 300] as const;
const MARKERS = [
	{ x: 0, label: "connect" },
	{ x: 300, label: "disconnect" },
];
const BAND = { min: 3, max: 9 };
const rel = (m: number) => `${m < 0 ? "−" : "+"}${Math.abs(Math.round(m / 60))}h`;

export const BandedSeriesChartShowcase: Component = () => {
	const [range, setRange] = createSignal<[number, number] | undefined>();
	const selection = () => {
		const r = range();
		return r ? { from: r[0], to: r[1] } : undefined;
	};
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>BandedSparkline — in a tile</SectionTitle>
				<MutedBody>The dashed green lines are the expected range; the grey line is time before and after the session; a NaN breaks the line.</MutedBody>
				<BandedSparkline series={[{ id: "a", points: wave(0, 4) }]} xDomain={[-240, 540]} band={BAND} focus={FOCUS} markers={MARKERS} />
			</div>
			<div class="example-group">
				<SectionTitle>BandedDetailChart — drag to pick a window</SectionTitle>
				<MutedBody>Picked: {range() ? `${rel(range()![0])} to ${rel(range()![1])}` : "none"}.</MutedBody>
				<ChartFrame title="NOx out (ppm)">
					<BandedDetailChart
						series={[{ id: "a", points: wave(0, 4) }]}
						xDomain={[-240, 540]}
						band={BAND}
						focus={FOCUS}
						selection={selection()}
						markers={MARKERS}
						xTickFormat={rel}
						onSelectRange={(a, b) => setRange([a, b])}
						tooltip={(p) => <MutedBody>{p.y.toFixed(2)} at {rel(p.x)}</MutedBody>}
					/>
				</ChartFrame>
			</div>
			<div class="example-group">
				<SectionTitle>BandedDetailChart — offScaleMarks and markerCaptions above</SectionTitle>
				<MutedBody>
					The y domain is held at 4–9, narrower than the data. A triangle outside the plot marks where the line
					leaves the range and where it comes back. The marker captions sit above the plot.
				</MutedBody>
				<ChartFrame title="NOx out (ppm)">
					<BandedDetailChart
						series={[{ id: "a", points: wave(0, 4) }]}
						xDomain={[-240, 540]}
						yDomain={[4, 9]}
						band={BAND}
						focus={FOCUS}
						markers={MARKERS}
						xTickFormat={rel}
						offScaleMarks
						markerCaptions="above"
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
			<div class="example-group">
				<SectionTitle>BandedCompactChart — connect ±4h and disconnect ±4h, one y scale</SectionTitle>
				<CardGrid>
					<BandedCompactChart
						title="Connect ±4h"
						series={[{ id: "a", points: wave(0, 4) }]}
						xDomain={[-240, 240]}
						yDomain={[0, 16]}
						band={BAND}
						focus={[0, 240]}
						markers={[{ x: 0 }]}
						xTickFormat={rel}
					/>
					<BandedCompactChart
						title="Disconnect ±4h"
						series={[{ id: "a", points: wave(0, 4).map((p) => ({ ...p, x: p.x + 60 })) }]}
						xDomain={[60, 540]}
						yDomain={[0, 16]}
						band={BAND}
						focus={[60, 300]}
						markers={[{ x: 300 }]}
						xTickFormat={rel}
					/>
				</CardGrid>
			</div>
		</div>
	);
};
