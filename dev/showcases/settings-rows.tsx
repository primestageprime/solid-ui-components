// A Settings page in the words of the app that uses it (Thorcasting): every
// kind of row its tabs hold. The page passes data and callbacks only.
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  SmallDangerButton,
  SmallOutlinedButton,
  SmallPrimaryButton,
} from "../../src/components/Button";
import { CheckboxField } from "../../src/components/Checkbox";
import { ThemedInput } from "../../src/components/Inputs";
import { SettingsPageStack } from "../../src/components/Layout";
import { Picker } from "../../src/components/Picker";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { IdentitySettings, TimeFormatSetting, WeekStartSetting } from "../../src/components/SettingsTabs";
import { CardSurface } from "../../src/components/Surface";
import {
  CaptionLabel,
  CompactMonoValue,
  SectionTitle,
  TextBody,
  TextSublabel,
} from "../../src/components/Text";
import { ThemedNumberInput } from "../../src/components/ThemedNumberInput";
import { Toggle } from "../../src/components/Toggle";

const DATE_FORMATS = [
  { id: "iso", label: "2027-01-31" },
  { id: "us", label: "01/31/2027" },
  { id: "long", label: "31 January 2027" },
];
const FLAGS = [
  { id: "ladders", label: "Purchase ladders", hint: "Shows the ladder editor on the Assets page." },
  { id: "weekly", label: "Weekly view", hint: "Adds a week to the time scale." },
];
const MEMBERS = [
  { id: "ana", name: "Ana Whitfield", joined: "Joined 2026-03-14" },
  { id: "bo", name: "Bo Lindqvist-Oyelaran (bookkeeping)", joined: "Joined 2026-08-02" },
];
const ROLES = [
  { id: "owner", label: "Owner" },
  { id: "member", label: "Member" },
];

