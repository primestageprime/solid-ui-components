// The approved payroll prototype (owner, 2026-12-02; version 82), rebuilt
// from curried SUI parts only: `PayrollStripScreen` lives with the
// DialCardStrip showcase. Pick a starting state and a panel height; each
// state mounts a fresh screen. The strip FILLS the height it is given: the
// dials take the spare height, and nothing scrolls down.
import { type Component, createSignal, Index } from "solid-js";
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
					<Index each={START_STATES}>
						{(s, i) => (
							<SmallButton
								aria-pressed={state() === i}
								onClick={() => setState(i)}
							>
								{s().label}
							</SmallButton>
						)}
					</Index>
				</ClusterRow>
				<ClusterRow>
					<Index each={HEIGHTS}>
						{(h) => (
							<SmallButton
								aria-pressed={height() === h()}
								onClick={() => setHeight(h())}
							>
								{h()}px
							</SmallButton>
						)}
					</Index>
				</ClusterRow>
				<FixedHeightBox style={{ height: `${height()}px` }}>
					<Index each={START_STATES}>
						{(s, i) => (
							<>
								{state() === i ? (
									<PayrollStripScreen start={s().start} />
								) : null}
							</>
						)}
					</Index>
				</FixedHeightBox>
			</NarrowStack>
		</div>
	);
};

export default PayrollDialStripBench;
