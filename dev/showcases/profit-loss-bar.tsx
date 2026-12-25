// ProfitLossBar — one figure's profit or loss as a bar on $0: a profit, a loss,
// a slice too thin for its label, break-even, nothing at all, and switched off.
import { type Component, For } from "solid-js";
import { ProfitLossBar, ProfitLossBarBase, ShortProfitLossBar } from "../../src/components/ProfitLossBar";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const k = (cents: number): string => `$${Math.round(cents / 10_000) / 10}k`;

const CASES = [
	{ name: "Profit", revenue: 127_000, expense: 25_000, on: true },
	{ name: "Loss", revenue: 40_000, expense: 90_000, on: true },
	{ name: "Thin profit", revenue: 120_000, expense: 118_500, on: true },
	{ name: "Thin loss", revenue: 88_000, expense: 89_200, on: true },
	{ name: "Break-even", revenue: 64_000, expense: 64_000, on: true },
	{ name: "Nothing yet", revenue: 0, expense: 0, on: true },
	{ name: "Switched off", revenue: 97_000, expense: 41_000, on: false },
] as const;

/** The bar in a taller box, from the base: `height` is a variant's to set. */
const TALL = 220;

export const ProfitLossBarShowcase: Component = () => (
	<div class="component-section component-section--full">
		<div class="example-group">
			<SectionTitle>ProfitLossBar</SectionTitle>
			<MutedBody>
				The mark stands at the net: solid for a profit, hollow for a loss. Each
				bar has its own scale.
			</MutedBody>
			<div class="division-card-demo">
				<For each={CASES}>
					{(c) => (
						<div>
							<MutedBody>{c.name}</MutedBody>
							<ProfitLossBar
								name={c.name}
								mark={{ shape: "diamond", color: "var(--sui-series-1)" }}
								revenueCents={c.revenue * 100}
								expenseCents={c.expense * 100}
								netCents={(c.revenue - c.expense) * 100}
								format={k}
								enabled={c.on}
							/>
						</div>
					)}
				</For>
				<div>
					<MutedBody>ShortProfitLossBar</MutedBody>
					<ShortProfitLossBar
						name="Short"
						mark={{ shape: "circle", color: "var(--sui-series-2)" }}
						revenueCents={12_700_000}
						expenseCents={2_500_000}
						netCents={10_200_000}
						format={k}
						enabled
					/>
				</div>
				<div>
					<MutedBody>Taller (ProfitLossBarBase)</MutedBody>
					<ProfitLossBarBase
						name="Taller"
						mark={{ shape: "circle", color: "var(--sui-series-2)" }}
						revenueCents={12_700_000}
						expenseCents={2_500_000}
						netCents={10_200_000}
						format={k}
						enabled
						height={TALL}
					/>
				</div>
			</div>
		</div>
	</div>
);
