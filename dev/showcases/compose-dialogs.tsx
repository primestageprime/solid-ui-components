// The questions that Thorcasting's Compose page asks, as SUI dialogs. The
// scenarios, people and options are made up.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SmallOutlinedButton } from "../../src/components/Button";
import { ConfirmListDialog } from "../../src/components/ConfirmListDialog";
import { type ChoiceFormField, FormDialog } from "../../src/components/FormDialog";
import { SettingsPageStack } from "../../src/components/Layout";
import { named, phrase } from "../../src/components/PhraseText";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/components/TypeToConfirm";
import { map } from "../../src/fn";

const DONE: SubmitOutcome = { kind: "done" };
const after = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Clash {
  readonly id: string;
  readonly about: string;
  readonly options: readonly { readonly id: string; readonly label: string }[];
}
const RAISE: Clash = {
  id: "raise",
  about: "Crew raise",
  options: [
    { id: "raise-3", label: "Crew raise 3% from Mar 1, 2027" },
    { id: "raise-5", label: "Crew raise 5% from Jun 1, 2027, for the crew leads and the two apprentices" },
  ],
};
const VAN: Clash = {
  id: "van",
  about: "Second van",
  options: [
    { id: "lease", label: "Lease" },
    { id: "buy", label: "Buy" },
  ],
};
/** A form made from data: one question for each clash. */
const asFields = (clashes: readonly Clash[]): Readonly<Record<string, ChoiceFormField>> =>
  Object.fromEntries(
    map(
      ({ id, about, options }: Clash) => [id, { kind: "choice" as const, label: about, options }],
      [...clashes],
    ),
  );

const SCENARIOS = [
  { id: "growth", label: "Growth", hint: "Starts Bob on Feb 1, 2027 now." },
  { id: "hiring", label: "Hiring", hint: "Starts Bob on Mar 1, 2027 now." },
  { id: "slow", label: "Slow winter with the second crew on half days until April" },
] as const;
const NAMES: Readonly<Record<string, string>> = { growth: "Growth", hiring: "Hiring", slow: "Slow winter" };
const longDay = (iso: string): string =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const listed = (names: readonly string[]): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const MORE = [
  { title: "Growth", lines: ["Second crew from May 2027", "Crew lead for the second crew, $38.00 an hour"] },
  { title: "Slow winter with the second crew on half days until April", lines: ["Half days for the second crew"] },
];
const LONG = map(
  (scenario: string) => ({
    title: scenario,
    lines: ["Second crew from May 2027", "Second van, leased", "Crew lead, $38.00 an hour", "Tools for the second crew"],
  }),
  ["Growth", "Hiring", "Slow winter", "New shop in Dayton", "Baseline copy"],
);

type Dialog = "keep" | "clashes" | "add" | "others" | "more" | "long" | "start-day";

