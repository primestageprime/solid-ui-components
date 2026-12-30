// AccountSection and BalanceEditRow in the words of the app that uses them
// (Thorcasting). The accounts and the figures are made up.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  type AccountDraft,
  AccountSection,
  type HeldAccount,
} from "../../src/components/AccountSection";
import {
  BalanceEditRow,
  type BalanceOffer,
  type DatedBalance,
} from "../../src/components/BalanceEditRow";
import { SettingsPageStack } from "../../src/components/Layout";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/components/TypeToConfirm";

const KINDS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
  { id: "clearing", label: "Clearing" },
];
const HARBOR: HeldAccount = {
  id: "1",
  name: "Harbor Checking",
  kind: "cash",
  origin: "QuickBooks",
  balanceCents: 4_821_950,
  bank: { cents: 4_796_210, asOf: "Dec 18, 2026" },
};
const LONG: HeldAccount = {
  id: "2",
  name: "Northern Counties Commercial Reserve and Payroll Holding Account",
  kind: "clearing",
  origin: "Imported from ledger-2026-12.csv",
  balanceCents: -128_450_000_00,
};
const MERGING = [
  { name: "Harbor Checking", origin: "QuickBooks", balance: "$48,219.50" },
  { name: "Harbor Savings", origin: "QuickBooks", balance: "$12,000.00" },
  { name: "Petty cash", origin: "Added by hand", balance: "-$25.00" },
];

const DONE: SubmitOutcome = { kind: "done" };
const after = <T,>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

/** The account section over a pretend server. */
const Account: Component<{ start: HeldAccount | null; refuseDelete?: string }> = (props) => {
  const [account, setAccount] = createSignal(props.start);
  const save = async (draft: AccountDraft): Promise<SubmitOutcome> => {
    if (draft.name.toLowerCase() === "refuse")
      return after(1200, {
        kind: "refused",
        reason: "The server did not save this account: another account has this name.",
      });
    await after(2000, undefined);
    setAccount({ ...(account() ?? { id: "new", origin: "Added by hand", balanceCents: 0 }), ...draft });
    return DONE;
  };
  const remove = async (): Promise<SubmitOutcome> => {
    if (props.refuseDelete !== undefined)
      return after(1200, { kind: "refused", reason: props.refuseDelete });
    await after(1500, undefined);
    setAccount(null);
    return DONE;
  };
  return (
    <AccountSection
      account={account()}
      kinds={KINDS}
      balanceNote="The forecast starts from it. Change it under Forecast start."
      onSave={save}
      onDelete={remove}
    />
  );
};

const dayWords = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
const money = (cents: number): string =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

const Balance: Component<{
  title: string;
  start: DatedBalance | null;
  offer?: BalanceOffer;
  refuse?: string;
}> = (props) => {
  const [onFile, setOnFile] = createSignal(props.start);
  const statement = () => {
    const now = onFile();
    if (now === null) return "Type the cash this company holds on that day, then Save.";
    return now.day === ""
      ? `Saved ${money(now.cents)} with no date, so it is read as today's balance every day. Save it with the day it is true for.`
      : `The forecast opens on ${dayWords(now.day)} with ${money(now.cents)}. Imports don't change it.`;
  };
  const save = async (balance: DatedBalance): Promise<SubmitOutcome> => {
    if (props.refuse !== undefined) return after(1200, { kind: "refused", reason: props.refuse });
    await after(2000, undefined);
    setOnFile(balance);
    return DONE;
  };
  const offer = (): BalanceOffer | undefined =>
    props.offer && {
      ...props.offer,
      blocked: onFile() === null ? "Save a starting balance in the fields above first." : undefined,
    };
  return (
    <SettingsSection title={props.title}>
      <BalanceEditRow
        label="Starting balance"
        onFile={onFile()}
        today="2026-12-22"
        statement={statement()}
        offer={offer()}
        onSave={save}
      />
    </SettingsSection>
  );
};

const OFFER: BalanceOffer = {
  source: "QuickBooks",
  cents: 4_796_210,
  day: "2026-12-18",
  asOf: "Dec 18, 2026",
};

/** Every state of the two parts. The review page draws this too. */
export const AccountPartsDemo: Component = () => (
  <SettingsPageStack>
    <TextBody>
      Saving takes two seconds, and the name "refuse" is refused. The server refuses to delete this
      account.
    </TextBody>
    <Account
      start={HARBOR}
      refuseDelete="Scenario 14 still pays from this account. Move its lines to another account, then delete this one."
    />
    <TextBody>A long name and a balance below zero. This one can be deleted.</TextBody>
    <Account start={LONG} />
    <TextBody>A company with no account yet.</TextBody>
    <Account start={null} />
    <SettingsSection
      title="Several cash accounts, waiting to merge"
      note="This company's cash total already counts all of them. The next import merges them."
    >
      <For each={MERGING}>
        {(account) => (
          <SettingRow label={account.name} hint={`Cash account · ${account.origin}`}>
            <TextBody>{account.balance}</TextBody>
          </SettingRow>
        )}
      </For>
    </SettingsSection>
    <Balance title="Forecast start, with an offer" start={{ cents: 4_821_950, day: "2026-12-01" }} offer={OFFER} />
    <Balance title="Forecast start, nothing on file" start={null} offer={OFFER} />
    <Balance title="Forecast start, below zero and with no day" start={{ cents: -1_250_075, day: "" }} />
    <Balance
      title="Forecast start, every save refused"
      start={{ cents: 0, day: "2026-12-01" }}
      refuse="The server did not save this balance: a scenario already starts before that day."
    />
  </SettingsPageStack>
);

export const AccountPartsShowcase: Component = () => (
  <div>
    <SectionTitle>Accounts and starting balance</SectionTitle>
    <CardSurface class="account-parts-demo">
      <AccountPartsDemo />
    </CardSurface>
  </div>
);
