// ============================================
// ScenarioBadge — Atomic (Depth 1)
// Tags: shows:badge, shows:icon, does:view, data:enum, role:inline
// Owns CSS (ScenarioBadge.css): the pill chrome. Renders its sibling Atomic
// ScenarioGlyph inside the pill, the way TagPill renders DigitRoller.
//
// A scenario named in a page sub-header, as a BADGE, not a control: a 22px
// pill with fully round sides (999px radius), a 1px border and no fill, the
// scenario's hollow glyph, then its name at 12px / 500. The sub-header's
// controls are 28px with 8px corners, so the shape alone tells the two apart.
// It is not clickable and not focusable. It centres itself on its row.
//
// Data-only (`color`, `shape`, `label`): no factory, no curried variant (the
// TagPill rule).
//
// Approved by the owner, 2026-12-10.
// ============================================
import type { Component } from "solid-js";
import type { Shape } from "../Chart/shapes";
import { ScenarioGlyph } from "./ScenarioGlyph";
import "./ScenarioBadge.css";

export interface ScenarioBadgeProps {
  /** The scenario's accent colour (any CSS colour). Colours the glyph. */
  color: string;
  /** The scenario's identity shape. */
  shape: Shape;
  /** What the scenario is called. */
  label: string;
}

/** A scenario as a 22px round outline pill: hollow glyph + name. */
export const ScenarioBadge: Component<ScenarioBadgeProps> = (props) => (
  <span class="sui-scenario-badge">
    <ScenarioGlyph color={props.color} shape={props.shape} />
    {props.label}
  </span>
);
