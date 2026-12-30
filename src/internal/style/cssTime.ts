// cssTime — read and write a CSS <time> as whole milliseconds.
//
// The bridge between a motion token (`--sui-duration-reveal: 180ms`) and the
// JS that has to act when a transition ends (HeightReveal's unmount). Pure:
// the DOM read (`getComputedStyle`) stays at the edge, in the component.
//
// Laws (cssTime.test.ts): parse(format(n)) = n for whole ms; `Ns` and
// `N*1000ms` agree; anything that is not a <time> yields the caller's
// fallback, never a number of this module's own.

/** `<number>(ms|s)`, one plain decimal, no sign, no exponent, no inner space. */
const CSS_TIME = /^(\d*\.?\d+)(ms|s)$/i;

/**
 * Whole milliseconds named by a CSS <time>, or `fallback` when `value` is not
 * one (an empty computed value, a bare number, a keyword).
 */
export function parseCssTimeMs(value: string, fallback: number): number {
  const match = CSS_TIME.exec(value.trim());
  if (!match) return fallback;
  const n = Number(match[1]);
  return Math.round(match[2].toLowerCase() === "s" ? n * 1000 : n);
}

/** The CSS <time> for `ms` whole milliseconds. */
export function formatCssTimeMs(ms: number): string {
  return `${Math.round(ms)}ms`;
}
