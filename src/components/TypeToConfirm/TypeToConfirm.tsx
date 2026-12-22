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
// for both. `Button`'s own spinner would make it wider.
// ============================================
import {
  type Component,
  type JSX,
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  on,
} from "solid-js";
import { SmallDangerButton } from "../Button";
import { LineInput } from "../Inputs/lineInputs";
import { SettingControlRow, SettingWrapRow, SpacedStack, TightStack } from "../Layout";
import { ReservedWidth } from "../ReservedWidth";
import { DangerSurface } from "../Surface";
import {
  ConfirmPhraseText,
  DangerSublabel,
  SettingLabelText,
  SubsectionTitle,
  TextBody,
} from "../Text";
import "../../internal/style/settingTouch.css";

/** What became of the action. */
export type ConfirmOutcome =
  | { readonly kind: "done" }
  | { readonly kind: "refused"; readonly reason: string };

type ConfirmState =
  | { readonly kind: "idle" }
  | { readonly kind: "running" }
  | { readonly kind: "refused"; readonly reason: string };

const WORKING = "Working…";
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
  onConfirm: () => Promise<ConfirmOutcome>;
}

/** Run the action. A rejection becomes a refusal, so the card stays usable. */
const outcomeOf = async (
  act: () => Promise<ConfirmOutcome>,
): Promise<ConfirmOutcome> => {
  try {
    const outcome = await act();
    return outcome.kind === "refused" && outcome.reason.trim() === ""
      ? { kind: "refused", reason: FAILED }
      : outcome;
  } catch (error) {
    console.error("TypeToConfirm: the action rejected", error);
    return { kind: "refused", reason: FAILED };
  }
};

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
  const [state, setState] = createSignal<ConfirmState>({ kind: "idle" });
  let button: HTMLButtonElement | undefined;

  const running = () => state().kind === "running";
  const armed = () =>
    !running() && props.phrase.trim() !== "" && typed() === props.phrase;
  const reason = () => {
    const now = state();
    return now.kind === "refused" ? now.reason : undefined;
  };

  // Another phrase is another thing to delete: what was typed does not count.
  createEffect(on(() => props.phrase, () => setTyped(""), { defer: true }));

  const run = async (): Promise<void> => {
    if (!armed()) return;
    // A disabled button loses the keyboard focus, so it gets it back after.
    const fromButton = document.activeElement === button;
    setState({ kind: "running" });
    const outcome = await outcomeOf(props.onConfirm);
    if (outcome.kind === "done") {
      setTyped("");
      setState({ kind: "idle" });
      return;
    }
    setState(outcome);
    if (fromButton) button?.focus();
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
            <ConfirmPhraseText>{props.phrase}</ConfirmPhraseText> to confirm
          </SettingLabelText>
          <SettingWrapRow data-touch-room="">
            <SettingControlRow>
              <LineInput
                id={`${id}-field`}
                aria-describedby={`${id}-warning`}
                autocapitalize="off"
                spellcheck={false}
                readOnly={running()}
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
              ref={(el: HTMLButtonElement) => {
                button = el;
              }}
              disabled={!armed()}
              aria-busy={running() || undefined}
              onClick={() => void run()}
            >
              <ReservedWidth
                widest={
                  <ReservedWidth widest={WORKING}>{props.action}</ReservedWidth>
                }
              >
                {running() ? WORKING : props.action}
              </ReservedWidth>
            </SmallDangerButton>
          </SettingWrapRow>
          <Show when={reason()}>
            {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
          </Show>
        </TightStack>
      </SpacedStack>
    </DangerSurface>
  );
};
