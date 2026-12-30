// The parts that a Settings page still needed, on made-up data. The words and
// the numbers are a demo; every size and look is SUI's.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  AccountSection,
  type AccountDraft,
  type HeldAccount,
} from "../../src/components/AccountSection";
import { ManagedListSection } from "../../src/components/Auth";
import type { AuthApi, AuthIdentity } from "../../src/components/Auth/types";
import { SmallOutlinedButton } from "../../src/components/Button";
import { SettingsPageStack } from "../../src/components/Layout";
import { FullscreenModal } from "../../src/components/Modal";
import { Link } from "../../src/components/Navigation";
import { NumberSettingRow } from "../../src/components/NumberSettingRow";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { SubmitFieldRow } from "../../src/components/SubmitFieldRow";
import { UnderlineTabs } from "../../src/components/Tabs";
import { SectionTitle, TextBody } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/internal/submission";

const DONE: SubmitOutcome = { kind: "done" };
/** As long as a server takes. */
const answer = (outcome: SubmitOutcome): Promise<SubmitOutcome> =>
  new Promise((resolve) => setTimeout(() => resolve(outcome), 600));

const KINDS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
];

const Numbers: Component = () => {
  const [months, setMonths] = createSignal(6);
  const [floor, setFloor] = createSignal(-25_000);
  const [goal, setGoal] = createSignal(400_000);
  const [gain, setGain] = createSignal(5);
  const [days, setDays] = createSignal(30);
  /** An app says this in a notification. */
  const [last, setLast] = createSignal("Nothing yet");
  /** Save a number in this page, and answer. */
  const keep = (name: string, set: (value: number) => void) => async (value: number) => {
    const outcome = await answer(DONE);
    set(value);
    setLast(`${name}: ${value}`);
    return outcome;
  };
  return (
    <>
      <SettingsSection title="Numbers">
        <NumberSettingRow
          label="Runway floor"
          hint="Purchases wait for it. 1 to 60."
          value={months()}
          unit="months"
          min={1}
          max={60}
          onSave={keep("Runway floor", setMonths)}
        />
        <NumberSettingRow
          label="Cash floor ($)"
          hint="Cash runs out the day the balance crosses this floor. Negative if a credit line lets you spend below zero."
          value={floor()}
          onSave={keep("Cash floor", setFloor)}
        />
        <NumberSettingRow
          label="Cash goal ($)"
          hint="The balance you are saving toward. Blank or 0 for none."
          value={goal()}
          min={0}
          blank={0}
          onSave={keep("Cash goal", setGoal)}
        />
        <NumberSettingRow
          label="Minimum monthly gain, as a percentage of average monthly revenue"
          value={gain()}
          unit="%"
          min={0}
          max={100}
          onSave={keep("Minimum monthly gain", setGain)}
        />
        <NumberSettingRow
          label="Refuses every save"
          hint="Type another number and press Enter."
          value={days()}
          unit="days"
          min={0}
          max={65_535}
          onSave={() =>
            answer({ kind: "refused", reason: "Only an owner can change this." })
          }
        />
      </SettingsSection>
      <SettingsSection title="Reset">
        <SettingRow label="Last saved">
          <TextBody>{last()}</TextBody>
        </SettingRow>
        <SettingRow label="Put the first numbers back">
          <SmallOutlinedButton
            onClick={() => {
              setMonths(6);
              setFloor(-25_000);
              setGoal(400_000);
              setGain(5);
              setDays(30);
            }}
          >
            Reset
          </SmallOutlinedButton>
        </SettingRow>
      </SettingsSection>
    </>
  );
};

const Invites: Component = () => {
  const [last, setLast] = createSignal("No link yet");
  return (
    <SettingsSection title="Invites">
      <SubmitFieldRow
        label="Who is it for?"
        hint="The link works once. Type “taken” for a refusal."
        placeholder="Ana, bookkeeping"
        action="Create invite link"
        check={(text) => (text.length > 40 ? "Use 40 characters or fewer." : undefined)}
        onSubmit={async (text) => {
          if (text === "taken")
            return answer({ kind: "refused", reason: "An open invite has this name already." });
          const outcome = await answer(DONE);
          setLast(`For ${text}`);
          return outcome;
        }}
      />
      <SettingRow label="Last link">
        <TextBody>{last()}</TextBody>
      </SettingRow>
      <SettingRow label="Need help?">
        <Link href="#settings-fit">Contact support</Link>
      </SettingRow>
    </SettingsSection>
  );
};

/** One of several accounts, under its own name. */
const Account: Component<{ start: HeldAccount }> = (props) => {
  const [account, setAccount] = createSignal<HeldAccount | null>(props.start);
  const save = async (draft: AccountDraft) => {
    const outcome = await answer(DONE);
    setAccount({ ...props.start, ...draft });
    return outcome;
  };
  return (
    <AccountSection
      title={account()?.name}
      account={account()}
      kinds={KINDS}
      onSave={save}
      onDelete={async () => {
        const outcome = await answer(DONE);
        setAccount(null);
        return outcome;
      }}
    />
  );
};

const IDENTITIES: AuthIdentity[] = [
  { provider: "google-oauth2", user_id: "1", connection: "google-oauth2", isSocial: true },
  { provider: "windowslive", user_id: "2", connection: "windowslive", isSocial: true },
];
const LOGINS: AuthApi = {
  getAuth0User: async () => ({ sub: "google-oauth2|1", name: "Ana", email: "ana@example.com" }),
  logout: async () => {},
  getMyIdentities: async () => IDENTITIES,
  linkAnotherMethod: async () => [],
  unlinkMethod: async () => [IDENTITIES[0]],
  getUnlinkedSiblingHint: async () => null,
  connections: () => [
    { connection: "google-oauth2", label: "Google" },
    { connection: "windowslive", label: "Microsoft" },
  ],
  connectionLabel: (name) => (name === "windowslive" ? "Microsoft" : "Google"),
};

/** The whole page, as Settings shows it. */
export const SettingsFitDemo: Component = () => (
  <SettingsPageStack>
    <Numbers />
    <Invites />
    <Account
      start={{ id: "1", name: "Operating", kind: "cash", origin: "QuickBooks", balanceCents: 1_234_500 }}
    />
    <Account
      start={{ id: "2", name: "Company card", kind: "card", origin: "Added by hand", balanceCents: -82_000 }}
    />
    <ManagedListSection auth={LOGINS} mergeBeforeLink={async () => {}} />
  </SettingsPageStack>
);

const TABS = ["Forecast", "Accounts", "Integrations", "Team", "Display", "Company", "Export", "About"].map(
  (label) => ({ id: label, label }),
);

export const SettingsFitShowcase: Component = () => {
  const [open, setOpen] = createSignal(false);
  const [tab, setTab] = createSignal("Forecast");
  return (
    <div>
      <SectionTitle>Settings page: width, numbers, a field with its button</SectionTitle>
      <SmallOutlinedButton onClick={() => setOpen(true)}>Open it as a dialog</SmallOutlinedButton>
      <SettingsFitDemo />
      <FullscreenModal
        open={open()}
        onClose={() => setOpen(false)}
        header={<UnderlineTabs tabs={TABS} activeTab={tab()} onTabChange={setTab} />}
      >
        <SettingsFitDemo />
      </FullscreenModal>
    </div>
  );
};
