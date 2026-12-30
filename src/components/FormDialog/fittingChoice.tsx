// FittingChoice — a few answers, all in view: in one row where that fits, else one
// under the other. (Not exported from the package.)
//
// The row's own width decides, and a pick does not change it: every segment holds
// the room of the picked one's mark. So the layout never changes on a pick.
import { effectOn, trackedEffect } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { join, map } from "../../fn";
import { Column } from "../Layout";
import { SegmentedControl } from "../SegmentedControl";
import type { FormOption } from "./fields";

export interface FittingChoiceProps {
  options: readonly FormOption[];
  picked: string | undefined;
  /** Takes the focus when the dialog opens. */
  first: boolean;
  disabled: boolean;
  onPick: (id: string) => void;
}

const BORDERS = 2;

export const FittingChoice: Component<FittingChoiceProps> = (props) => {
  const [stacked, setStacked] = createSignal(false);
  let room!: HTMLElement;
  let row!: HTMLDivElement;

  /** Lay the answers in a row, and keep it only if it fits. Nothing is painted
   *  between the two. */
  const fit = (): void => {
    setStacked(false);
    setStacked(row.scrollWidth + BORDERS > room.clientWidth);
  };

  const labels = (): string => join("\n", map((o: FormOption) => o.label, [...props.options]));
  effectOn(labels, fit);
  trackedEffect(() => {
    if (props.first) row.querySelector('[tabindex="0"]')?.setAttribute("data-autofocus", "");
    if (typeof ResizeObserver === "undefined") return;
    let width = room.clientWidth;
    const resized = new ResizeObserver(() => {
      if (room.clientWidth === width) return;
      width = room.clientWidth;
      fit();
    });
    resized.observe(room);
    return () => resized.disconnect();
  });

  return (
    <Column ref={ownedRef((el: HTMLElement) => (room = el))}>
      <SegmentedControl
        ref={row}
        stacked={stacked()}
        options={map(({ id, label }: FormOption) => ({ value: id, label }), [...props.options])}
        disabled={props.disabled}
        value={props.picked ?? ""}
        onValueChange={props.onPick}
      />
    </Column>
  );
};
