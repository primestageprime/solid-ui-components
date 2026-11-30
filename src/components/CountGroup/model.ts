// ============================================
// CountGroup model — pure functions, no DOM.
// The open state lives with the caller (controlled), so the only logic the
// component owns is the next state on a press, whether an empty group is
// shown at all, and the accessible title.
// ============================================

/** The next open state after a press. Involution: toggle twice, same state. */
export const toggleOpen = (open: boolean): boolean => !open;

/**
 * Whether a group with `count` members renders at all. The HUD hides an
 * empty "Done" group rather than showing "Done (0)" (hud-mockup.html).
 */
export const showsGroup = (count: number): boolean =>
  Number.isFinite(count) && count > 0;

/** The header's accessible name: `Done (3)`. */
export const groupTitle = (label: string, count: number): string =>
  `${label} (${count})`;
