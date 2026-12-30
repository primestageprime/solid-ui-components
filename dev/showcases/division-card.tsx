// DivisionCard — one division on the Divisions builder: its chart mark and
// name, the Enabled switch (or "Signed work only"), the profit bar and the cost
// split.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { Descriptor } from "../../src/components/Chart";
import { DivisionCard } from "../../src/components/DivisionCard";
import { MutedBody, SectionTitle } from "../../src/components/Text";

interface Division {
	id: string;
	label: string;
	mark: Descriptor;
	on: boolean;
	signedOnly: boolean;
	revenue: number;
	fixed: number;
	perUnit: number;
}

const k = (cents: number): string => `$${Math.round(cents / 100_000)}k`;

const SEED: Division[] = [
	{
		id: "roof",
		label: "Roofing",
		mark: { shape: "chevron", color: "var(--sui-series-1)" },
		on: true,
		signedOnly: false,
		revenue: 40_000_000,
		fixed: 0,
		perUnit: 11_200_000,
	},
	{
		id: "ext",
		label: "Exterior",
		mark: { shape: "diamond", color: "var(--sui-series-2)" },
		on: false,
		signedOnly: false,
		revenue: 9_000_000,
		fixed: 0,
		perUnit: 12_500_000,
	},
	{
		id: "svc",
		label: "Service",
		mark: { shape: "square", color: "var(--sui-series-3)" },
		on: true,
		signedOnly: true,
		revenue: 3_000_000,
		fixed: 0,
		perUnit: 1_000_000,
	},
];

export const DivisionCardShowcase: Component = () => {
	const [divisions, setDivisions] = createSignal<Division[]>(SEED);
	const [focused, setFocused] = createSignal("roof");
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>DivisionCard</SectionTitle>
				<MutedBody>
					Click a card to focus it. Switch Exterior on. Service has signed work
					only.
				</MutedBody>
				<div class="division-card-demo">
					<For each={divisions()}>
						{(d) => (
							<DivisionCard
								label={d.label}
								mark={d.mark}
								enabled={d.on}
								focused={focused() === d.id}
								signedOnly={d.signedOnly}
								segmentWords="from Mar 2027"
								revenueCents={d.revenue}
								expenseCents={d.fixed + d.perUnit}
								netCents={d.revenue - d.fixed - d.perUnit}
								fixedCents={d.fixed}
								perUnitCents={d.perUnit}
								format={k}
								onFocus={() => setFocused(d.id)}
								onEnabled={(on) =>
									setDivisions(
										divisions().map((x) => (x.id === d.id ? { ...x, on } : x)),
									)
								}
							/>
						)}
					</For>
				</div>
			</div>
		</div>
	);
};
