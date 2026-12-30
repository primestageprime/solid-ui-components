// ============================================
// createCentsYAxis — the y-axis of a MONEY chart: `createAxisWaterMarks` and
// `createYAxisStrategy` over a fit stated in CENTS.
//
// The marks and the strategy run in DOLLARS, the unit `YAxisLockDialog` edits.
// The chart draws CENTS, the unit of its data. This hook is the one place that
// converts between them. Promoted from thorcasting's `centsYAxis.ts` and
// `resetMarksOn.ts`.
//
//   const y = createCentsYAxis(fitCents, () => scenarioId());
//   <StackedChartFrame yAxis={{ mode: y.axis.mode(), … }}>
//     <Chart yMin={y.domainCents()?.[0]} yMax={y.domainCents()?.[1]} />
//   </StackedChartFrame>
//   <YAxisLockDialog open={y.axis.dialogOpen()} lock={y.axis.lock()} … />
// ============================================
import { effectOn } from "../internal/solid-compat";
import { type Accessor, createEffect, createMemo } from "solid-js";
import {
  type AxisWaterMarks,
  type FitDomain,
  createAxisWaterMarks,
} from "./createAxisWaterMarks";
import { type YAxisStrategy, createYAxisStrategy } from "./createYAxisStrategy";

export interface CentsYAxis {
  /** The strategy, in dollars: the split button's and the lock dialog's state. */
  readonly axis: YAxisStrategy;
  /** The held marks, in dollars. */
  readonly marks: AxisWaterMarks;
  /** The domain to draw, in whole cents. Null until a fit has been seen. */
  readonly domainCents: Accessor<[number, number] | null>;
}

const toDollars = (fit: FitDomain | null): FitDomain | null =>
  fit === null ? null : { min: fit.min / 100, max: fit.max / 100 };

const toCents = (dollars: number): number => Math.round(dollars * 100);

/**
 * @param fitCents What the drawn values span now, in cents. Null: nothing drawn.
 * @param resetOn The dataset's identity. When it changes, the marks drop to the
 *   fit of that moment, so change it in the same batch as the data. A lock
 *   holds across the change. Omit it for a chart with one dataset.
 */
export function createCentsYAxis(
  fitCents: Accessor<FitDomain | null>,
  resetOn?: Accessor<unknown>,
): CentsYAxis {
  const fitDollars = () => toDollars(fitCents());
  const marks = createAxisWaterMarks(fitDollars);
  const axis = createYAxisStrategy(fitDollars, marks);
  // Deferred: the first run is the mount, and a mount has nothing to drop.
  // The memo compares: an accessor over a wider signal (`() => state().id`)
  // runs on every data change, and only a changed id may drop the marks.
  if (resetOn) {
    const key = createMemo(resetOn);
    effectOn(key, () => marks.reset(), { defer: true });
  }
  return {
    axis,
    marks,
    domainCents: () => {
      const shown = axis.domain();
      return shown === null ? null : [toCents(shown[0]), toCents(shown[1])];
    },
  };
}
