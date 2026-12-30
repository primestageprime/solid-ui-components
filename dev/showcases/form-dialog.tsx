// FormDialog in the words of the app that uses it (Thorcasting): the dialogs
// that its builders open. The clients, contract types and figures are made up.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SmallOutlinedButton } from "../../src/components/Button";
import { FormDialog, type FormFields } from "../../src/components/FormDialog";
import { SettingsPageStack } from "../../src/components/Layout";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody, TextSublabel } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/components/TypeToConfirm";
import { formatCents } from "../../src/internal/format/cents";

const DONE: SubmitOutcome = { kind: "done" };
const refused = (reason: string): SubmitOutcome => ({ kind: "refused", reason });
const after = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PRODUCT = {
  name: { kind: "text", label: "Name", placeholder: "The product's name" },
  monthlyCount: { kind: "whole", label: "Monthly licences", start: 1, min: 0 },
  monthlyDelta: { kind: "whole", label: "Net change a month", hint: "Below zero is a loss.", start: 0 },
  fee: { kind: "money", label: "Price a month, per licence", start: 50_000, min: 1 },
  annualCount: { kind: "whole", label: "Annual licences", start: 0, min: 0 },
  annualDelta: { kind: "whole", label: "Annual seats added a month", hint: "A loss counts a year.", start: 0 },
  annualPct: { kind: "percent", label: "Annual price, as a share of twelve months", start: 20, min: 0, max: 100 },
} as const satisfies FormFields;

const CONTRACT = {
  name: { kind: "text", label: "Name", placeholder: "The contract's name" },
  client: { kind: "text", label: "Client", placeholder: "Who pays it" },
  amount: { kind: "money", label: "Amount", min: 1 },
  date: {
    kind: "date",
    label: "Invoice date",
    hint: "The cash lands on this date, plus any net terms.",
    start: "2026-12-22",
  },
  status: {
    kind: "choice",
    label: "Status",
    options: [
      { id: "confirmed", label: "Confirmed" },
      { id: "planned", label: "Planned" },
    ],
    start: "confirmed",
  },
  type: {
    kind: "pick",
    label: "Type",
    options: [
      { id: "none", label: "No type" },
      { id: "install", label: "Installation" },
      { id: "care", label: "Yearly care plan" },
      { id: "retrofit", label: "Retrofit of a site with more than one building" },
    ],
    start: "none",
  },
} as const satisfies FormFields;

/** A range that follows the rate, and fields asked only for a new rate. */
const RATE = {
  target: {
    kind: "pick",
    label: "Rate",
    options: [
      { id: "new", label: "New rate" },
      { id: "same", label: "Same rate" },
    ],
    start: "new",
  },
  lag: { kind: "whole", label: "Days until payday", min: 0, max: 60, optional: true },
  rate: {
    kind: "money",
    label: "Pay a year",
    start: 6_000_000,
    blank: "Enter a pay",
    when: ({ target }) => target === "new",
  },
  range: {
    kind: "moneyRange",
    label: "Range",
    start: [5_500_000, 7_800_000],
    blank: "Enter a number",
    when: ({ target }) => target === "new",
    follows: ({ rate }) => (typeof rate === "number" ? [rate * 0.9, rate * 1.3] : undefined),
  },
} as const satisfies FormFields;

type Dialog = "rate" | "service" | "product" | "contract" | "blocked" | "count";

