// ============================================
// SettingRow — Composite (Depth 2)
// Tags: shows:field, shows:text, does:edit, does:view, data:scalar, role:row
// Zero CSS. Composes TightStack, SettingWrapRow, SettingLabelBox and SettingControlRow
// (Layout) and SettingLabelText / TextSublabel (Text).
//
// One setting: its label, its control, and a line that explains it. The
// controls of successive rows start on one edge, whatever the labels say, and
// where the row is too narrow for both, the control goes under its label.
//
// THE LABEL NAMES THE CONTROL. The caller passes no id: the row finds the field
// it holds and names it (internal/dom/nameField). A row with no field of its
// own, such as one with two buttons or a plain figure, is a group with the
// label as its name.
//
// A yes/no setting is a `CheckboxField`, which has its own label and hint.
// ============================================
import { trackedEffect, attrValue, onMount } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { type NamedField, nameField } from "../../internal/dom/nameField";
import "../../internal/style/settingTouch.css";
import {
  SettingControlRow,
  SettingLabelBox,
  SettingWrapRow,
  TightStack,
} from "../Layout";
import { SettingLabelText, TextSublabel } from "../Text";

export interface SettingRowProps {
  /** What the setting is. It names the control. */
  label: string;
  /** One line that explains the setting. It describes the control. */
  hint?: string;
  /** The one control, a figure to read, or the buttons that act on it. */
  children: JSX.Element;
}

/**
 * One setting in a `SettingsSection`.
 *
 * @example
 *   <SettingRow label="Date format" hint="Every date on screen uses it.">
 *     <Picker label="Date format" options={formats} picked={format()} onPick={setFormat} />
 *   </SettingRow>
 */
export const SettingRow: Component<SettingRowProps> = (props) => {
  const labelId = `setting-${createUniqueId()}`;
  const hintId = `${labelId}-hint`;
  const [slot, setSlot] = createSignal<HTMLElement>();
  const [field, setField] = createSignal<NamedField>();

  const name = (): void => {
    const el = slot();
    if (el === undefined) return;
    setField(nameField(el, { label: props.label, labelId, hintId, hasHint: Boolean(props.hint) }));
  };

  onMount(() => {
    // After the children are in the page, and again when the row's control is
    // swapped (a value that turns into a field).
    trackedEffect(name);
    const swaps = new MutationObserver(name);
    const el = slot();
    if (el !== undefined) swaps.observe(el, { childList: true, subtree: true });
    onCleanup(() => swaps.disconnect());
  });

  const isGroup = () => field() === undefined;

  return (
    <TightStack
      role={isGroup() ? "group" : undefined}
      aria-labelledby={attrValue(isGroup() ? labelId : undefined)}
      aria-describedby={attrValue(isGroup() && props.hint ? hintId : undefined)}
      data-setting-row=""
    >
      <SettingWrapRow>
        <SettingLabelBox>
          <SettingLabelText id={labelId} for={field()?.labelFor}>
            {props.label}
          </SettingLabelText>
        </SettingLabelBox>
        <SettingControlRow ref={ownedRef(setSlot)}>{props.children}</SettingControlRow>
      </SettingWrapRow>
      <Show when={props.hint}>
        <TextSublabel id={hintId}>{props.hint}</TextSublabel>
      </Show>
    </TightStack>
  );
};
