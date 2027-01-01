// IdentitySettings (Depth 3, zero CSS). The identity section of a Settings page: the
// Tags: shows:field, does:edit, does:type, data:text, role:panel
// two things a person can change about who they are, display name and email. Two
// `SettingRow`s holding a `ThemedInput`. A field saves on Enter or when focus leaves it;
// a malformed email is not saved and the row says so.
import { attrValue, createSignal } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { ThemedInput } from "../Inputs";
import { SettingRow, SettingsSection } from "../SettingsSection";
import { type IdentityField, identityCommit, validIdentity } from "./identityCommit";

const TITLE = "Identity";
const FIELDS = {
  displayName: { label: "Display name", type: "text", autocomplete: "name" },
  email: { label: "Email", type: "email", autocomplete: "email" },
} as const;
const BAD_EMAIL = "Not an email address";

export interface IdentitySettingsProps {
  displayName: string;
  email: string;
  /** Called with the new name, trimmed; `""` when it was cleared. */
  onDisplayNameChange: (displayName: string) => void;
  /** Called with the new address, trimmed and well formed; `""` when it was cleared. */
  onEmailChange: (email: string) => void;
}

/** One field: what is typed stays until it is saved, so a late update cannot overwrite it. */
const IdentityRow: Component<{
  field: IdentityField;
  value: string;
  onSave: (value: string) => void;
}> = (props) => {
  const [draft, setDraft] = createSignal<string | null>(null);
  const [bad, setBad] = createSignal(false);
  const finish = (raw: string): void => {
    const ok = validIdentity(props.field, raw);
    setBad(!ok);
    if (!ok) return;
    const next = identityCommit(props.field, raw, props.value);
    setDraft(null);
    if (next !== null) props.onSave(next);
  };
  return (
    <SettingRow label={FIELDS[props.field].label} hint={bad() ? BAD_EMAIL : undefined}>
      <ThemedInput
        type={FIELDS[props.field].type}
        autocomplete={FIELDS[props.field].autocomplete}
        value={draft() ?? props.value}
        onInput={(e) => setDraft(e.currentTarget.value)}
        onBlur={(e) => finish(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish(e.currentTarget.value);
        }}
      />
    </SettingRow>
  );
};

/** The "Identity" section of a Settings page: display name and email, both editable. */
export const IdentitySettings: Component<IdentitySettingsProps> = (props) => (
  <SettingsSection title={TITLE}>
    <IdentityRow field="displayName" value={props.displayName} onSave={props.onDisplayNameChange} />
    <IdentityRow field="email" value={props.email} onSave={props.onEmailChange} />
  </SettingsSection>
);
