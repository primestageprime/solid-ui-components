// WeekStartSetting (Depth 3, zero CSS). The first day of the week in an app's General
// Tags: shows:field, shows:button, does:select, data:enum, role:row
// settings: Sunday or Monday. A `SettingRow` holding a `SegmentedControl`. Uncontrolled it
// runs on the `weekStart` of the localization stub model; give `weekStart` and `onChange`
// to drive it from the app's own model.
import type { Component } from "solid-js";
import { attrValue } from "../../internal/solid-compat";
import { SegmentedControl, type SegmentOption } from "../SegmentedControl";
import { SettingRow } from "../SettingsSection";
import { localizationState, setLocalization, type WeekStart } from "./settingsState";

const LABEL = "First day of week";
const OPTIONS: SegmentOption[] = [
  { value: "0", label: "Sunday" },
  { value: "1", label: "Monday" },
];

export interface WeekStartSettingProps {
  /** 0 for Sunday, 1 for Monday (default: the stub model). */
  weekStart?: WeekStart;
  /** Called with the new choice (default: stores it in the stub model). */
  onChange?: (weekStart: WeekStart) => void;
}

/** The "First day of week" row of a General settings section: Sunday or Monday. */
export const WeekStartSetting: Component<WeekStartSettingProps> = (props) => {
  const weekStart = (): WeekStart => props.weekStart ?? localizationState().weekStart ?? 1;
  const change = (value: string): void => {
    const next: WeekStart = value === "0" ? 0 : 1;
    if (props.onChange) props.onChange(next);
    else setLocalization({ weekStart: next });
  };
  return (
    <SettingRow label={LABEL}>
      <SegmentedControl
        aria-label={attrValue(LABEL)}
        options={OPTIONS}
        value={String(weekStart())}
        onValueChange={change}
      />
    </SettingRow>
  );
};
