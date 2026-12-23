// BusyDots — a button's word, and three dots in its place while its action runs.
// The button is as wide as its word at all times. A screen reader gets
// "Working…". `BusyWord` shows that word, and holds its width.
import { type Component, Show } from "solid-js";
import { ReservedWidth } from "../components/ReservedWidth";

export const BusyDots: Component<{ word: string; busy: boolean }> = (props) => (
  <ReservedWidth widest={props.word}>
    <Show when={props.busy} fallback={props.word}>
      <span aria-hidden="true">…</span>
      <span class="sui-sr-only">Working…</span>
    </Show>
  </ReservedWidth>
);
