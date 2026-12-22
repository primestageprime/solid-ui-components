// ============================================
// PayRow/amounts — Composite (Depth 2)
// A payroll row's amount: typed in place, or plain, with the change badge
// before it.
// ============================================
import { type Component, Show } from "solid-js";
import { SmStatusBadge } from "../Badge";
import { SliderField } from "../Slider";
import { CountText, RowFigureText } from "../Text";
import {
  AmountColumn,
  BadgeSlot,
  FigureColumn,
  FigureSlot,
  PlainFigureSlot,
  StackedAmountColumn,
  StackedFigureSlot,
  fadeOf,
} from "./columns";

export interface AmountProps {
  readonly name: string;
  readonly amount: string;
  readonly delta?: string;
  readonly struck?: boolean;
  readonly offRange?: boolean;
  readonly onType?: (text: string) => void;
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

/** The two-line row's amount. The badge's slot is there only with a badge. */
export const StackedAmount: Component<AmountProps> = (p) => (
  <StackedAmountColumn data-row-amount="" style={fadeOf(p.struck)}>
    <Show when={p.delta}>
      <BadgeSlot>
        <DeltaBadge delta={p.delta} />
      </BadgeSlot>
    </Show>
    <Show
      when={p.onType !== undefined && !p.struck}
      fallback={
        <PlainFigureSlot>
          <RowFigureText>{p.amount}</RowFigureText>
        </PlainFigureSlot>
      }
    >
      <StackedFigureSlot>
        <TypedAmount {...p} />
      </StackedFigureSlot>
    </Show>
  </StackedAmountColumn>
);
