// The ghost pin and every segment pin, drawn over the plot (Depth 0, a part of
// MonthlyProfitLossChart). `./pinPointer` moves them.
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { monthNameOf, type ProfitLossChartLabels } from "./labels";
import type { MonthBand } from "./marks";
import type { PinPointer } from "./pinPointer";
import { PIN_GRAB } from "./pins";
import type { MonthSegment } from "./types";

export interface PinsLayerProps {
  readonly pins: PinPointer;
  readonly flags: readonly string[];
  readonly selected: MonthSegment | null;
  readonly monthX: (month: string) => MonthBand;
  readonly top: number;
  readonly plotH: number;
  readonly labels: ProfitLossChartLabels;
}

/** Where a click would put a pin. Dashed and hollow, so it is not told from a pin by colour alone. */
const GhostPin: Component<{
  x: number;
  month: string;
  top: number;
  plotH: number;
}> = (props) => (
  <g class="sui-pnl-chart__ghost" data-ghost-pin={attrValue(props.month)}>
    <line
      x1={props.x}
      x2={props.x}
      y1={props.top - 4}
      y2={props.top + props.plotH}
      stroke-width={1}
      stroke-dasharray="3 3"
    />
    <circle
      cx={props.x}
      cy={props.top - 12}
      r={7.5}
      stroke-width={1}
      stroke-dasharray="3 2"
    />
    <text x={props.x} y={props.top - 8.5}>
      +
    </text>
  </g>
);

export const PinsLayer: Component<PinsLayerProps> = (props) => (
  <>
    <Show when={props.pins.ghost()}>
      {(month) => (
        <GhostPin
          x={props.monthX(month()).x0}
          month={month()}
          top={props.top}
          plotH={props.plotH}
        />
      )}
    </Show>
    <For each={props.flags}>
      {(flag, i) => {
        const month = () => props.pins.shownMonth(flag);
        const x = () => props.monthX(month()).x0;
        const on = () => props.selected?.from === month();
        const held = () => props.pins.heldPin() === flag;
        const name = () =>
          props.labels.pin(i() + 1, monthNameOf(month(), props.labels));
        return (
          // biome-ignore lint/a11y/useSemanticElements: a pin is a mark in an SVG, where no <button> can stand
          <g
            class="sui-pnl-chart__pin"
            data-pin={attrValue(flag)}
            data-pin-month={attrValue(month())}
            data-pin-held={attrValue(held() ? "" : undefined)}
            data-on={attrValue(on() || held() ? "" : undefined)}
            tabindex={0}
            role="button"
            aria-label={`${name()}. ${props.labels.movePin}`}
            onKeyDown={(e) => props.pins.pinKey(flag, e)}
            onFocus={() => props.pins.setFocusedPin(flag)}
            onBlur={() =>
              props.pins.setFocusedPin((now) => (now === flag ? null : now))
            }
          >
            {/* The browser's own focus outline boxes the whole line; the pin's head wears a ring instead. */}
            <Show when={props.pins.focusedPin() === flag}>
              <circle
                class="sui-pnl-chart__pin-focus"
                data-pin-focus
                cx={x()}
                cy={props.top - 12}
                r={11.5}
                stroke-width={1.5}
              />
            </Show>
            {/* What a pointer takes hold of: wider than the line, and a finger resting here does not scroll the page. */}
            <line
              class="sui-pnl-chart__pin-grab"
              x1={x()}
              x2={x()}
              y1={props.top - 20}
              y2={props.top + props.plotH}
              stroke-width={PIN_GRAB.touch * 2}
            />
            <line
              class="sui-pnl-chart__pin-line"
              x1={x()}
              x2={x()}
              y1={props.top - 4}
              y2={props.top + props.plotH}
              stroke-width={held() ? 3 : on() ? 2 : 1}
            />
            <circle
              class="sui-pnl-chart__pin-head"
              cx={x()}
              cy={props.top - 12}
              r={held() ? 9.5 : 8}
            />
            <text class="sui-pnl-chart__pin-number" x={x()} y={props.top - 8}>
              {i() + 1}
            </text>
            <title>{name()}</title>
          </g>
        );
      }}
    </For>
  </>
);
