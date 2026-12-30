// One category's month in words, inside the chart's popover (Depth 0, a part
// of MonthlyProfitLossChart).
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { CategoryMark } from "../CategoryMark";
import { monthNameOf, type ProfitLossChartLabels } from "./labels";
import type { AverageLine, Bar } from "./marks";

export interface ReadoutProps {
  /** The bar under the pointer. */
  readonly bar: Bar;
  /** Its category's average line, when it has one. */
  readonly average: AverageLine | undefined;
  readonly format: (cents: number) => string;
  readonly labels: ProfitLossChartLabels;
}

export const Readout: Component<ReadoutProps> = (props) => {
  const month = () => props.bar.month;
  const name = () => props.bar.category.label;
  return (
    <>
      <div class="sui-pnl-readout__title">
        <CategoryMark look={props.bar.mark} />
        {`${name()} · ${monthNameOf(month().month, props.labels)}`}
      </div>
      <div class="sui-pnl-readout__figures">
        <span class="sui-pnl-readout__name">{props.labels.revenue}</span>
        <span class="sui-pnl-readout__figure">
          {props.format(month().revenueCents)}
        </span>
        <span class="sui-pnl-readout__name">{props.labels.expense}</span>
        <span class="sui-pnl-readout__figure">
          {props.format(month().expenseCents)}
        </span>
        <span class="sui-pnl-readout__name sui-pnl-readout__total">
          {`${props.labels.net} `}
          <span
            class="sui-pnl-readout__chip"
            data-kind={attrValue(month().netCents >= 0 ? "profit" : "loss")}
          >
            {month().netCents >= 0 ? props.labels.profit : props.labels.loss}
          </span>
        </span>
        <span class="sui-pnl-readout__figure sui-pnl-readout__total">
          {props.format(month().netCents)}
        </span>
        <Show when={props.average}>
          {(a) => (
            <>
              <span class="sui-pnl-readout__quiet">{`${name()} ${props.labels.average}`}</span>
              <span
                class="sui-pnl-readout__figure sui-pnl-readout__quiet"
                data-readout-average
              >
                {`${props.format(Math.round(a().avg))}${props.labels.perMonth}`}
              </span>
            </>
          )}
        </Show>
      </div>
      <Show when={month().off}>
        <span class="sui-pnl-readout__quiet">{props.labels.off}</span>
      </Show>
    </>
  );
};
