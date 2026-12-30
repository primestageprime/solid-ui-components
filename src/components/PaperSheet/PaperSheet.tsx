import type { BoxDataProps } from "../Layout/Box";
// ============================================
// PaperSheet — Primitive (Depth 1)
// Tags: shows:panel, does:layout, data:scalar, role:container
// Owns CSS (PaperSheet.css). The part of a page that goes on paper.
//
// On the screen it has no look. Printing the window prints the sheet and
// nothing else: ink on white, all its pages. PaperBar holds what belongs to the
// screen only, such as buttons. PaperWhole holds what no page break may cut.
// ============================================
import { ownedRef, onCleanup } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { onMount } from "../../internal/solid-compat";
import { createBox } from "../Layout";
import "./PaperSheet.css";

export interface PaperProps {
  children?: JSX.Element;
}

const Sheet = createBox({ class: "sui-paper-sheet" });

/** A chart draws for the width it measured, and paper would squeeze that
 *  drawing. So the sheet takes the width of the paper just before the print.
 *  It listens in the capture phase: it must be narrow before `observeSize`
 *  measures at the same event. */
export const PaperSheet: Component<PaperProps> = (props) => {
  let sheet: HTMLElement | undefined;
  const fit = (on: boolean) => () =>
    sheet?.classList.toggle("sui-paper-sheet--fitted", on);
  const narrow = fit(true);
  const release = fit(false);
  onMount(() => {
    window.addEventListener("beforeprint", narrow, true);
    window.addEventListener("afterprint", release, true);
    onCleanup(() => {
      window.removeEventListener("beforeprint", narrow, true);
      window.removeEventListener("afterprint", release, true);
    });
  });
  return (
    <Sheet
      ref={ownedRef((el: HTMLElement) => {
        sheet = el;
      })}
    >
      {props.children}
    </Sheet>
  );
};
export const PaperBar: Component<BoxDataProps> = createBox({
  class: "sui-paper-sheet__bar",
});
export const PaperWhole: Component<BoxDataProps> = createBox({
  class: "sui-paper-sheet__whole",
});
