// The approved payroll prototype (owner, 2026-12-02), rebuilt from curried SUI
// parts only: `PayrollStripScreen` lives with the DialCardStrip showcase. Pick
// a starting state; each one mounts a fresh screen.
import { type Component, createSignal, Index } from "solid-js";
import { SmallButton } from "../../../src/components/Button";
import { ClusterRow, NarrowStack } from "../../../src/components/Layout";
import { SectionTitle } from "../../../src/components/Text";
import { PayrollStripScreen, START_STATES } from "../dial-card-strip";

export const meta = { label: "Payroll dial strip" };

const PayrollDialStripBench: Component = () => {
	const [state, setState] = createSignal(0);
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
				<Index each={START_STATES}>
					{(s, i) => (
						<>
							{state() === i ? <PayrollStripScreen start={s().start} /> : null}
						</>
					)}
				</Index>
			</NarrowStack>
		</div>
	);
};

export default PayrollDialStripBench;