/** Every question, each behind its button. The page and a review page draw it. */
export const ComposeDialogsDemo: Component = () => {
  const [open, setOpen] = createSignal<Dialog>();
  const [last, setLast] = createSignal("Nothing answered yet.");
  const close = () => setOpen(undefined);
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
    <SettingsPageStack class="compose-dialogs-demo">
      <TextBody role="status">{last()}</TextBody>
      <SettingsSection title="Compose dialogs">
        <Opener dialog="keep" label="One clash" words="Pick one to keep" hint="Two long answers. Nothing is picked at the start." />
        <Opener dialog="clashes" label="Two clashes" words="Pick what to keep" hint="Long answers stack. Short ones stay in a row." />
        <Opener dialog="add" label="A needed option" words="Pick what goes in with it" hint="The answer Lease is refused after a second." />
        <Opener dialog="others" label="Other scenarios" words="Change it there too" hint="Tick which ones. The note follows the ticks." />
        <Opener dialog="more" label="More goes with it" words="Remove an option" hint="What else goes, by scenario. It opens on Cancel." />
        <Opener dialog="long" label="Much more goes" words="Remove a big option" hint="A long list scrolls, and the buttons stay in view." />
        <Opener dialog="start-day" label="A value" words="Change Bob's start day" hint="A day, a note, and a button that leads to Payroll." />
      </SettingsSection>

      <FormDialog
        open={open() === "keep"}
        title="Pick one to keep"
        subtitle="Growth and Hiring change the same thing."
        fields={asFields([RAISE])}
        action="Keep it"
        onClose={close}
        onSubmit={async (kept) => land(`Kept ${kept.raise}.`)}
      />
      <FormDialog
        open={open() === "clashes"}
        title="Pick one to keep"
        subtitle="Two things clash."
        fields={asFields([RAISE, VAN])}
        action="Keep these"
        onClose={close}
        onSubmit={async (kept) => land(`Kept ${kept.raise} and ${kept.van}.`)}
      />
      <FormDialog
        open={open() === "add"}
        title="What should go in with it?"
        subtitle={phrase`${named("Second crew from May 2027")} needs a van.`}
        fields={{
          van: {
            kind: "choice",
            label: "Van",
            options: [
              { id: "lease", label: "Lease a second van from May 1, 2027" },
              { id: "buy", label: "Buy a used van in April 2027" },
              { id: "share", label: "Share the first van, with two shifts a day" },
            ],
          },
        }}
        action="Add both"
        onClose={close}
        onSubmit={async ({ van }) => {
          await after(1000);
          return van === "lease"
            ? { kind: "refused", reason: "The lease was removed from this company a moment ago. Pick another." }
            : land(`Added the second crew with: ${van}.`);
        }}
      />
      <FormDialog
        open={open() === "others"}
        title="Change it in the other scenarios too?"
        subtitle={phrase`${named("Bob")} now starts on Jan 15, 2027 in ${named("Baseline")}.`}
        fields={{ others: { kind: "several", label: "Scenarios", options: SCENARIOS, start: ["growth", "hiring"] } }}
        note={({ others }) =>
          others === undefined
            ? "Bob's start day stays as it is in all of them."
            : `Bob starts on Jan 15, 2027 in ${listed(map((id: string) => NAMES[id], [...others]))} too.`
        }
        action="Change these too"
        cancel="Change no others"
        onClose={close}
        onSubmit={async ({ others }) => land(`Changed ${listed(map((id: string) => NAMES[id], [...others]))} too.`)}
      />
      <ConfirmListDialog
        open={open() === "more"}
        title="3 more options go with it"
        note={phrase`These need ${named("Second shop in Dayton")}, so they go too.`}
        groups={MORE}
        action="Remove all 4"
        onClose={close}
        onConfirm={async () => land("Removed 4 options.")}
      />
      <ConfirmListDialog
        open={open() === "long"}
        title="20 more options go with it"
        groups={LONG}
        action="Remove all 21"
        onClose={close}
        onConfirm={async () => {
          await after(1000);
          return { kind: "refused", reason: "Growth changed while this was open. Look at it again first." };
        }}
      />
      <FormDialog
        open={open() === "start-day"}
        title="Change Bob's start day"
        fields={{ day: { kind: "date", label: "Start day", start: "2027-02-01" } }}
        note={({ day }) => (day === undefined ? "Payroll says Feb 1, 2027." : `Payroll says Feb 1, 2027. This scenario says ${longDay(day)}.`)}
        elsewhere={{ label: "Change the value in Payroll", onPress: () => land("Went to Payroll.") }}
        action="Change"
        onClose={close}
        onSubmit={async ({ day }) => land(`Bob starts on ${longDay(day)}.`)}
      />
    </SettingsPageStack>
  );
};

export const ComposeDialogsShowcase: Component = () => (
  <SettingsPageStack>
    <SectionTitle>Compose dialogs</SectionTitle>
    <CardSurface>
      <ComposeDialogsDemo />
    </CardSurface>
  </SettingsPageStack>
);
