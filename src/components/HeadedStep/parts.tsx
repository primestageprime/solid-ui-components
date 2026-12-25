// ============================================
// HeadedStep parts — Composites (Depth 2)
// Tags: shows:text, shows:field, shows:button, does:select, does:click, data:list, role:section
// Zero CSS. The parts of a HeadedStep that ask the person something.
// ============================================
import { type Component, For, Index, Show } from "solid-js";
import { SmallPrimaryButton } from "../Button";
import { CheckboxField } from "../Checkbox";
import { SpacedStack, TightClusterRow, TightStack } from "../Layout";
import { SectionTitle, TextBody, TextLabel, TextSublabel } from "../Text";

export interface CheckQuestionOption {
  readonly label: string;
  readonly hint?: string;
  readonly checked: boolean;
  /** A press on the checked option takes the answer back, if the caller does so. */
  readonly onPress: () => void;
}

export interface CheckQuestion {
  /** Names the question for a screen reader. */
  readonly label: string;
  /** What is known, a line for each fact. */
  readonly facts: readonly string[];
  readonly note?: string;
  readonly options: readonly CheckQuestionOption[];
}

export interface CheckQuestionsProps {
  title: string;
  /** With none, nothing is drawn. */
  questions: readonly CheckQuestion[];
}

/** Questions that a person may leave open. The options are checkboxes, so an
 *  answer can be taken back. */
export const CheckQuestions: Component<CheckQuestionsProps> = (props) => (
  <Show when={props.questions.length > 0}>
    <SpacedStack>
      <SectionTitle>{props.title}</SectionTitle>
      <Index each={props.questions}>
        {(q) => (
          <TightStack role="group" aria-label={q().label}>
            <Index each={q().facts}>
              {(fact) => <TextBody>{fact()}</TextBody>}
            </Index>
            <Show when={q().note}>
              <TextSublabel>{q().note}</TextSublabel>
            </Show>
            <Index each={q().options}>
              {(o) => (
                <CheckboxField
                  label={o().label}
                  hint={o().hint}
                  checked={o().checked}
                  onCheckedChange={() => o().onPress()}
                />
              )}
            </Index>
          </TightStack>
        )}
      </Index>
    </SpacedStack>
  </Show>
);

export interface ApproveRowProps {
  /** What the person approves, in short pieces. */
  facts: readonly string[];
  action: string;
  onApprove: () => void;
}

/** What stands and one button to approve it, on one line. */
export const ApproveRow: Component<ApproveRowProps> = (props) => (
  <TightClusterRow>
    <For each={props.facts}>{(fact) => <TextLabel>{fact}</TextLabel>}</For>
    <SmallPrimaryButton onClick={() => props.onApprove()}>
      {props.action}
    </SmallPrimaryButton>
  </TightClusterRow>
);
