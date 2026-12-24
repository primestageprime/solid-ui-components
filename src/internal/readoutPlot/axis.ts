// The axes of a ReadoutPlot. Pure.

export interface PlotAxis {
  /** The top of the axis: the first round step at or above the largest value. */
  readonly top: number;
  readonly ticks: readonly number[];
}

/** 1, 2, 2.5, 5 or 10 times a power of ten: the smallest such step that cuts `span` into `target` parts or fewer. */
const roundStep = (span: number, target: number): number => {
  const raw = span / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * power;
};

/** An axis from 0 over values up to `max`, in about `target` steps. No values still give an axis. */
export const plotAxis = (max: number, target = 4): PlotAxis => {
  const span = max > 0 ? max : 1;
  const step = roundStep(span, target);
  const top = Math.max(step, Math.ceil(span / step - 1e-9) * step);
  const count = Math.round(top / step);
  return { top, ticks: Array.from({ length: count + 1 }, (_, i) => i * step) };
};

/** `value` held inside 0 to `top`, so a mark past a capped axis stands on its edge. */
export const heldOn = (top: number, value: number): number =>
  Math.min(top, Math.max(0, value));

/** A tick's text; `narrow` replaces it on a narrow chart, and "" leaves it out there. */
export interface PlotTick {
  readonly at: number;
  readonly label: string;
  readonly narrow?: string;
}
