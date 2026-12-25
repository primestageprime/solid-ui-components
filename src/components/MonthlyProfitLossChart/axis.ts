// THE CHART'S HELD Y-DOMAIN.
//
// The axis grows to fit and comes down only on the frame's Fit button, so
// switching a category off reads as bars falling, not as the axis moving. The
// chart reaches both ways from $0 and has two modes, so the page holds four
// figures: how far the marks reach up and down, for each mode. The domain
// drawn is the showing mode's pair, rounded out to nice ticks.
//
// So the y-domain moves on three things only: the mode (it switches pairs), a
// mark outgrowing the held reach, and Fit.
//
// WHERE A HELD FIGURE LIVES IS THE PAGE'S (`hold`): it can outlive the chart,
// so a tab and back finds the axis where it was. Headless: no JSX.
import { find, flatMap, map } from "../../fn";
import { type Accessor, createMemo } from "solid-js";
import { type Domain, domainOf, extentOf } from "./layout";
import type { ProfitLossMode, ProfitLossMonth } from "./types";

/** One held figure: null until the first one, then it only rises, or is taken afresh by `refit`. */
export interface HeldReach {
  readonly top: Accessor<number | null>;
  readonly refit: () => void;
}

/** Holds the figure `ask` states (null: none yet) under `name`. */
export type HoldReach = (
  name: string,
  ask: Accessor<number | null>,
) => HeldReach;

export interface HeldProfitLossDomain {
  /** The y-domain to draw for the mode showing. */
  readonly domain: Accessor<Domain>;
  /** The Fit button: take the marks' reach as it stands, for both modes. */
  readonly refit: () => void;
}

const MODES: readonly ProfitLossMode[] = ["full", "pnl"];
const SIDES = ["up", "down"] as const;

/**
 * @param months Every category's every month drawn, or none while the figures
 *   have not arrived (the held figures wait for the first).
 * @param mode The mode showing.
 */
export const createHeldProfitLossDomain = (
  months: Accessor<readonly ProfitLossMonth[]>,
  mode: Accessor<ProfitLossMode>,
  hold: HoldReach,
): HeldProfitLossDomain => {
  const held = flatMap(
    (m) =>
      map(
        (side) => ({
          mode: m,
          side,
          axis: hold(`${m}:${side}`, () =>
            months().length === 0 ? null : extentOf(months(), m)[side],
          ),
        }),
        SIDES,
      ),
    MODES,
  );
  const reach = (side: (typeof SIDES)[number]): number =>
    find((h) => h.mode === mode() && h.side === side, held)?.axis.top() ??
    extentOf([], mode())[side];
  return {
    domain: createMemo(() =>
      domainOf({ up: reach("up"), down: reach("down") }),
    ),
    refit: () => {
      for (const h of held) h.axis.refit();
    },
  };
};
