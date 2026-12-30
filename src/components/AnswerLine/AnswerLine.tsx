// ============================================
// AnswerLine — Composite (Depth 2)
// Tags: shows:text, shows:icon, does:view, data:enum, role:section
// Composes Icon + ClusterRow + Text variants. Zero CSS.
//
// What came of the one thing a page does: it is busy, it is done, or it failed,
// in words. For a page with no notification bell, where the answer must stay on
// the page (a sign-in return, a pasted token, an invite).
//
// `answer` is ONE value, so a page can't say "busy" and "failed" at once. The
// region stays while its words change, also when it is empty, so a screen reader
// says each answer.
//
// Not `PageStatus`: that stands in for a page that is not there.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Match, Switch } from "solid-js";
import { Icon } from "../Icon";
import { ClusterRow, createBox } from "../Layout";
import { DangerBody, TextBody } from "../Text";

export interface AnswerLineValue {
  readonly kind: "busy" | "done" | "failed";
  /** The whole sentence. */
  readonly words: string;
}

export interface AnswerLineProps {
  /** `null` while there is nothing to say. */
  answer: AnswerLineValue | null;
}

const Region = createBox({ style: { "overflow-wrap": "anywhere" } });

/**
 * @example
 *   <AnswerLine answer={{ kind: "busy", words: "Finishing the connection…" }} />
 *   <AnswerLine answer={{ kind: "failed", words: "The code expired. Connect again." }} />
 */
export const AnswerLine: Component<AnswerLineProps> = (props) => (
  <Region role="status" data-answer={attrValue(props.answer?.kind)}>
    <Switch>
      <Match when={props.answer?.kind === "busy"}>
        <ClusterRow>
          <Icon name="spinner" size="sm" />
          <TextBody>{props.answer?.words}</TextBody>
        </ClusterRow>
      </Match>
      <Match when={props.answer?.kind === "failed"}>
        <DangerBody>{props.answer?.words}</DangerBody>
      </Match>
      <Match when={props.answer?.kind === "done"}>
        <TextBody>{props.answer?.words}</TextBody>
      </Match>
    </Switch>
  </Region>
);
