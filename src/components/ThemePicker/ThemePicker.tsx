// ============================================
// ThemePicker — Composed (Depth 2)
// Tags: shows:button, does:select, data:enum, role:control
// Owns: the list of theme buttons. Zero CSS: WrappedClusterRow wraps them,
// SmallButton draws the pressed one.
//
// Controlled and data only. It does not load or persist a theme: the app owns
// storage, and can change `value` from outside (a hotkey).
//
// The button carries no variant on purpose: `.sui-btn--outlined` comes after
// `.sui-btn--active` in the theme CSS, so an outlined button never looks
// pressed.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For } from "solid-js";
import { THEMES, type ThemeId } from "../../themes/manifest";
import { SmallButton } from "../Button";
import { WrappedClusterRow } from "../Layout";

export interface ThemePickerProps {
  /** The theme in use. */
  value: ThemeId;
  /** A theme was pressed. */
  onChange: (id: ThemeId) => void;
}

export const ThemePicker: Component<ThemePickerProps> = (props) => (
  <WrappedClusterRow>
    <For each={Object.values(THEMES)}>
      {(theme) => (
        <SmallButton
          active={props.value === theme.id}
          aria-pressed={attrValue(props.value === theme.id)}
          onClick={() => props.onChange(theme.id)}
        >
          {theme.displayName}
        </SmallButton>
      )}
    </For>
  </WrappedClusterRow>
);
