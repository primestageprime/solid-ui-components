// ============================================
// SettingsSection — Composite (Depth 2)
// Tags: shows:panel, shows:header, shows:text, shows:field, does:edit, does:view, data:grouped, role:section
// Zero CSS. Composes SettingsStack and TightStack (Layout), SubsectionTitle and
// TextSublabel (Text) and FlushDivider.
//
// A titled group of settings: `SettingRow`s and `CheckboxField`s, or free
// content such as a table. The title is a real heading, and it names the group,
// so a screen reader says which section a field is in.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import "../../internal/style/settingTouch.css";
import { FlushDivider } from "../Divider";
import { SettingsStack, TightStack } from "../Layout";
import { SubsectionTitle, TextSublabel } from "../Text";

export interface SettingsSectionProps {
  /** The heading. It names the group. */
  title: string;
  /** A line at the end that holds for the whole section. */
  note?: string;
  /** `SettingRow`s, `CheckboxField`s, or other content. */
  children: JSX.Element;
}

/**
 * A titled group of settings.
 *
 * @example
 *   <SettingsSection title="Runway" note="It applies to every scenario.">
 *     <SettingRow label="Runway floor (months)" hint="Purchases wait for it.">
 *       <ThemedNumberInput name="runway" value={months} onChange={setMonths} />
 *     </SettingRow>
 *     <CheckboxField label="Warn below the floor" checked={warn()} onCheckedChange={setWarn} />
 *   </SettingsSection>
 */
export const SettingsSection: Component<SettingsSectionProps> = (props) => {
  const titleId = `settings-${createUniqueId()}`;
  const noteId = `${titleId}-note`;
  return (
    <SettingsStack
      role="group"
      aria-labelledby={attrValue(titleId)}
      aria-describedby={attrValue(props.note ? noteId : undefined)}
      data-settings-section=""
    >
      <TightStack>
        <SubsectionTitle id={titleId}>{props.title}</SubsectionTitle>
        <FlushDivider aria-hidden="true" />
      </TightStack>
      {props.children}
      <Show when={props.note}>
        <TextSublabel id={noteId}>{props.note}</TextSublabel>
      </Show>
    </SettingsStack>
  );
};