/** Every dialog, each behind its button. The page and a review page draw it. */
export const FormDialogDemo: Component = () => {
  const [open, setOpen] = createSignal<Dialog>();
  const [last, setLast] = createSignal("Nothing sent yet.");
  const close = () => setOpen(undefined);
  /** The answer landed: close, and say what came. */
  const land = (words: string): SubmitOutcome => {
    setLast(words);
    close();
    return DONE;
  };
  const Opener: Component<{ dialog: Dialog; label: string; hint: string; words: string }> = (p) => (
    <SettingRow label={p.label} hint={p.hint}>
      <SmallOutlinedButton onClick={() => setOpen(p.dialog)}>{p.words}</SmallOutlinedButton>
    </SettingRow>
  );
  return (
    <SettingsPageStack class="form-dialog-demo">
      <TextBody role="status">{last()}</TextBody>
      <SettingsSection title="Form dialogs">
        <Opener dialog="service" label="Hourly" words="Add a service" hint="Three questions and a note. It lands at once." />
        <Opener
          dialog="rate"
          label="Dependent fields"
          words="Change a rate"
          hint="The range follows the pay until you type one of its ends. The same rate asks nothing more."
        />
        <Opener
          dialog="product"
          label="Licenses"
          words="Launch a product"
          hint="Seven questions and a note that counts. Sending takes two seconds. With no licence at all the button is off."
        />
        <Opener
          dialog="contract"
          label="Contracts"
          words="Add contract"
          hint="Words, money, a day, a choice and a menu. The client Acme is refused after a second."
        />
        <Opener
          dialog="blocked"
          label="Contracts, no starting balance"
          words="Add contract, blocked"
          hint="Nothing can be sent yet, and two buttons end the wait."
        />
        <Opener dialog="count" label="Projections" words="Set a month" hint="One question. It opens on the count on file." />
      </SettingsSection>
      <TextSublabel>The line above the buttons says why the main button is off. An error at a field shows once you leave it.</TextSublabel>

      <FormDialog
        open={open() === "service"}
        title="Add a service"
        fields={{
          name: { kind: "text", label: "Name" },
          hours: { kind: "whole", label: "Hours a week", start: 20, min: 1, max: 80 },
          rate: { kind: "money", label: "Price an hour", start: 10_000, min: 1 },
        }}
        note="Starts billing the week of Dec 21 and runs until you change it."
        action="Add"
        onClose={close}
        onSubmit={async ({ name, hours, rate }) =>
          land(`Added ${name}: ${hours} hours a week at ${formatCents(rate)}.`)
        }
      />
      <FormDialog
        open={open() === "rate"}
        title="Change one person's rate"
        fields={RATE}
        note={({ target }) => (target === "new" ? "A new rate starts today." : "The rate stays.")}
        action="Change rate"
        onClose={close}
        onSubmit={async ({ rate, range }) =>
          land(
            rate === undefined || range === undefined
              ? "Kept the rate."
              : `Changed to ${formatCents(rate)}, between ${formatCents(range[0])} and ${formatCents(range[1])}.`,
          )
        }
      />
      <FormDialog
        open={open() === "product"}
        title="Launch a product"
        subtitle="Each product sells the same licence monthly and annually."
        fields={PRODUCT}
        note={({ fee, annualPct }) =>
          `One annual licence costs ${
            fee === undefined || annualPct === undefined
              ? "—"
              : formatCents(Math.round((fee * 12 * annualPct) / 100))
          } a year. Starts billing in December 2026 and runs until you change it.`
        }
        action="Launch"
        onClose={close}
        check={({ monthlyCount, annualCount }) =>
          monthlyCount + annualCount === 0 ? "Sell at least one licence, monthly or annual." : undefined
        }
        onSubmit={async (product) => {
          await after(2000);
          return land(`Launched ${product.name} at ${formatCents(product.fee)} a month.`);
        }}
      />
      <FormDialog
        open={open() === "contract"}
        title="Add contract"
        fields={CONTRACT}
        action="Add"
        onClose={close}
        onSubmit={async (contract) => {
          await after(1000);
          return contract.client === "Acme"
            ? refused("The server did not add this contract: Acme already has one with this name.")
            : land(`Added ${contract.name}, ${contract.status}, ${formatCents(contract.amount)} on ${contract.date}.`);
        }}
      />
      <FormDialog
        open={open() === "blocked"}
        title="Add contract"
        fields={CONTRACT}
        action="Add"
        waitingFor="This company has no starting balance yet."
        fixes={[
          { label: "Import your books", onPress: () => land("Went to the import.") },
          { label: "Set it by hand", onPress: () => land("Went to the starting balance.") },
        ]}
        onClose={close}
        onSubmit={async () => land("This is never sent.")}
      />
      <FormDialog
        open={open() === "count"}
        title="Installation · every March"
        subtitle="Projected contracts each year at $18,500 each"
        fields={{ jobs: { kind: "whole", label: "Contracts", start: 3, min: 0 } }}
        action="Save"
        onClose={close}
        onSubmit={async ({ jobs }) => land(`Every March: ${jobs} contracts.`)}
      />
    </SettingsPageStack>
  );
};

export const FormDialogShowcase: Component = () => (
  <SettingsPageStack>
    <SectionTitle>Form dialog</SectionTitle>
    <CardSurface>
      <FormDialogDemo />
    </CardSurface>
  </SettingsPageStack>
);
