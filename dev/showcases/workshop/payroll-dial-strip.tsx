// The approved payroll prototype (owner, 2026-12-02; version 82), rebuilt
// from curried SUI parts only: `PayrollStripScreen` lives with the
// DialCardStrip showcase. Pick a starting state and a panel height; each
// state mounts a fresh screen. The strip FILLS the height it is given: the
// dials take the spare height, and nothing scrolls down.
import { For, type Component } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import { attrValue } from "../../../src/internal/solid-compat";
import { SmallButton } from "../../../src/components/Button";
import {
	ClusterRow,
	FixedHeightBox,
	NarrowStack,
} from "../../../src/components/Layout";
import { SectionTitle } from "../../../src/components/Text";
import { PayrollStripScreen, START_STATES } from "../dial-card-strip";

export const meta = { label: "Payroll dial strip" };

/** The panel heights to try: the UI's 384px floor, and taller windows. */
const HEIGHTS = [384, 520, 700] as const;

const PayrollDialStripBench: Component = () => {
	const [state, setState] = createSignal(0);
	const [height, setHeight] = createSignal<number>(HEIGHTS[0]);
	return (
		<div class="component-section component-section--full">
			<SectionTitle>Payroll dial strip</SectionTitle>
			<NarrowStack>
				<ClusterRow>
					<For keyed={false} each={START_STATES}>
						{(s, i) => (
							<SmallButton
								aria-pressed={attrValue(state() === i)}
								onClick={() => setState(i)}
							>
								{s().label}
							</SmallButton>
						)}
					</For>
				</ClusterRow>
				<ClusterRow>
					<For keyed={false} each={HEIGHTS}>
						{(h) => (
							<SmallButton
								aria-pressed={attrValue(height() === h())}
								onClick={() => setHeight(h())}
							>
								{h()}px
							</SmallButton>
						)}
					</For>
				</ClusterRow>
				<FixedHeightBox style={{ height: `${height()}px` }}>
					<For keyed={false} each={START_STATES}>
						{(s, i) => (
							<>
								{state() === i ? (
									<PayrollStripScreen start={s().start} />
								) : null}
							</>
						)}
					</For>
				</FixedHeightBox>
			</NarrowStack>
		</div>
	);
};

export default PayrollDialStripBench;
