// ============================================
// AttentionRing — Atomic Primitive (Depth 1)
// Tags: shows:mark, does:animate, data:boolean, role:container
// Owns CSS (AttentionRing.css), no component imports.
//
// Rings around the one control a person who has nothing set up yet needs to
// press. Give `active` a live condition, not a timer: the rings stop because
// the thing they point at got done. With reduced motion, one still ring.
//
//   <AttentionRing active={rows().length === 0}><SmallButton …/></AttentionRing>
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { onMount } from "../../internal/solid-compat";
import "./AttentionRing.css";

export interface AttentionRingProps {
  /** Draws the rings while true. */
  active: boolean;
  /** One control. The rings take its corner radius. */
  children: JSX.Element;
}

export const AttentionRing: Component<AttentionRingProps> = (props) => {
  let ring!: HTMLDivElement;
  // Read once: a control's radius is a static style. A control that draws no
  // box answers 0px, and the ring then keeps its own radius.
  onMount(() => {
    const control = ring.firstElementChild;
    if (!control) return;
    const radius = getComputedStyle(control).borderTopLeftRadius;
    if (radius && radius !== "0px")
      ring.style.setProperty("--sui-attention-radius", radius);
  });
  return (
    <div
      ref={ring}
      class={["sui-attention-ring", { "sui-attention-ring--on": props.active }]}
    >
      {props.children}
    </div>
  );
};
