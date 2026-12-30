// The y-axis split button a chart's header carries: the mode's main face
// (shrink to fit, edit the lock) and its ▾ menu of the modes. ChartFrame and
// both cards of StackedChartFrame draw this one button, so a chart's y-axis
// control is SUI's in every frame (owner, 2026-12-18: the prototype lacked the
// app's own copy of it).
import type { JSX } from "@solidjs/web";
import { ModeSplitButton } from "../ModeSplitButton";
import { CHART_Y_AXIS_MODES, type ChartYAxisMode } from "./yAxisModes";

/** A chart's y-axis control: the mode (controlled), a pick from the menu, a press of the face. */
export interface ChartYAxisControl {
  readonly mode: ChartYAxisMode;
  readonly onModeChange: (mode: ChartYAxisMode) => void;
  readonly onPress: () => void;
}

export const ChartYAxisButton = (props: ChartYAxisControl): JSX.Element => (
  <ModeSplitButton<ChartYAxisMode>
    modes={CHART_Y_AXIS_MODES}
    mode={props.mode}
    onPress={() => props.onPress()}
    onModeChange={(next) => props.onModeChange(next)}
    menuLabel="Y-axis mode"
    menuIcon="menu"
  />
);
