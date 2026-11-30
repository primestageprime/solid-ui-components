// SeriesTile — one series in a grid of them: a heading, a flag, the chart the
// caller passes in (a BandedSparkline here), a foot of stats, an optional keep
// checkbox, and an optional open action on the whole tile.
import { type Component, For, createSignal } from "solid-js";
import { BandedSparkline, type BandedPoint } from "../../src/components/BandedSeriesChart";
import { LooseFillCardGrid } from "../../src/components/Layout/variants";
import { SeriesTile, type SeriesTileFlag } from "../../src/components/SeriesTile";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const series = (k: number): BandedPoint[] =>
	Array.from({ length: 61 }, (_, i) => ({ x: i * 5, y: 5 + k * Math.sin(i / 6) }));

const TILES: { id: string; label: string; k: number; flag?: SeriesTileFlag }[] = [
	{ id: "SCR.JM_NOXo", label: "NOx out · ppm", k: 5, flag: { label: "Above max", tone: "violation" } },
	{ id: "FTIR.O_NH3", label: "NH3 slip · ppm", k: 2 },
	{ id: "MSI_F2", label: "Stack flow · m³/h", k: 3, flag: { label: "Below min", tone: "warning" } },
	{ id: "FID.THC", label: "Total hydrocarbons · ppm", k: 0, flag: { label: "No data", tone: "info" } },
];

export const SeriesTileShowcase: Component = () => {
	const [kept, setKept] = createSignal<string[]>(["FTIR.O_NH3"]);
	const [opened, setOpened] = createSignal<string>();
	const toggle = (id: string, on: boolean) =>
		setKept((ks) => (on ? [...ks, id] : ks.filter((k) => k !== id)));
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>SeriesTile — a grid of CEMS metrics</SectionTitle>
				<MutedBody>
					Kept: {kept().join(", ") || "none"}. Opened: {opened() ?? "none"}. Click a tile to open
					it; the checkbox only keeps.
				</MutedBody>
				<LooseFillCardGrid>
					<For each={TILES}>
						{(t) => (
							<SeriesTile
								title={t.id}
								subtitle={t.label}
								flag={t.flag}
								kept={kept().includes(t.id)}
								onKeptChange={(on) => toggle(t.id, on)}
								onOpen={() => setOpened(t.id)}
								stats={[
									{ label: "min", value: (5 - t.k).toFixed(1) },
									{ label: "max", value: (5 + t.k).toFixed(1) },
									{ label: "mean", value: "5.0" },
								]}
							>
								<BandedSparkline
									series={[{ id: t.id, points: t.k === 0 ? [] : series(t.k) }]}
									xDomain={[0, 300]}
									band={{ min: 2, max: 8 }}
								/>
							</SeriesTile>
						)}
					</For>
				</LooseFillCardGrid>
			</div>
		</div>
	);
};
