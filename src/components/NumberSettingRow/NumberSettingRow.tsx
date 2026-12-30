// ============================================
// NumberSettingRow — Composite (Depth 3)
// Tags: shows:field, shows:number, does:type, does:edit, does:submit, data:scalar, role:row
//
// One setting that is a whole number. There is no Save button: it saves on Enter, or
// when the person leaves the field, and only when the number changed.
//
// THE FIELD IS AS WIDE AS THE LARGEST NUMBER IT EXPECTS, and keeps that width
// while a person types.
//
// A NUMBER THAT CAN'T BE SAVED IS NEVER SENT. The hint's line says why, and what
// was typed stays. Nothing moves the number to the nearest allowed one.
//
// ESCAPE PUTS THE SAVED NUMBER BACK. In a dialog, that Escape does not close it.
//
// `onSave` ANSWERS: done, or refused with a reason. The reason stands on the
// same line until the next edit, and Enter tries again. A success shows nothing
// here: the caller says it in a notification.
// ============================================
import { effectOn, batch } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { AnsweredRow } from "../../internal/AnsweredRow";
import { claimEscape } from "../../internal/claimEscape";
import { fieldsIn } from "../../internal/dom/nameField";
import { SubmitForm } from "../../internal/SubmitForm";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { moneyStepFor } from "../CurrencyInput/moneyStep";
import { type FigureFormField, problemOf } from "../FormDialog/fields";
import { ReservedWidth } from "../ReservedWidth";
import { TextBody, TextSublabel } from "../Text";
import { ThemedNumberInput } from "../ThemedNumberInput";

const FAILED =
  "Something went wrong, and the number may not be saved. Check before you try again.";

const SAVING = "Saving…";

/** The field is sized for this when nothing states a larger number. */
const EXPECTED_MAX = 9_999_999;

export interface NumberSettingRowProps {
  /** What the setting is. It names the field. */
  label: string;
  /** One line that explains the setting. An error takes its place. */
  hint?: string;
  /** The number on file. */
  value: number;
  /** The word after the field, e.g. "days" or "%". */
  unit?: string;
  /** The least and the most that can be saved. */
  min?: number;
  max?: number;
  /** The number that a blank field saves, e.g. 0 where blank means none.
   *  Absent, a blank field is an error. */
  blank?: number;
  /** Save the number, and answer. */
  onSave: (value: number) => Promise<SubmitOutcome>;
}

/**
 * A number in a `SettingsSection`.
 *
 * @example
 *   <NumberSettingRow
 *     label="Runway floor"
 *     hint="Purchases wait for it."
 *     value={months()}
 *     unit="months"
 *     min={1}
 *     max={60}
 *     onSave={saveMonths}
 *   />
 */
export const NumberSettingRow: Component<NumberSettingRowProps> = (props) => {
  /** What a person typed. Undefined: the field follows the number on file. */
  const [typed, setTyped] = createSignal<{ readonly figure: number | undefined }>();
  /** What the last save sent, until the number on file moves. */
  const [sent, setSent] = createSignal<number>();
  /** An error may show: the person pressed Enter or left the field. */
  const [tried, setTried] = createSignal(false);
  const [inside, setInside] = createSignal(false);
  const submission = createSubmission("NumberSettingRow", FAILED);
  let row: HTMLElement | undefined;

  effectOn(() => props.value, () => setSent(undefined), { defer: true });

  const onFile = () => sent() ?? props.value;
  const shown = () => {
    const draft = typed();
    return draft === undefined ? onFile() : draft.figure;
  };
  /** The number that a save would send. */
  const figure = () => shown() ?? props.blank;
  const field = (): FigureFormField => ({
    kind: "whole",
    label: props.label,
    min: props.min,
    max: props.max,
  });
  const problem = () => (typed() === undefined ? undefined : problemOf(field(), figure()));
  /** The numbers the field has room for. A draft has no part in it. */
  const fit = () => {
    const most = Math.max(Math.abs(props.value), Math.abs(props.min ?? 0), props.max ?? EXPECTED_MAX);
    return { min: (props.min ?? -1) < 0 ? -most : 0, max: most };
  };

  const follow = (): void => {
    batch(() => {
      setTyped(undefined);
      setTried(false);
    });
  };

  const edit = (next: number | undefined): void => {
    if (submission.running() || next === shown()) return;
    setTyped({ figure: next });
    submission.rearm();
  };

  const save = async (): Promise<void> => {
    if (typed() === undefined || submission.running()) return;
    setTried(true);
    const value = figure();
    if (value === undefined || problem() !== undefined) return;
    submission.rearm();
    if (value === onFile()) return follow();
    await submission.send(() => props.onSave(value));
    if (!submission.done()) return;
    batch(() => {
      if (value !== props.value) setSent(value);
      follow();
    });
  };

  claimEscape(
    () => inside() && typed() !== undefined && !submission.running(),
    () => {
      follow();
      submission.rearm();
      // A number field keeps its text while it has the focus.
      const input = row === undefined ? undefined : fieldsIn(row)[0];
      input?.blur();
      input?.focus();
    },
  );

  return (
    <SubmitForm onSubmit={() => void save()}>
      <AnsweredRow
        label={props.label}
        hint={props.hint}
        problem={submission.reason() ?? (tried() ? problem() : undefined)}
        ref={ownedRef((el) => {
          row = el;
        })}
        onEnter={() => setInside(true)}
        onLeave={() => {
          setInside(false);
          // What was refused goes again on Enter, not each time the focus moves.
          if (submission.reason() === undefined) void save();
        }}
      >
        <ThemedNumberInput
          name="setting"
          fit={fit()}
          min={(props.min ?? -1) >= 0 ? 0 : undefined}
          stepFor={moneyStepFor}
          readOnly={submission.running()}
          value={shown}
          onChange={edit}
        />
        <Show when={props.unit}>{(unit) => <TextBody>{unit()}</TextBody>}</Show>
        <ReservedWidth widest={<TextSublabel>{SAVING}</TextSublabel>}>
          <TextSublabel role="status">{submission.running() ? SAVING : ""}</TextSublabel>
        </ReservedWidth>
      </AnsweredRow>
    </SubmitForm>
  );
};
