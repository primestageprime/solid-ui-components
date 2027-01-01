// TimeFormatSetting (Depth 3, zero CSS). The one time format choice of an app's General
// Tags: shows:field, shows:button, does:select, data:enum, role:row
// settings: 24-hour or AM/PM. A `SettingRow` holding a `SegmentedControl`. Uncontrolled it
// runs on the `hour12` of the localization stub model; give `hour12` and `onChange` to drive
// it from the app's own model.
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { SegmentedControl, type SegmentOption } from "../SegmentedControl";
import { SettingRow } from "../SettingsSection";
import { localizationState, setLocalization } from "./settingsState";

const LABEL = "Time format";
const OPTIONS: SegmentOption[] = [
  { value: "h23", label: "24-hour" },
  { value: "h12", label: "AM/PM" },
];

export interface TimeFormatSettingProps {
  /** True for AM/PM, false for 24-hour (default: the stub model). */
  hour12?: boolean;
  /** Called with the new choice (default: stores it in the stub model). */
  onChange?: (hour12: boolean) => void;
}

/** The "Time format" row of a General settings section: 24-hour or AM/PM. */
export const TimeFormatSetting: Component<TimeFormatSettingProps> = (props) => {
  const hour12 = (): boolean => props.hour12 ?? localizationState().hour12;
  const change = (value: string): void => {
    const next = value === "h12";
    if (props.onChange) props.onChange(next);
    else setLocalization({ hour12: next });
  };
  return (
    <SettingRow label={LABEL}>
      <SegmentedControl
        aria-label={attrValue(LABEL)}
        options={OPTIONS}
        value={hour12() ? "h12" : "h23"}
        onValueChange={change}
      />
    </SettingRow>
  );
};
