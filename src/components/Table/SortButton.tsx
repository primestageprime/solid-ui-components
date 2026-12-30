// ============================================
// SortButton — Atomic (Depth 1). Internal to Table: no index export.
// Tags: shows:text, does:sort, data:scalar, role:inline
// Styled by Table.css, which BaseTable imports.
//
// A sortable column's label and its sort mark, on a real <button>, so Tab
// reaches the header and Enter or Space sorts. It has no click handler: the
// click, from a mouse or a key, bubbles to the header cell, which sorts once.
// A button also keeps Enter from a page hotkey (hotkeyGuard).
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SortDirection } from "./BaseTable";

export const SortButton: Component<{
  /** The sort of THIS column; `null` when another column, or none, is sorted. */
  direction: SortDirection;
  children: JSX.Element;
}> = (props) => (
  <button type="button" class="hud-table__sort-button">
    {props.children}
    <span class="hud-table__sort-indicator" aria-hidden="true">
      <Show when={props.direction === "asc"}>▲</Show>
      <Show when={props.direction === "desc"}>▼</Show>
      <Show when={props.direction === null}>
        <span class="hud-table__sort-placeholder">⇅</span>
      </Show>
    </span>
  </button>
);
