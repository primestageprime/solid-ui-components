// Swap — two states of one line in one place. Both are drawn, so the place has
// the size of the larger one and nothing moves when they swap. The state that is
// out is `inert`: it is not seen, not reachable and not read.
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./style/swap.css";

export interface SwapProps {
  /** Which state shows. */
  showing: "first" | "second";
  first: JSX.Element;
  second: JSX.Element;
}

export const Swap: Component<SwapProps> = (props) => (
  <div class="sui-swap">
    <div inert={props.showing !== "first"}>{props.first}</div>
    <div inert={props.showing !== "second"}>{props.second}</div>
  </div>
);
