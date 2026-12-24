// ============================================
// ScenarioOutcomeRow — Composite (Depth 3)
// Tags: shows:sparkline, shows:badge, shows:money, does:view, data:series, role:row
// Composes SplitCard, Dot, Sparkline, StatusBadge, Layout and Text. Zero CSS.
//
// Where one scenario ends up, to read and not to pick: its name in its colour,
// a line of facts, whether it meets the goal, and its balance as a small line
// with the floor and the goal on it. Put the rows under a `GoalLine`, which
// says what they are held against.
//
// Not `OutcomeCards`: that picks up to two forecasts to compare.
// ============================================
import { type Component, Show } from "solid-js";
import { Dot } from "../Dot";
import { ClusterRow, TightClusterRow, createRow, createStack } from "../Layout";
import { Sparkline } from "../Sparkline";
import { SplitCard } from "../Surface";
import { TextLabel, createText } from "../Text";
import { type Fact, Facts, type Verdict, VerdictBadge } from "./facts";

const WordsStack = createStack({
  gap: "xs",
  style: { flex: "1 1 0", "min-width": "0" },
});
const FactsRow = createRow({
  gap: "sm",
  wrap: true,
  align: "center",
  style: { "font-size": "12px", color: "var(--sui-text-secondary)" },
});
const GoalRow = createRow({
  gap: "sm",
  wrap: true,
  align: "center",
  style: { "font-size": "13px", color: "var(--sui-text-secondary)" },
});
const NameText = createText({
  variant: "title",
  as: "h3",
  style: { margin: "0", "font-size": "15px" },
});

/** Which scenario a row is about. */
export interface OutcomeScenario {
  readonly name: string;
  /** The colour that identifies it on the page (any CSS colour). */
  readonly color: string;
}

export interface ScenarioOutcomeRowProps {
  scenario: OutcomeScenario;
  facts: readonly Fact[];
  /** Whether it meets the goal. Leave it out when there is no goal. */
  verdict?: Verdict;
  /** Its balance over time, oldest first. */
  balances: readonly number[];
  /** The level the balance must stay above. */
  floor?: number;
  /** The level the balance aims for. */
  goal?: number;
}

/**
 * @example
 *   <ScenarioOutcomeRow
 *     scenario={{ name: "Hire two", color: "var(--sui-series-2)" }}
 *     facts={[{ before: "May 4", figure: "$41,200" }, { before: "lowest", figure: "$12.4k", after: "Mar 1" }]}
 *     verdict={{ met: false, label: "$8.8k short of goal" }}
 *     balances={balances}
 *     floor={10_000}
 *     goal={50_000}
 *   />
 */
export const ScenarioOutcomeRow: Component<ScenarioOutcomeRowProps> = (
  props,
) => (
  <SplitCard>
    <WordsStack>
      <ClusterRow>
        <Dot color={props.scenario.color} size={10} />
        <NameText>{props.scenario.name}</NameText>
      </ClusterRow>
      <FactsRow>
        <Facts facts={props.facts} />
      </FactsRow>
      <Show when={props.verdict}>
        {(verdict) => (
          <TightClusterRow>
            <VerdictBadge verdict={verdict()} />
          </TightClusterRow>
        )}
      </Show>
    </WordsStack>
    <Sparkline
      floor={props.floor}
      goal={props.goal}
      values={[...props.balances]}
      color={props.scenario.color}
      floorColor="var(--sui-cashflow-negative, var(--sui-danger))"
      goalColor="var(--sui-cashflow-positive, var(--sui-success))"
      endDot
      width={200}
      height={56}
    />
  </SplitCard>
);

export interface GoalLineProps {
  /** Each part of the goal, with whether it is met today. */
  goals: readonly Fact[];
}

/** What the rows under it are held against, in one line that wraps. */
export const GoalLine: Component<GoalLineProps> = (props) => (
  <GoalRow>
    <TextLabel>Goal</TextLabel>
    <Facts facts={props.goals} />
  </GoalRow>
);
