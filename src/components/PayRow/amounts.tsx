// ============================================
// PayRow/amounts — Composite (Depth 2)
// A payroll row's amount: typed in place, or plain, with the change badge
// before it. On a two-line row the change is after it, in parentheses.
// ============================================
import { type Component, Show } from "solid-js";
import { SmStatusBadge } from "../Badge";
import { SliderField } from "../Slider";
import { CountText, RowFigureText, RowPersonLabel } from "../Text";
import { type About, WithAbout } from "./about";
import {
  AmountColumn,
  BadgeSlot,
  ChangeSlot,
  FigureAndChange,
  FigureColumn,
  FigureSlot,
  StackedFigures,
  TypedFigureSlot,
  UNCHANGED,
  fadeOf,
} from "./columns";

export interface AmountProps {
  readonly name: string;
  readonly amount: string;
  readonly delta?: string | null;
  readonly struck?: boolean;
  readonly offRange?: boolean;
  readonly onType?: (text: string) => void;
  readonly about?: About;
}

const DeltaBadge: Component<Pick<AmountProps, "delta">> = (p) => <Show when={p.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>;

const TypedAmount: Component<AmountProps> = (p) => (
  <SliderField
    label={`Pay of ${p.name}`}
    value={p.amount}
    size="total"
    {...(p.offRange ? { tone: "warning" as const } : {})}
    onCommit={(text: string) => p.onType?.(text)}
  />
);

/** The one-line row's amount. With nothing to type it is as wide as its text. */
export const LineAmount: Component<AmountProps> = (p) => (
  <Show
    when={p.onType !== undefined}
    fallback={
      <FigureColumn>
        <DeltaBadge delta={p.delta} />
        <CountText>{p.amount}</CountText>
      </FigureColumn>
    }
  >
    <AmountColumn>
      <BadgeSlot>
        <DeltaBadge delta={p.delta} />
      </BadgeSlot>
      <FigureSlot>
        <Show when={!p.struck} fallback={<CountText>{p.amount}</CountText>}>
          <TypedAmount {...p} />
        </Show>
      </FigureSlot>
    </AmountColumn>
  </Show>
);

/** What one of a two-line row's heads is paid, under what they cost together. */
export interface PayRowEach {
  /** "$94k". */
  readonly amount: string;
  /** What the figure is: "each", or "avg" where the heads have several pays. */
  readonly word: string;
  /** Its change ("+3k"). `null`: it did not change, which draws "(–)" in the change's place. Absent or
   *  empty: there is nothing to compare it with, which draws nothing. */
  readonly delta?: string | null;
}

const Change: Component<{ readonly delta: string | null | undefined }> = (p) => (
  <Show when={p.delta === null ? "–" : p.delta}>{(d) => <ChangeSlot data-row-delta="" style={p.delta === null ? UNCHANGED : {}}><RowPersonLabel>{`(${d()})`}</RowPersonLabel></ChangeSlot>}</Show>
);

/** The two-line row's figures: the amount, and the pay of each under it, each with its change after it.
 *  Typing sets the pay of ONE: the figure under the amount, or the amount of a row that has none. */
export const StackedAmount: Component<AmountProps & { readonly each?: PayRowEach }> = (p) => {
  const types = (): boolean => p.onType !== undefined && !p.struck;
  return (
    <StackedFigures style={fadeOf(p.struck)}>
      <FigureAndChange data-row-amount="">
        <WithAbout about={p.about}>
          <Show when={types() && p.each === undefined} fallback={<RowFigureText>{p.amount}</RowFigureText>}>
            <TypedFigureSlot>
              <TypedAmount {...p} />
            </TypedFigureSlot>
          </Show>
        </WithAbout>
        <Change delta={p.delta} />
      </FigureAndChange>
      <Show when={p.each}>
        {(each) => (
          <FigureAndChange data-row-each="">
            <Show when={types()} fallback={<RowPersonLabel>{`${each().amount} ${each().word}`}</RowPersonLabel>}>
              <TypedFigureSlot>
                <SliderField
                  label={`Pay of ${p.name}`}
                  value={each().amount}
                  suffix={` ${each().word}`}
                  size="sm"
                  {...(p.offRange ? { tone: "warning" as const } : {})}
                  onCommit={(text: string) => p.onType?.(text)}
                />
              </TypedFigureSlot>
            </Show>
            <Change delta={each().delta} />
          </FigureAndChange>
        )}
      </Show>
    </StackedFigures>
  );
};
