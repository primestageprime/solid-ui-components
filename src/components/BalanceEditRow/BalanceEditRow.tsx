import { untrack } from "solid-js";
// ============================================
// BalanceEditRow — Composite (Depth 3)
// Tags: shows:field, shows:money, shows:date, does:type, does:pick, does:submit, data:scalar, role:row
//
// A balance AND the day it is true for. They are one fact, so one Save sends
// both, and `onSave` never gets one without the other.
//
// THE DRAFTS START ONCE. Data that arrives later never writes over what a person
// types; the sentence under the fields says what is on file.
//
// SAVE WORKS WHEN THE PAIR DIFFERS from what is on file. With nothing on file it
// works at once: a typed $0 is a real balance. A blank amount or a blank day is
// not. The number field reports its value when it mounts, and that changes no
// pair, so it arms nothing.
//
// AN OFFER is another balance the person can take with one press, such as the
// bank's. It goes through the same `onSave`. It shows only while it differs from
// what is on file. Once it is saved, the fields take it, so the next Save can't
// bring the old draft back.
//
// `onSave` ANSWERS: done, or refused with a reason that stands under the fields.
// A success shows nothing here: the caller says it in a notification.
// ============================================
import { effectOn, attrValue } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { BusyWord } from "../../internal/BusyWord";
import { restFocus } from "../../internal/dom/restFocus";
import { SubmitForm } from "../../internal/SubmitForm";
import { centsOf, formatCents } from "../../internal/format/cents";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallOutlinedButton, SmallPrimaryButton } from "../Button";
import { CurrencyInputByScale } from "../CurrencyInput";
import { DatePicker } from "../DatePicker";
import { FieldMessageBox, NoShrinkClusterRow, TightStack } from "../Layout";
import { SettingRow } from "../SettingsSection";
import { DangerSublabel, TextBody, TextSublabel } from "../Text";

const FAILED =
  "Something went wrong, and the balance may not be saved. Check before you try again.";

/** A balance and the day it is true for. */
export interface DatedBalance {
  /** Integer cents. It can be negative. */
  readonly cents: number;
  /** ISO, YYYY-MM-DD. */
  readonly day: string;
}

/** A balance from somewhere else, for the person to take or leave. */
export interface BalanceOffer extends DatedBalance {
  /** Whose figure it is, e.g. "QuickBooks". */
  readonly source: string;
  /** The day in the reader's date format ("Oct 20, 2026"). */
  readonly asOf: string;
  /** Why it can't be taken now. */
  readonly blocked?: string;
}

export interface BalanceEditRowProps {
  /** e.g. "Starting balance". */
  label: string;
  /** What is on file, or null. Its `day` is "" when none was saved. */
  onFile: DatedBalance | null;
  /** The day to start from when none is on file. ISO. */
  today: string;
  /** One or two sentences under the fields: what is on file. */
  statement: string;
  offer?: BalanceOffer;
  /** Save the pair, and answer. */
  onSave: (balance: DatedBalance) => Promise<SubmitOutcome>;
}

const same = (a: DatedBalance, b: DatedBalance | null | undefined): boolean =>
  b !== null && b !== undefined && a.cents === b.cents && a.day === b.day;

/**
 * A balance and its day, saved as one fact. It goes in a `SettingsSection`.
 *
 * @example
 *   <BalanceEditRow
 *     label="Starting balance"
 *     onFile={{ cents: 123_400, day: "2026-10-20" }}
 *     today={todayIso()}
 *     statement="The forecast opens on Oct 20, 2026 with $1,234.00."
 *     onSave={saveStartingBalance}
 *   />
 */
export const BalanceEditRow: Component<BalanceEditRowProps> = (props) => {
  const [cents, setCents] = createSignal<number | undefined>(untrack(() => props.onFile?.cents ?? 0));
  const [day, setDay] = createSignal(untrack(() => props.onFile?.day || props.today));
  /** What the last save sent, until the data on file moves. */
  const [sent, setSent] = createSignal<DatedBalance>();
  const [from, setFrom] = createSignal<"fields" | "offer">("fields");
  const submission = createSubmission("BalanceEditRow", FAILED);
  let row: HTMLElement | undefined;

  effectOn(() => `${props.onFile?.cents} ${props.onFile?.day}`,
      () => setSent(undefined),
      { defer: true },
    );

  const busy = submission.running;
  const onFile = () => sent() ?? props.onFile;
  const draft = (): DatedBalance | undefined => {
    const amount = cents();
    return amount === undefined || day() === "" ? undefined : { cents: amount, day: day() };
  };
  const ready = () => {
    const pair = draft();
    return !busy() && pair !== undefined && !same(pair, onFile());
  };
  const offered = () => {
    const offer = props.offer;
    return offer !== undefined && !same(offer, onFile()) ? offer : undefined;
  };

  /** A person changed a field: the last answer is about another draft. */
  const edit = (change: () => void): void => {
    const before = draft();
    change();
    const now = draft();
    if (busy() || (before && now && same(before, now))) return;
    submission.rearm();
  };

  const send = async (source: "fields" | "offer", pair: DatedBalance): Promise<void> => {
    if (busy()) return;
    submission.rearm();
    setFrom(source);
    await submission.send(() => props.onSave(pair));
    if (!submission.done()) return;
    setSent(pair);
    setCents(pair.cents);
    setDay(pair.day);
    // The button that sent it is off or gone now, so the focus had no place.
    restFocus(row, props.label);
  };
  const save = (): void => {
    const pair = draft();
    if (ready() && pair) void send("fields", pair);
  };

  return (
    <SubmitForm onSubmit={save}>
      <TightStack
        ref={ownedRef((el: HTMLElement) => {
          row = el;
        })}
      >
        <SettingRow label={props.label} hint={props.statement}>
          <CurrencyInputByScale
            name="balance"
            readOnly={busy()}
            value={() => {
              const amount = cents();
              return amount === undefined ? undefined : amount / 100;
            }}
            onChange={(dollars) =>
              edit(() => setCents(dollars === undefined ? undefined : centsOf(dollars)))
            }
          />
          <NoShrinkClusterRow>
            <TextSublabel>as of</TextSublabel>
            <DatePicker
              aria-label={`${props.label}, the day it is true for`}
              readonly={busy()}
              value={day()}
              onChange={(iso) => edit(() => setDay(iso))}
            />
          </NoShrinkClusterRow>
          <SmallPrimaryButton
            type="submit"
            disabled={!ready()}
            aria-busy={attrValue((busy() && from() === "fields") || undefined)}
          >
            <BusyWord word="Save" busy={busy() && from() === "fields"} />
          </SmallPrimaryButton>
        </SettingRow>
        <FieldMessageBox>
          <Show when={submission.reason()}>
            {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
          </Show>
        </FieldMessageBox>
        <Show when={offered()}>
          {(offer) => (
            <SettingRow label={`${offer().source} balance`} hint={offer().blocked}>
              <TextBody>{`${formatCents(offer().cents)} as of ${offer().asOf}`}</TextBody>
              <SmallOutlinedButton
                disabled={busy() || offer().blocked !== undefined}
                aria-busy={attrValue((busy() && from() === "offer") || undefined)}
                onClick={() => void send("offer", { cents: offer().cents, day: offer().day })}
              >
                <BusyWord word={`Use as ${props.label.toLowerCase()}`} busy={busy() && from() === "offer"} />
              </SmallOutlinedButton>
            </SettingRow>
          )}
        </Show>
      </TightStack>
    </SubmitForm>
  );
};
