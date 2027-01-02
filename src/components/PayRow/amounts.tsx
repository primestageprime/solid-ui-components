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

/** Sends a text that was changed. A figure is shown rounded ("$1.2M"), so a field that was only passed
 *  through must not send what it shows as the new pay. */
const changedFrom = (shown: string, send: ((text: string) => void) | undefined) => (text: string): void => {
  if (text !== shown) send?.(text);
};

const TypedAmount: Component<AmountProps & { readonly label?: string }> = (p) => (
  <SliderField
    label={p.label ?? `Pay of ${p.name}`}
    value={p.amount}
    size="total"
    {...(p.offRange ? { tone: "warning" as const } : {})}
    onCommit={(text: string) => changedFrom(p.amount, p.onType)(text)}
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
 *  `onType` sets the pay of ONE: the figure under the amount, or the amount of a row that has none.
 *  `onTypeTotal` sets what they all cost together: the amount of a row with a figure under it. */
export const StackedAmount: Component<AmountProps & { readonly each?: PayRowEach; readonly onTypeTotal?: (text: string) => void }> = (p) => {
  const types = (): boolean => p.onType !== undefined && !p.struck;
  const typesTotal = (): boolean => p.onTypeTotal !== undefined && !p.struck;
  return (
    <StackedFigures style={fadeOf(p.struck)}>
      <FigureAndChange data-row-amount="">
        <WithAbout about={p.about}>
          <Show when={p.each === undefined ? types() : typesTotal()} fallback={<RowFigureText>{p.amount}</RowFigureText>}>
            <TypedFigureSlot>
              <Show when={p.each} fallback={<TypedAmount {...p} />}>
                <TypedAmount name={p.name} amount={p.amount} label={`Total pay of ${p.name}`} onType={(text) => p.onTypeTotal?.(text)} />
              </Show>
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
                  onCommit={(text: string) => changedFrom(each().amount, p.onType)(text)}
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
