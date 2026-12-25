// ============================================
// PaperSheet — Primitive (Depth 1)
// Tags: shows:panel, does:layout, data:scalar, role:container
// Owns CSS (PaperSheet.css). The part of a page that goes on paper.
//
// On the screen it has no look. Printing the window prints the sheet and
// nothing else: ink on white, all its pages. PaperBar holds what belongs to the
// screen only, such as buttons. PaperWhole holds what no page break may cut.
// ============================================
import type { Component, JSX } from "solid-js";
import { createBox } from "../Layout";
import "./PaperSheet.css";

export interface PaperProps {
  children?: JSX.Element;
}

export const PaperSheet: Component<PaperProps> = createBox({
  class: "sui-paper-sheet",
});
export const PaperBar: Component<PaperProps> = createBox({
  class: "sui-paper-sheet__bar",
});
export const PaperWhole: Component<PaperProps> = createBox({
  class: "sui-paper-sheet__whole",
});
