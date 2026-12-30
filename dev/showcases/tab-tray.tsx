// TabTray — a tab bar over a tinted tray. The active tab is a folder tab in
// its own colour that opens into the tray. Shown with the six builders and a
// Compare lead tab, as the Thorcasting builder sub-header uses it.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
	TabTray,
	TabTrayBar,
	type TabTrayTab,
	TrayPinnedBox,
} from "../../src/components/TabTray";
import { MutedBody, SectionTitle, TextBody } from "../../src/components/Text";

const lead: readonly TabTrayTab[] = [
	{ id: "compare", label: "Compare", color: "#94a3b8" },
];

const builders: readonly TabTrayTab[] = [
	{ id: "payroll", label: "Payroll", color: "#2dd4bf" },
	{ id: "contracts", label: "Simple contracts", color: "#f472b6" },
	{ id: "hourly", label: "Hourly", color: "#a78bfa" },
	{ id: "licenses", label: "Licenses", color: "#a3e635" },
	{ id: "divisions", label: "Divisions", color: "#fde047" },
	{ id: "capex", label: "CapEx", color: "#7dd3fc" },
];

const labelOf = (id: string): string =>
	[...lead, ...builders].find((tab) => tab.id === id)?.label ?? id;

export const TabTrayShowcase: Component = () => {
	const [value, setValue] = createSignal("payroll");
	return (
		<div class="component-section component-section--full">
			<div class="example-group">
				<SectionTitle>TabTray</SectionTitle>
				<MutedBody>
					`lead` tabs, a rule, a `label`, the `tabs`, then `summary` on the
					right. Click a tab or use the arrow keys and Enter.
				</MutedBody>
				<div class="tab-tray-demo">
					<TabTray
						aria-label="Builder"
						lead={lead}
						label="Builders"
						tabs={builders}
						value={value()}
						onChange={setValue}
						summary={<>{labelOf(value())} · $434k/yr</>}
					>
						<TrayPinnedBox
							color={
								[...lead, ...builders].find((tab) => tab.id === value())
									?.color ?? "#94a3b8"
							}
						>
							<TextBody>
								A TrayPinnedBox: a sticky header in the tray's own tint.
							</TextBody>
						</TrayPinnedBox>
						<TextBody>The {labelOf(value())} builder's cards go here.</TextBody>
						<TextBody>The tray fills the remaining height.</TextBody>
					</TabTray>
				</div>
			</div>
			<div class="example-group">
				<SectionTitle>TabTrayBar</SectionTitle>
				<MutedBody>
					The bottom bar by itself, for a page whose body is not one tray card.
					Its tabs stand where the tabs of a `placement="bottom"` TabTray stand.
				</MutedBody>
				<TabTrayBar
					aria-label="Builder, bar only"
					lead={lead}
					label="Builders"
					tabs={builders}
					value={value()}
					onChange={setValue}
				/>
			</div>
		</div>
	);
};
