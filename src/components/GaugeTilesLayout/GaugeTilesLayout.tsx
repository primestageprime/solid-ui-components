// ============================================
// GaugeTilesLayout — Atomic (Depth 1)
// Tags: does:layout, role:container, shows:gauge
// Owns GaugeTilesLayout.css; no component imports.
//
// A card's four regions, laid out by the box the card is given (a size
// container query, not the window):
//
//   tall (portrait)          wide (landscape)
//   ┌ head ───────────┐      ┌ head ─────────┬──────────┐
//   │ top             │      │               │ top      │
//   │     gauge       │      │     gauge     ├──────────┤
//   │ bottom          │      │               │ bottom   │
//   └─────────────────┘      └───────────────┴──────────┘
//
// Wide, the head sits over the gauge only, and top and bottom split the
// card's full height evenly. It fills its parent, which must have a definite
// size, and never scrolls. GaugeTilesPanel is the card built on it.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import "../../internal/style/cutCorner.css";
import "./GaugeTilesLayout.css";

export interface GaugeTilesLayoutProps {
  /** The title row. */
  head: JSX.Element;
  /** The gauge. It grows to the room left to it. */
  gauge: JSX.Element;
  /** Above the gauge when tall, top right when wide. */
  top: JSX.Element;
  /** Under the gauge when tall, bottom right when wide. */
  bottom: JSX.Element;
  /**
   * The gauge's reading in words, set in the panel's own type: under the
   * dial when tall, beside it when wide. For a gauge that draws no words of
   * its own (RateGauge `callouts: "dial"`).
   */
  reading?: GaugeReading;
}

/** A gauge's reading: the headline figure, and the line or two under it. */
export interface GaugeReading {
  /** The headline, e.g. "+$4,604/mo". */
  readonly figure: JSX.Element;
  /** What the figure means, e.g. "over breakeven". */
  readonly note?: JSX.Element;
  /** The figure's colour (a token), e.g. the tone the needle is in. */
  readonly color?: string;
}

export const GaugeTilesLayout: Component<GaugeTilesLayoutProps> = (props) => (
  <div class="sui-gauge-tiles" data-gauge-tiles-layout="">
    <div class="sui-gauge-tiles__grid">
      <div class="sui-gauge-tiles__main">
        <div class="sui-gauge-tiles__head">{props.head}</div>
        <div class="sui-gauge-tiles__dial">
          <div class="sui-gauge-tiles__gauge" data-gauge-tiles-slot="gauge">
            {props.gauge}
          </div>
          <Show when={props.reading}>
            {(reading) => (
              <div class="sui-gauge-tiles__reading" data-gauge-tiles-slot="reading">
                <div
                  class="sui-gauge-tiles__figure"
                  style={reading().color === undefined ? undefined : { color: reading().color }}
                >
                  {reading().figure}
                </div>
                <Show when={reading().note}>
                  <div class="sui-gauge-tiles__note">{reading().note}</div>
                </Show>
              </div>
            )}
          </Show>
        </div>
      </div>
      <div class="sui-gauge-tiles__tiles">
        <div class="sui-gauge-tiles__top" data-gauge-tiles-slot="top">
          {props.top}
        </div>
        <div class="sui-gauge-tiles__bottom" data-gauge-tiles-slot="bottom">
          {props.bottom}
        </div>
      </div>
    </div>
  </div>
);

/** Props that are visual/static overrides — locked at variant-definition time. */
export type GaugeTilesLayoutOverrides = Pick<GaugeTilesLayoutProps, never>;

/** Props that remain available to consumers of a curried GaugeTilesLayout variant. */
export type GaugeTilesLayoutDataProps = Omit<
  GaugeTilesLayoutProps,
  keyof GaugeTilesLayoutOverrides
>;

export function createGaugeTilesLayout(
  defaults: Partial<GaugeTilesLayoutOverrides>,
): Component<GaugeTilesLayoutDataProps> {
  return (props) => <GaugeTilesLayout {...mergeProps(defaults, props)} />;
}

/** The card's layout, as one fixed variant. */
export const CardGaugeTilesLayout: Component<GaugeTilesLayoutDataProps> =
  createGaugeTilesLayout({});