const Settings: Component = () => {
  const [floor, setFloor] = createSignal<number | undefined>(-25_000);
  const [goal, setGoal] = createSignal<number | undefined>(400_000);
  const [gain, setGain] = createSignal<number | undefined>(5);
  const [warn, setWarn] = createSignal(true);
  const [sync, setSync] = createSignal(true);
  const [format, setFormat] = createSignal("iso");
  const [scale, setScale] = createSignal("month");
  const [hour12, setHour12] = createSignal(true);
  const [dark, setDark] = createSignal(true);
  const [flags, setFlags] = createSignal<readonly string[]>(["ladders"]);
  const [roles, setRoles] = createSignal<Record<string, string>>({ ana: "owner", bo: "member" });
  const [agent, setAgent] = createSignal("");
  const [rotated, setRotated] = createSignal(false);
  const [name, setName] = createSignal("Dana Whitfield");
  const [email, setEmail] = createSignal("dana@example.com");
  return (
    <SettingsPageStack>
      <IdentitySettings displayName={name()} email={email()} onDisplayNameChange={setName} onEmailChange={setEmail} />
      <SettingsSection title="Cash floor">
        <SettingRow
          label="Floor ($)"
          hint="Cash runs out the day the balance crosses this floor. Negative if a credit line lets you spend below zero."
        >
          <ThemedNumberInput name="floor" step={1000} max={9_999_999} value={floor} onChange={setFloor} />
        </SettingRow>
        <SettingRow
          label="Cash goal ($)"
          hint="The balance you are saving toward. Blank or 0 for none."
        >
          <ThemedNumberInput name="goal" step={1000} min={0} max={9_999_999} value={goal} onChange={setGoal} />
        </SettingRow>
        <SettingRow label="Minimum monthly gain, as a percentage of average monthly revenue">
          <ThemedNumberInput name="gain" min={0} max={100} value={gain} onChange={setGain} />
        </SettingRow>
        <CheckboxField
          label="Warn below the floor"
          hint="The bell says so on the first day the forecast crosses it."
          checked={warn()}
          onCheckedChange={setWarn}
        />
      </SettingsSection>

      <SettingsSection title="Display">
        <SettingRow label="Date format" hint="Every date on screen uses it.">
          <Picker label="Date format" options={DATE_FORMATS} picked={format()} onPick={setFormat} />
        </SettingRow>
        <TimeFormatSetting hour12={hour12()} onChange={setHour12} />
        <WeekStartSetting />
        <SettingRow label="Today reads">
          <TextBody>2027-01-31 · Jan 31 without the year</TextBody>
        </SettingRow>
        <SettingRow label="Time scale" hint="The scale a chart opens on.">
          <SegmentedControl
            options={[
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "quarter", label: "Quarter" },
            ]}
            value={scale()}
            onValueChange={setScale}
          />
        </SettingRow>
        <SettingRow label="Mode">
          <Toggle label="Dark" checked={dark()} onCheckedChange={setDark} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Feature flags"
        note="A flag covers every company on this deployment, and it takes effect as soon as it saves."
      >
        <For each={FLAGS}>
          {(flag) => (
            <CheckboxField
              label={flag.label}
              hint={flag.hint}
              checked={flags().includes(flag.id)}
              onCheckedChange={(on) =>
                setFlags(on ? [...flags(), flag.id] : flags().filter((id) => id !== flag.id))
              }
            />
          )}
        </For>
      </SettingsSection>

      <SettingsSection title="QuickBooks">
        <SettingRow label="Connection" hint="Last sync that worked: 2027-01-31 06:00">
          <TextBody>Connected · realm 4620816365</TextBody>
          <SmallOutlinedButton>Test connection</SmallOutlinedButton>
          <SmallOutlinedButton>Disconnect</SmallOutlinedButton>
        </SettingRow>
        <CheckboxField label="Sync every day" checked={sync()} onCheckedChange={setSync} />
      </SettingsSection>

      <SettingsSection title="Members">
        <For each={MEMBERS}>
          {(member) => (
            <SettingRow label={member.name}>
              <Picker
                label={member.name}
                options={ROLES}
                picked={roles()[member.id] ?? null}
                onPick={(role) => setRoles({ ...roles(), [member.id]: role })}
              />
              <TextSublabel>{member.joined}</TextSublabel>
              <SmallDangerButton>Remove</SmallDangerButton>
            </SettingRow>
          )}
        </For>
      </SettingsSection>

      <SettingsSection
        title="Agent identities"
        note="An agent acts for you in every company you belong to, with member rights and nothing more."
      >
        <TextSublabel>No agent identities yet.</TextSublabel>
        <SettingRow label="New agent">
          <ThemedInput
            value={agent()}
            placeholder="Laptop CLI"
            onInput={(e) => setAgent(e.currentTarget.value)}
          />
          <SmallPrimaryButton disabled={agent().trim() === ""}>Add</SmallPrimaryButton>
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Secrets"
        note="A fresh deploy refuses invites until each secret is rotated once."
      >
        <SettingRow label="invite">
          <SmallOutlinedButton onClick={() => setRotated(true)}>Rotate</SmallOutlinedButton>
          <Show when={rotated()}>
            <TextBody>Rotated.</TextBody>
          </Show>
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="About this build">
        <SettingRow label="Engine revision (this page)">
          <CompactMonoValue>9f41c2e07a</CompactMonoValue>
        </SettingRow>
        <SettingRow label="UI build">
          <CompactMonoValue>0ee679c8e</CompactMonoValue>
        </SettingRow>
      </SettingsSection>
    </SettingsPageStack>
  );
};

export const SettingsRowsShowcase: Component = () => (
  <div class="example-grid">
    <SectionTitle>Settings section and rows</SectionTitle>
    <div class="settings-demo">
      <CardSurface>
        <Settings />
      </CardSurface>
    </div>
    <CaptionLabel>The same page at a phone's width: a control goes under its label</CaptionLabel>
    <div class="settings-demo settings-demo--phone">
      <CardSurface>
        <Settings />
      </CardSurface>
    </div>
  </div>
);
