// CopyField and TypeToConfirm in the words of the app that uses them
// (Thorcasting). Every link, token and name here is made up.
import type { Component } from "solid-js";
import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import { CheckboxField } from "../../src/components/Checkbox";
import { SettingsPageStack } from "../../src/components/Layout";
import { CopyField } from "../../src/components/CopyField";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextSublabel } from "../../src/components/Text";
import { type SubmitOutcome, TypeToConfirm } from "../../src/components/TypeToConfirm";

const INVITE = "https://thorcasting.example/join/fake-invite-7Hq2-not-real";
const TOKEN = "fake_agent_token_0O1lI_not_a_real_secret_9f41c2e07a";
const COMMAND = `thorcasting agent redeem --token ${TOKEN}`;
const COMPANY = "Fernhollow Landscaping";
const LONG_COMPANY =
  "Whitfield, Lindqvist-Oyelaran & Daughters Commercial Refrigeration and Cold-Chain Logistics (Northwest) LLC";

const later = (outcome: SubmitOutcome): Promise<SubmitOutcome> =>
  new Promise((resolve) => setTimeout(() => resolve(outcome), 900));

/** The two parts on one settings page. The review page draws this too. */
export const CopyAndConfirmDemo: Component = () => {
  const [last, setLast] = createSignal("Nothing has run.");
  const done = (words: string) => async (): Promise<SubmitOutcome> => {
    const outcome = await later({ kind: "done" });
    setLast(words);
    return outcome;
  };
  return (
    <SettingsPageStack>
      <SettingsSection title="Invite a teammate">
        <SettingRow label="Invite link" hint="Anyone with this link can join as a member. It works once.">
          <CopyField label="Invite link" value={INVITE} />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Agent token">
        <SettingRow label="Token" hint="This is the only time the token is shown.">
          <CopyField label="Token" value={TOKEN} />
        </SettingRow>
        <SettingRow label="Redeem command" hint="Run it on the machine that the agent uses.">
          <CopyField label="Redeem command" value={COMMAND} />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="On its own">
        <TextSublabel>Share this link:</TextSublabel>
        <CopyField label="Link to share" value={INVITE} />
      </SettingsSection>
      <SettingsSection title="Danger zone" note={last()}>
        <TypeToConfirm
          title="Reset company data"
          phrase={COMPANY}
          phraseKind="company name"
          action="Reset company data"
          onConfirm={done("The reset ran.")}
        >
          This permanently deletes the company's budget, forecast and QuickBooks data, and its
          QuickBooks connection. Members are kept. This cannot be undone.
        </TypeToConfirm>
        <TypeToConfirm
          title="Delete company"
          phrase={LONG_COMPANY}
          phraseKind="company name"
          action="Delete company"
          onConfirm={done("The delete ran.")}
        >
          This permanently deletes the company, its members' access, its invites and its QuickBooks
          connection. Export the data first if you may need it again. This cannot be undone.
        </TypeToConfirm>
        <TypeToConfirm
          title="Delete company during a sync"
          phrase="Acme"
          phraseKind="company name"
          action="Delete company"
          onConfirm={() =>
            later({
              kind: "refused",
              reason: "A QuickBooks sync is running for this company. Wait until it ends, then try again.",
            })
          }
        >
          This one refuses: type Acme to see the reason in the card.
        </TypeToConfirm>
      </SettingsSection>
    </SettingsPageStack>
  );
};

/** While on, every copy on the page fails, as on a page without https. */
const useRefusal = () => {
  const [on, setOn] = createSignal(false);
  const toggle = (refuse: boolean) => {
    setOn(refuse);
    if (refuse) {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    } else Reflect.deleteProperty(navigator, "clipboard");
  };
  onCleanup(() => toggle(false));
  return { on, toggle };
};

export const CopyAndConfirmShowcase: Component = () => {
  const refusal = useRefusal();
  return (
    <div>
      <SectionTitle>Copy field and type-to-confirm</SectionTitle>
      <CheckboxField
        label="Refuse every copy"
        hint="The page then has no clipboard, as on plain http."
        checked={refusal.on()}
        onCheckedChange={refusal.toggle}
      />
      <CardSurface class="copy-confirm-demo">
        <CopyAndConfirmDemo />
      </CardSurface>
    </div>
  );
};
