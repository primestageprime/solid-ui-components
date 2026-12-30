// ============================================
// TypeToConfirm — Composite (Depth 2)
// Tags: shows:panel, shows:field, does:type, does:submit, data:text, role:control
//
// A card for one action that nobody can undo. The person types a phrase, such
// as the company's name, before the button works.
//
// `onConfirm` ANSWERS: done, or refused with a reason. The card draws the
// reason, so a caller cannot drop it. When the promise rejects, the card says
// that the action failed, and it can be tried again.
//
// The button changes its word while the action runs, in a width that is held
// for both (`BusyWord`).
// ============================================
import { effectOn, attrValue } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { SmallDangerButton } from "../Button";
import { LineInput } from "../Inputs/lineInputs";
import { SettingControlRow, SettingWrapRow, SpacedStack, TightStack } from "../Layout";
import { DangerSurface } from "../Surface";
import {
  PrimaryEmphasisBody,
  DangerSublabel,
  SettingLabelText,
  SubsectionTitle,
  TextBody,
} from "../Text";
import { BusyWord } from "../../internal/BusyWord";
import "../../internal/style/settingTouch.css";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";

const FAILED =
  "Something went wrong, and the action may not have finished. Check before you try again.";

export interface TypeToConfirmProps {
  /** What the action does, e.g. "Delete company". */
  title: string;
  /** What is lost. */
  children: JSX.Element;
  /** The exact text to type. A blank phrase never arms the button. */
  phrase: string;
  /** What the phrase is, e.g. "company name". */
  phraseKind: string;
  /** The button's words, e.g. "Delete company". */
  action: string;
  /** Run the action, and answer with what happened. */
  onConfirm: () => Promise<SubmitOutcome>;
}

/**
 * Type a phrase to run an action that nobody can undo.
 *
 * @example
 *   <TypeToConfirm
 *     title="Delete company"
 *     phrase={company().name}
 *     phraseKind="company name"
 *     action="Delete company"
 *     onConfirm={() => removeCompany(company().id)}
 *   >
 *     Every member loses the company. This cannot be undone.
 *   </TypeToConfirm>
 */
export const TypeToConfirm: Component<TypeToConfirmProps> = (props) => {
  const id = `confirm-${createUniqueId()}`;
  const [typed, setTyped] = createSignal("");
  const submission = createSubmission("TypeToConfirm", FAILED);

  const running = submission.running;
  const armed = () =>
    !running() && props.phrase.trim() !== "" && typed() === props.phrase;

  // Another phrase is another thing to delete: what was typed does not count.
  effectOn(() => props.phrase, () => setTyped(""), { defer: true });

  const run = async (): Promise<void> => {
    if (!armed()) return;
    await submission.send(props.onConfirm);
    if (!submission.done()) return;
    setTyped("");
    submission.rearm();
  };

  return (
    <DangerSurface role="group" aria-labelledby={`${id}-title`} data-type-to-confirm="">
      <SpacedStack>
        <TightStack>
          <SubsectionTitle id={`${id}-title`}>{props.title}</SubsectionTitle>
          <TextBody id={`${id}-warning`}>{props.children}</TextBody>
        </TightStack>
        <TightStack>
          <SettingLabelText for={`${id}-field`}>
            Type the {props.phraseKind}{" "}
            <PrimaryEmphasisBody>{props.phrase}</PrimaryEmphasisBody> to confirm
          </SettingLabelText>
          <SettingWrapRow data-touch-room="">
            <SettingControlRow>
              <LineInput
                id={`${id}-field`}
                aria-describedby={`${id}-warning`}
                autocapitalize="off"
                spellcheck={attrValue(false)}
                readonly={running()}
                value={typed()}
                onInput={(e) => setTyped(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.isComposing) return;
                  e.preventDefault();
                  void run();
                }}
              />
            </SettingControlRow>
            <SmallDangerButton
              disabled={!armed()}
              aria-busy={attrValue(running() || undefined)}
              onClick={() => void run()}
            >
              <BusyWord word={props.action} busy={running()} />
            </SmallDangerButton>
          </SettingWrapRow>
          <Show when={submission.reason()}>
            {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
          </Show>
        </TightStack>
      </SpacedStack>
    </DangerSurface>
  );
};
