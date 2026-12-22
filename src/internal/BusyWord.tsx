// BusyWord — a button's word, and "Working…" while its action runs, in a width
// that is held for both. `Button`'s own spinner would make the button wider.
import type { Component } from "solid-js";
import { ReservedWidth } from "../components/ReservedWidth";

const WORKING = "Working…";

export const BusyWord: Component<{ word: string; busy: boolean }> = (props) => (
  <ReservedWidth widest={<ReservedWidth widest={WORKING}>{props.word}</ReservedWidth>}>
    {props.busy ? WORKING : props.word}
  </ReservedWidth>
);
