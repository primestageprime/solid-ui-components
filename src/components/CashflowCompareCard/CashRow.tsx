// ============================================
// CashRow — Composite (Depth 2), internal to CashflowCompareCard.
// Tags: shows:money, shows:text, does:view, data:record, role:row
// Owns zero CSS files and zero inline style={}.
//
// One line on one day: its swatch, its name and its balance, with its range under
// them when it has one. The hover card and the panel under the chart both list it.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import { Column, EndClusterRow, SpreadRow } from "../Layout";
import { Legend } from "../Legend";
import { CompactMonoValue, NoWrapFigureSublabel } from "../Text";
import type { HoverRow } from "./hoverRows";
import { rangeText } from "./widestRow";

export const NameAndAmount: Component<{
  name: string;
  amount: string;
  stroke?: HoverRow["stroke"];
}> = (props) => (
  <SpreadRow>
    <Legend
      items={[
        {
          label: props.name,
          color: props.stroke?.stroke ?? "transparent",
          line: { dash: props.stroke?.["stroke-dasharray"] },
        },
      ]}
    />
    <CompactMonoValue>{props.amount}</CompactMonoValue>
  </SpreadRow>
);

export const RangeLine: Component<{ text: string }> = (props) => (
  <EndClusterRow>
    <NoWrapFigureSublabel>{props.text}</NoWrapFigureSublabel>
  </EndClusterRow>
);

export const CashRow: Component<{ row: HoverRow }> = (props) => (
  <Column data-hover-row={attrValue(props.row.id)}>
    <NameAndAmount
      name={props.row.name}
      amount={fmtBalanceDollars(props.row.balanceCents)}
      stroke={props.row.stroke}
    />
    <Show when={props.row.rangeCents}>
      {(range) => (
        <RangeLine
          text={rangeText(
            fmtBalanceDollars(range().low),
            fmtBalanceDollars(range().high),
          )}
        />
      )}
    </Show>
  </Column>
);
