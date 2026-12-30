// ============================================
// ContractTypeDetails — Composite (Depth 3)
// Tags: shows:field, shows:money, shows:number, does:edit, data:scalar, role:panel
// Owns zero CSS files and zero inline style={}.
//
// WHAT A CONTRACT TYPE CARD'S Details OPENS: a field for every figure of the
// type.
//
//   [Name ____]
//   [Avg amount] [Avg duration (days)]
//   Split [30/70 | 40/60 | Custom] [Deposit %]  [Cost share %]
//   notes, one line each
//   Contracts per month, every year
//   [Jan] [Feb] … [Jun]
//   [Jul] [Aug] … [Dec]
//   Hours per contract, by role                 when `roleHours` is given
//
// The panel holds no figure. A NUMBER FIELD ANSWERS WHEN IT MOUNTS and when
// its figure moves, so an answer may repeat the figure shown: the page checks
// each one and states only an edit. No field sets a `min`, because a number
// field clamps its figure as it mounts and answers with the clamped figure.
//
// THE MONTHS SIT UNDER <Index>, so a month's field stays mounted while its
// count moves.
// ============================================
import { For, type Component, Show } from "solid-js";
import { AmountInputByScale } from "../CurrencyInput";
import { ThemedInput } from "../Inputs";
import { DigitsInput } from "../Inputs/DigitsInput";
import { ClusterRow, NarrowStack } from "../Layout";
import { Box } from "../Layout/Box";
import { NoteText, TextTitle } from "../Text";
import { WholeNumberInput } from "../ThemedNumberInput";
import { RoleHoursFields, type RoleHoursFieldsProps } from "./RoleHoursFields";
import { SplitInput, type SplitInputProps } from "./SplitInput";

export const CONTRACT_DETAILS_AMOUNT_LABEL = "Avg amount";
export const CONTRACT_DETAILS_DAYS_LABEL = "Avg duration (days)";
export const CONTRACT_DETAILS_COST_LABEL = "Cost share %";
export const CONTRACT_DETAILS_MONTHS_TITLE = "Contracts per month, every year";

/** A calendar month and the contracts it starts each year. */
export interface ContractMonth {
  readonly label: string;
  readonly count: number;
}

export interface ContractTypeDetailsProps {
  readonly name: string;
  /** In dollars; undefined for none. */
  readonly amount: number | undefined;
  readonly days: number | undefined;
  readonly split: SplitInputProps;
  /** The cost share as a whole percent; empty when the type states none. */
  readonly costShare: string;
  /** What the split pays, and what the forecast assumes, one line each. */
  readonly notes: readonly string[];
  /** January to December. */
  readonly months: readonly ContractMonth[];
  /** A line under the months' title. */
  readonly monthsNote?: string;
  readonly roleHours?: RoleHoursFieldsProps;
  readonly onName: (name: string) => void;
  readonly onAmount: (dollars: number | undefined) => void;
  readonly onDays: (days: number | undefined) => void;
  /** The typed share; empty when the person emptied the field. */
  readonly onCostShare: (text: string) => void;
  /** `month` 0 is January. */
  readonly onMonth: (month: number, count: number | undefined) => void;
}

/** The first month of each of the two rows. */
const HALVES = [0, 6] as const;

export const ContractTypeDetails: Component<ContractTypeDetailsProps> = (
  props,
) => (
  <NarrowStack>
    {/* A ThemedInput grows in a flex column, so it sits in a plain Box. */}
    <Box>
      <ThemedInput
        label="Name"
        value={props.name}
        onChange={(event) => props.onName(event.currentTarget.value)}
      />
    </Box>
    <ClusterRow>
      <AmountInputByScale
        name="type-amount"
        label={CONTRACT_DETAILS_AMOUNT_LABEL}
        value={() => props.amount}
        onChange={(dollars) => props.onAmount(dollars)}
      />
      <WholeNumberInput
        name="type-days"
        label={CONTRACT_DETAILS_DAYS_LABEL}
        value={() => props.days}
        onChange={(days) => props.onDays(days)}
      />
    </ClusterRow>
    <ClusterRow>
      <SplitInput {...props.split} />
      <DigitsInput
        label={CONTRACT_DETAILS_COST_LABEL}
        text={props.costShare}
        onText={(text) => props.onCostShare(text)}
      />
    </ClusterRow>
    <For keyed={false} each={props.notes}>{(note) => <NoteText>{note()}</NoteText>}</For>
    <TextTitle>{CONTRACT_DETAILS_MONTHS_TITLE}</TextTitle>
    <Show when={props.monthsNote}>
      {(note) => <NoteText>{note()}</NoteText>}
    </Show>
    <For keyed={false} each={HALVES}>
      {(first) => (
        <ClusterRow>
          <For keyed={false} each={props.months.slice(first(), first() + 6)}>
            {(month, place) => (
              <WholeNumberInput
                name={`type-month-${first() + place}`}
                label={month().label}
                value={() => month().count}
                onChange={(count) => props.onMonth(first() + place, count)}
              />
            )}
          </For>
        </ClusterRow>
      )}
    </For>
    <Show when={props.roleHours}>
      {(roleHours) => <RoleHoursFields {...roleHours()} />}
    </Show>
  </NarrowStack>
);
