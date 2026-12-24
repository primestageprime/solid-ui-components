// A figure with the words round it, and a verdict in words after it. Shared by
// GoalLine and ScenarioOutcomeRow.
import { type Component, For, Show } from "solid-js";
import { CompliantBadge, WarningBadge } from "../Badge";
import { createText } from "../Text";

// Size and colour come from the line they stand in.
const INHERIT = { "font-size": "inherit", color: "inherit" };
const FactText = createText({ variant: "body", style: INHERIT });
const FigureText = createText({
  variant: "body",
  as: "strong",
  style: { ...INHERIT, "font-weight": "bold" },
});

/** Whether something was reached, and the words that say so. */
export interface Verdict {
  readonly met: boolean;
  /** "met", "$3.1k short of goal". */
  readonly label: string;
}

/** "lowest **$12.4k** May 4": the figure is bold, the words are plain. */
export interface Fact {
  readonly before?: string;
  readonly figure: string;
  readonly after?: string;
  readonly verdict?: Verdict;
}

export const VerdictBadge: Component<{ verdict: Verdict }> = (props) => (
  <Show
    when={props.verdict.met}
    fallback={<WarningBadge label={props.verdict.label} />}
  >
    <CompliantBadge label={props.verdict.label} />
  </Show>
);

export const Facts: Component<{ facts: readonly Fact[] }> = (props) => (
  <For each={props.facts}>
    {(fact) => (
      <FactText>
        <Show when={fact.before}>{(words) => <>{words()} </>}</Show>
        <FigureText>{fact.figure}</FigureText>
        <Show when={fact.after}>{(words) => <> {words()}</>}</Show>
        <Show when={fact.verdict}>
          {(verdict) => (
            <>
              {" "}
              <VerdictBadge verdict={verdict()} />
            </>
          )}
        </Show>
      </FactText>
    )}
  </For>
);
