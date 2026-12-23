// BESPOKE (pending SUI): RegionBox, the level-1 named box that fills its
// region. SUI's Placeholder only sets a min-height, so it cannot show a
// region's bounds. SUI tokens and Text atomics only.
import type { Component } from "solid-js";
import { TextLabel, TextSublabel } from "../../src/index";
import "./bespoke.css";

export const RegionBox: Component<{ label: string; note?: string }> = (p) => (
  <div class="proto-region-box">
    <TextLabel>{p.label}</TextLabel>
    {p.note ? <TextSublabel>{p.note}</TextSublabel> : null}
  </div>
);
