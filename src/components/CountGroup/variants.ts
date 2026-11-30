// ============================================
// CountGroup Curried Variants — Depth 2 (zero CSS)
// Tags: shows:panel, shows:count, does:collapse, does:toggle, data:boolean, role:row
// The icon and the empty-state rule are baked; label / count / open / onToggle
// / children stay runtime.
// ============================================
import type { Component } from "solid-js";
import { createCountGroup } from "./CountGroup";
import type { CountGroupDataProps } from "./CountGroup";

/** The HUD's "Done (N)": a check glyph, gone at zero. */
export const CountGroup: Component<CountGroupDataProps> = createCountGroup({});

/** Stays on the page at zero as "Label (0)", for a group whose absence would surprise. */
export const PersistentCountGroup: Component<CountGroupDataProps> = createCountGroup({
  hideWhenEmpty: false,
});

/** A folded group of things waiting on someone: a clock glyph, gone at zero. */
export const PendingCountGroup: Component<CountGroupDataProps> = createCountGroup({
  icon: "clock",
});
