// AccountRow, AccountForm and BalanceEditRow in the words of the app that uses
// them (Thorcasting). The accounts and the figures are made up.
import { type Component, For, Show, createSignal } from "solid-js";
import { AccountForm, type AccountDraft } from "../../src/components/AccountForm";
import { AccountRow, type BankFigure } from "../../src/components/AccountRow";
import {
  BalanceEditRow,
  type BalanceOffer,
  type DatedBalance,
} from "../../src/components/BalanceEditRow";
import { SmallOutlinedButton } from "../../src/components/Button";
import { EmptyState } from "../../src/components/Feedback";
import { SettingsPairGrid, NarrowStack, SettingsPageStack } from "../../src/components/Layout";
import { SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody, TextSublabel } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/components/TypeToConfirm";

interface Account {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly origin: string;
  readonly balanceCents: number;
  readonly bank?: BankFigure;
}

const KINDS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
  { id: "clearing", label: "Clearing" },
];
const kindLabel = (id: string): string => KINDS.find((kind) => kind.id === id)?.label ?? id;

const ACCOUNTS: readonly Account[] = [
  { id: "1", name: "Harbor Checking", kind: "cash", origin: "QuickBooks", balanceCents: 4_821_950, bank: { cents: 4_796_210, asOf: "Dec 18, 2026" } },
  { id: "2", name: "Company card", kind: "card", origin: "Added by hand", balanceCents: -318_475 },
  { id: "3", name: "Northern Counties Commercial Reserve and Payroll Holding Account", kind: "clearing", origin: "Imported from ledger-2026-12.csv", balanceCents: 128_450_000_00, bank: { cents: 128_449_999_12, asOf: "Dec 1, 2026" } },
];
const MERGING: readonly Account[] = [
  { id: "a", name: "Harbor Checking", kind: "cash", origin: "QuickBooks", balanceCents: 4_821_950 },
  { id: "b", name: "Harbor Savings", kind: "cash", origin: "QuickBooks", balanceCents: 1_200_000 },
  { id: "c", name: "Petty cash", kind: "cash", origin: "Added by hand", balanceCents: -2_500 },
];

const DONE: SubmitOutcome = { kind: "done" };
const after = <T,>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

/** The list beside its form. */
const Accounts: Component<{ start: readonly Account[] }> = (props) => {
  const [accounts, setAccounts] = createSignal(props.start);
  // null: no form. "": a new account.
  const [open, setOpen] = createSignal<string | null>(null);
  const opened = () => accounts().find((account) => account.id === open()) ?? null;

  const nameProblem = (name: string): string | undefined => {
    const other = accounts().find(
      (account) => account.id !== open() && account.name.toLowerCase() === name.toLowerCase(),
    );
    return other === undefined
      ? undefined
      : `A ${kindLabel(other.kind).toLowerCase()} account is already called ${other.name}. Two accounts with the same name confuse the forecast: one balance gets dropped and the other counted twice. Pick a different name.`;
  };
  const save = async (draft: AccountDraft): Promise<SubmitOutcome> => {
    if (draft.name.toLowerCase() === "refuse")
      return after(1200, { kind: "refused", reason: "The server did not save this account: a company has one account for now." });
    await after(2000, undefined);
    const editing = opened();
    setAccounts(
      editing === null
        ? [...accounts(), { id: `n${accounts().length}`, origin: "Added by hand", balanceCents: 0, ...draft }]
        : accounts().map((account) => (account.id === editing.id ? { ...account, ...draft } : account)),
    );
    setOpen(null);
    return DONE;
  };
  const remove = async (account: Account): Promise<SubmitOutcome> => {
    if (account.id === "1")
      return after(1200, { kind: "refused", reason: "Scenario 14 still pays from this account. Move its lines to another account, then delete this one." });
    await after(1500, undefined);
    if (open() === account.id) setOpen(null);
    setAccounts(accounts().filter((other) => other.id !== account.id));
    return DONE;
  };

  return (
    <SettingsPairGrid>
      <SettingsSection title="Accounts">
        <NarrowStack>
          <For
            each={accounts()}
            fallback={<TextSublabel>No account yet.</TextSublabel>}
          >
            {(account) => (
              <AccountRow
                name={account.name}
                kind={kindLabel(account.kind)}
                origin={account.origin}
                balanceCents={account.balanceCents}
                bank={account.bank}
                selected={open() === account.id}
                onEdit={() => setOpen(account.id)}
                onDelete={() => remove(account)}
              />
            )}
          </For>
        </NarrowStack>
        <Show when={accounts().length === 0}>
          <div>
            <SmallOutlinedButton onClick={() => setOpen("")}>Add account</SmallOutlinedButton>
          </div>
        </Show>
      </SettingsSection>
      <Show
        when={open() !== null}
        fallback={
          <EmptyState
            message={accounts().length === 0 ? "The account you add opens here." : "Select an account to edit."}
          />
        }
      >
        <AccountForm
          account={opened()}
          kinds={KINDS}
          nameProblem={nameProblem}
          onCancel={() => setOpen(null)}
          onSave={save}
        />
      </Show>
    </SettingsPairGrid>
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

/** Every state of the three parts. The review page draws this too. */
export const AccountPartsDemo: Component = () => (
  <SettingsPageStack>
    <TextBody>
      Press an account to edit it. Saving takes two seconds. The name "refuse" is refused, and so is
      deleting Harbor Checking. Another account's name gives the collision warning.
    </TextBody>
    <Accounts start={ACCOUNTS} />
    <TextBody>A company with no account yet.</TextBody>
    <Accounts start={[]} />
    <SettingsSection
      title="Several cash accounts, waiting to merge"
      note="This company's cash total already counts all of them. The next import merges them."
    >
      <NarrowStack>
        <For each={MERGING}>
          {(account) => (
            <AccountRow
              name={account.name}
              kind="Cash account"
              origin={account.origin}
              balanceCents={account.balanceCents}
            />
          )}
        </For>
      </NarrowStack>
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
