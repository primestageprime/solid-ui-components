// ============================================
// OpenedCombobox — Composite (Depth 2)
// Tags: shows:field, shows:menu, does:search, does:select, data:list, role:control
// Composes Combobox and Layout. Zero CSS.
//
// A Combobox that a button or a key opens on the page: it takes the focus as
// soon as it is there, so the person can type at once. Draw it only while it is
// open. For a field that is always on the page use Combobox.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { onMount } from "../../internal/solid-compat";
import { createBox } from "../Layout";
import { Combobox, type SingleComboboxProps } from "./Combobox";

const Room = createBox({});

export type OpenedComboboxProps = Pick<
  SingleComboboxProps,
  "options" | "value" | "onChange" | "onCreate" | "placeholder"
>;

export const OpenedCombobox: Component<OpenedComboboxProps> = (props) => {
  let box: HTMLDivElement | undefined;
  onMount(() => queueMicrotask(() => box?.querySelector("input")?.focus()));
  return (
    <Room ref={ownedRef((el: HTMLDivElement) => (box = el))}>
      <Combobox
        options={props.options}
        value={props.value}
        onChange={props.onChange}
        onCreate={props.onCreate}
        placeholder={props.placeholder}
      />
    </Room>
  );
};
